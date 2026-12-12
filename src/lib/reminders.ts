import type { AppData } from "./types";
import { Capacitor } from "@capacitor/core";

/**
 * Reminder plumbing. The app describes *what* should be reminded and when;
 * a driver decides *how*. Today there are two drivers:
 *  - native (Android app): real scheduled notifications via Capacitor
 *  - web: a gentle in-page notification while Waddle is open
 * A push-notification driver (e.g. FCM / web push) can be added later
 * by implementing `ReminderDriver`.
 */
export interface ReminderItem {
  key: string;
  title: string;
  body: string;
  time: string; // HH:mm, repeats daily
}

export interface ReminderDriver {
  name: string;
  permission(): Promise<"granted" | "denied" | "prompt" | "unsupported">;
  request(): Promise<boolean>;
  sync(items: ReminderItem[]): Promise<void>;
}

export function remindersFrom(data: AppData): ReminderItem[] {
  if (!data.profile?.remindersEnabled) return [];
  const items: ReminderItem[] = [];
  const active = (data.enrollments ?? []).filter((e) => e.status === "active").length;
  if (active > 0) {
    items.push({
      key: "daily:cards",
      title: "Your cards are ready",
      body: active > 1 ? `Pip saved you ${active} cards to scratch today.` : "Pip saved you a card to scratch today.",
      time: data.profile.dailyReminderTime || "09:00",
    });
  }
  return items;
}

/* ---------- native (Capacitor) ---------- */
function hashId(key: string) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return Math.abs(h) % 2_000_000_000;
}

const nativeDriver: ReminderDriver = {
  name: "native",
  async permission() {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const p = await LocalNotifications.checkPermissions();
    return p.display === "granted" ? "granted" : p.display === "denied" ? "denied" : "prompt";
  },
  async request() {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const p = await LocalNotifications.requestPermissions();
    return p.display === "granted";
  },
  async sync(items) {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    if (!items.length) return;
    if ((await this.permission()) !== "granted") return;
    await LocalNotifications.schedule({
      notifications: items.map((it) => {
        const [hour, minute] = it.time.split(":").map(Number);
        return {
          id: hashId(it.key),
          title: it.title,
          body: it.body,
          schedule: { on: { hour, minute }, allowWhileIdle: true },
        };
      }),
    });
  },
};

/* ---------- web (while the app is open) ---------- */
let webTimer: ReturnType<typeof setInterval> | null = null;
const fired = new Set<string>();

const webDriver: ReminderDriver = {
  name: "web",
  async permission() {
    if (typeof Notification === "undefined") return "unsupported";
    return Notification.permission === "default" ? "prompt" : Notification.permission;
  },
  async request() {
    if (typeof Notification === "undefined") return false;
    return (await Notification.requestPermission()) === "granted";
  },
  async sync(items) {
    if (webTimer) clearInterval(webTimer);
    if (!items.length || typeof Notification === "undefined") return;
    const tick = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const day = now.toDateString();
      for (const it of items) {
        const k = `${day}|${it.key}`;
        if (it.time === hhmm && !fired.has(k) && Notification.permission === "granted") {
          fired.add(k);
          new Notification(it.title, { body: it.body, icon: "/icon-192.png" });
        }
      }
    };
    webTimer = setInterval(tick, 30_000);
    tick();
  },
};

export function reminderDriver(): ReminderDriver {
  return Capacitor.isNativePlatform() ? nativeDriver : webDriver;
}
