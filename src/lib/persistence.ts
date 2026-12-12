import type { AppData, TableName } from "./types";
import { EMPTY_DATA } from "./types";
import { getSupabase } from "./supabase";

/**
 * A storage backend. The app keeps everything in memory (optimistic UI)
 * and mirrors each change here, so swapping local ↔ cloud is one line.
 */
export interface Persistence {
  kind: "local" | "cloud";
  load(): Promise<AppData>;
  upsert(table: TableName, row: { id: string } & Record<string, unknown>): Promise<void>;
  remove(table: TableName, id: string): Promise<void>;
  replaceAll(data: AppData): Promise<void>;
  clear(): Promise<void>;
}

export const TABLE_KEYS: Record<TableName, keyof AppData> = {
  profiles: "profile",
  habits: "habits",
  habit_completions: "completions",
  goals: "goals",
  goal_milestones: "milestones",
  daily_priorities: "priorities",
  daily_reflections: "reflections",
  garden_progress: "garden",
  programs: "programs",
  program_enrollments: "enrollments",
  program_checks: "checks",
};

/* ------------------------------------------------------------------ */
/* Local (on-device) storage                                           */
/* ------------------------------------------------------------------ */

const LOCAL_KEY = "bloom:data:v1";

export function readLocal(): AppData {
  if (typeof window === "undefined") return EMPTY_DATA;
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return EMPTY_DATA;
    return { ...EMPTY_DATA, ...JSON.parse(raw) };
  } catch {
    return EMPTY_DATA;
  }
}

export function clearLocal() {
  window.localStorage.removeItem(LOCAL_KEY);
}

export function localPersistence(): Persistence {
  let cache = readLocal();
  const save = () => window.localStorage.setItem(LOCAL_KEY, JSON.stringify(cache));
  return {
    kind: "local",
    async load() {
      cache = readLocal();
      return cache;
    },
    async upsert(table, row) {
      const key = TABLE_KEYS[table];
      if (key === "profile" || key === "garden") {
        cache = { ...cache, [key]: row };
      } else {
        const list = cache[key] as unknown as { id: string }[];
        const i = list.findIndex((r) => r.id === row.id);
        const next = i === -1 ? [...list, row] : list.map((r) => (r.id === row.id ? row : r));
        cache = { ...cache, [key]: next };
      }
      save();
    },
    async remove(table, id) {
      const key = TABLE_KEYS[table];
      if (key === "profile" || key === "garden") cache = { ...cache, [key]: null };
      else cache = { ...cache, [key]: (cache[key] as unknown as { id: string }[]).filter((r) => r.id !== id) };
      save();
    },
    async replaceAll(data) {
      cache = data;
      save();
    },
    async clear() {
      cache = EMPTY_DATA;
      clearLocal();
    },
  };
}

/* ------------------------------------------------------------------ */
/* Supabase (cloud) storage — every row is scoped by RLS to auth.uid() */
/* ------------------------------------------------------------------ */

const snake = (k: string) => k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase());
const camel = (k: string) => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

function toRow(obj: Record<string, unknown>, userId: string, table: TableName) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) out[snake(k)] = v === undefined ? null : v;
  if (table !== "profiles") out.user_id = userId;
  return out;
}

function fromRow<T>(row: Record<string, unknown>): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (k === "user_id") continue;
    out[camel(k)] = v;
  }
  return out as T;
}

export function cloudPersistence(userId: string): Persistence {
  const sb = getSupabase()!;
  const tables = Object.keys(TABLE_KEYS) as TableName[];

  const check = (error: { message: string } | null) => {
    if (error) throw new Error(error.message);
  };

  return {
    kind: "cloud",
    async load() {
      const results = await Promise.all(tables.map((t) => sb.from(t).select("*")));
      const data: AppData = { ...EMPTY_DATA };
      results.forEach((res, i) => {
        // Program tables arrive with migration 0002; tolerate a database that hasn't run it yet.
        if (res.error && tables[i].startsWith("program")) {
          console.warn(`Waddle: table ${tables[i]} unavailable, run supabase/migrations/0002_programs.sql`);
          return;
        }
        check(res.error);
        const key = TABLE_KEYS[tables[i]];
        const rows = (res.data ?? []).map((r) => fromRow<Record<string, unknown>>(r));
        if (key === "profile" || key === "garden") {
          (data as unknown as Record<string, unknown>)[key] = rows[0] ?? null;
        } else {
          (data as unknown as Record<string, unknown>)[key] = rows;
        }
      });
      return data;
    },
    async upsert(table, row) {
      const { error } = await sb.from(table).upsert(toRow(row, userId, table));
      check(error);
    },
    async remove(table, id) {
      const { error } = await sb.from(table).delete().eq("id", id);
      check(error);
    },
    async replaceAll(data) {
      // Upload a whole local dataset (used when moving device data to the cloud).
      const order: TableName[] = [
        "profiles", "goals", "habits", "habit_completions", "goal_milestones",
        "daily_priorities", "daily_reflections", "garden_progress",
        "programs", "program_enrollments", "program_checks",
      ];
      for (const t of order) {
        const key = TABLE_KEYS[t];
        const v = data[key];
        let rows: Record<string, unknown>[] = [];
        if (Array.isArray(v)) rows = v as unknown as Record<string, unknown>[];
        else if (v) rows = [v as unknown as Record<string, unknown>];
        if (t === "profiles" || t === "garden_progress") rows = rows.map((r) => ({ ...r, id: userId }));
        if (!rows.length) continue;
        const { error } = await sb.from(t).upsert(rows.map((r) => toRow(r, userId, t)));
        check(error);
      }
    },
    async clear() {
      // children first; cascades handle the rest
      for (const t of ["program_checks", "program_enrollments", "programs", "habit_completions", "goal_milestones", "habits", "goals", "daily_priorities", "daily_reflections", "garden_progress"] as TableName[]) {
        const { error } = await sb.from(t).delete().eq("user_id", userId);
        check(error);
      }
      const { error } = await sb.from("profiles").update({ onboarded: false, focus_areas: [], main_goal: "" }).eq("id", userId);
      check(error);
    },
  };
}
