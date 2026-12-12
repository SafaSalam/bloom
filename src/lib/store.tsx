"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  AppData, Completion, Enrollment, FocusArea, Goal, Habit, Milestone, Priority, Profile, Program, ProgramCheck, Reflection, TableName,
} from "./types";
import { EMPTY_DATA } from "./types";
import { cloudPersistence, localPersistence, readLocal, type Persistence } from "./persistence";
import { getSupabase, supabaseConfigured } from "./supabase";
import { nowIso, todayKey, uid } from "./date";
import { computeGarden, DECORATIONS, gardenChanged } from "./garden";
import { reminderDriver, remindersFrom } from "./reminders";

type Status = "loading" | "auth" | "ready" | "error";
type Op =
  | { type: "upsert"; table: TableName; row: { id: string } & Record<string, unknown> }
  | { type: "remove"; table: TableName; id: string };

export interface Toast {
  id: string;
  message: string;
  emoji?: string;
  tone?: "default" | "error";
}

const MODE_KEY = "bloom:mode";
const row = <T extends { id: string }>(x: T) => x as unknown as { id: string } & Record<string, unknown>;

function useStoreValue() {
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [email, setEmail] = useState<string | null>(null);
  const [mode, setMode] = useState<"local" | "cloud">("local");
  const [today, setToday] = useState(todayKey());
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dataRef = useRef<AppData>(EMPTY_DATA);
  const persistRef = useRef<Persistence | null>(null);
  const ownerIdRef = useRef("local");

  /* ---------------- toasts ---------------- */
  const toast = useCallback((message: string, emoji?: string, tone: Toast["tone"] = "default") => {
    const id = uid();
    setToasts((t) => [...t.slice(-2), { id, message, emoji, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 4500 : 2600);
  }, []);
  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  /* ---------------- core mutation helper ---------------- */
  // Writes are queued so they reach storage in the same order they happened
  // (e.g. a quick tick → untick never arrives out of order).
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const runOps = useCallback(
    (ops: Op[]) => {
      const p = persistRef.current;
      if (!p || !ops.length) return queueRef.current;
      queueRef.current = queueRef.current.then(async () => {
        try {
          for (const op of ops) {
            if (op.type === "upsert") await p.upsert(op.table, op.row);
            else await p.remove(op.table, op.id);
          }
        } catch (e) {
          console.error(e);
          toast("Couldn't save that change. Check your connection and try again.", "☁️", "error");
        }
      });
      return queueRef.current;
    },
    [toast],
  );

  const mutate = useCallback(
    (fn: (d: AppData) => { next: AppData; ops: Op[] }) => {
      const prev = dataRef.current;
      const { next, ops } = fn(prev);
      // the garden only grows; keep it in sync with every change
      const garden = computeGarden(next, next.garden, ownerIdRef.current);
      let final = next;
      if (gardenChanged(next.garden, garden)) {
        const g = { ...garden, updatedAt: nowIso() };
        final = { ...next, garden: g };
        ops.push({ type: "upsert", table: "garden_progress", row: row(g) });
        const fresh = g.decorations.filter((k) => !(prev.garden?.decorations ?? []).includes(k));
        if (prev.garden && fresh.length && next.profile?.gardenEnabled !== false) {
          const d = DECORATIONS.find((x) => x.key === fresh[0]);
          if (d) setTimeout(() => toast(`New in your garden: ${d.label}!`, "🌷"), 900);
        }
      }
      dataRef.current = final;
      setData(final);
      void runOps(ops);
      return final;
    },
    [runOps, toast],
  );

  /* ---------------- loading & auth ---------------- */
  const loadWith = useCallback(async (p: Persistence, ownerId: string) => {
    persistRef.current = p;
    ownerIdRef.current = ownerId;
    setStatus("loading");
    try {
      const loaded = await p.load();
      dataRef.current = loaded;
      setData(loaded);
      setError(null);
      setStatus("ready");
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Something went wrong while loading.");
      setStatus("error");
    }
  }, []);

  const startCloud = useCallback(
    async (userId: string, userEmail: string | null) => {
      const p = cloudPersistence(userId);
      setMode("cloud");
      setEmail(userEmail);
      persistRef.current = p;
      ownerIdRef.current = userId;
      try {
        const remote = await p.load();
        const local = readLocal();
        // First sign-in on a device that already has data → carry it over.
        if (!remote.profile?.onboarded && local.profile?.onboarded) {
          await p.replaceAll({ ...local, profile: { ...local.profile, id: userId } });
        }
      } catch {
        /* handled by loadWith below */
      }
      await loadWith(p, userId);
    },
    [loadWith],
  );

  const startLocal = useCallback(async () => {
    setMode("local");
    setEmail(null);
    await loadWith(localPersistence(), "local");
  }, [loadWith]);

  const boot = useCallback(async () => {
    const sb = getSupabase();
    if (!sb || localStorage.getItem(MODE_KEY) === "local") return startLocal();
    const { data: s } = await sb.auth.getSession();
    if (s.session) return startCloud(s.session.user.id, s.session.user.email ?? null);
    setStatus("auth");
  }, [startCloud, startLocal]);

  useEffect(() => {
    void boot();
    const sb = getSupabase();
    if (!sb) return;
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" && localStorage.getItem(MODE_KEY) !== "local") {
        persistRef.current = null;
        dataRef.current = EMPTY_DATA;
        setData(EMPTY_DATA);
        setStatus("auth");
      }
      if (event === "SIGNED_IN" && session && ownerIdRef.current !== session.user.id) {
        void startCloud(session.user.id, session.user.email ?? null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [boot, startCloud]);

  // keep "today" fresh across midnight / when the app comes back to the foreground
  useEffect(() => {
    const refresh = () => setToday(todayKey());
    const t = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  // keep reminders in sync with habits / goals
  const reminderSig = JSON.stringify(remindersFrom(data));
  useEffect(() => {
    if (status !== "ready") return;
    const t = setTimeout(() => {
      reminderDriver().sync(JSON.parse(reminderSig)).catch((e) => console.warn("reminders", e));
    }, 500);
    return () => clearTimeout(t);
  }, [reminderSig, status]);

  const auth = useMemo(
    () => ({
      async signIn(emailAddr: string, password: string) {
        const sb = getSupabase();
        if (!sb) throw new Error("Cloud sync isn't set up yet.");
        localStorage.removeItem(MODE_KEY);
        const { error } = await sb.auth.signInWithPassword({ email: emailAddr, password });
        if (error) throw new Error(error.message);
      },
      async signUp(emailAddr: string, password: string, name: string) {
        const sb = getSupabase();
        if (!sb) throw new Error("Cloud sync isn't set up yet.");
        localStorage.removeItem(MODE_KEY);
        const { data: res, error } = await sb.auth.signUp({ email: emailAddr, password, options: { data: { name } } });
        if (error) throw new Error(error.message);
        return { needsConfirmation: !res.session };
      },
      async signOut() {
        const sb = getSupabase();
        localStorage.removeItem(MODE_KEY);
        if (sb) await sb.auth.signOut();
        persistRef.current = null;
        dataRef.current = EMPTY_DATA;
        setData(EMPTY_DATA);
        setStatus(supabaseConfigured ? "auth" : "loading");
        if (!supabaseConfigured) void startLocal();
      },
      async useThisDeviceOnly() {
        localStorage.setItem(MODE_KEY, "local");
        await startLocal();
      },
      async goToCloud() {
        localStorage.removeItem(MODE_KEY);
        persistRef.current = null;
        setStatus("auth");
      },
      retry: () => void boot(),
    }),
    [boot, startLocal],
  );

  /* ---------------- actions ---------------- */
  const actions = useMemo(() => {
    const profileId = () => ownerIdRef.current;

    return {
      completeOnboarding(input: { name: string; focusAreas?: FocusArea[]; programIds: string[]; reminderTime?: string | null }) {
        const profile: Profile = {
          id: profileId(),
          name: input.name.trim(),
          focusAreas: input.focusAreas ?? [],
          mainGoal: "",
          onboarded: true,
          remindersEnabled: true,
          gardenEnabled: true,
          dailyReminderTime: input.reminderTime ?? "09:00",
          createdAt: dataRef.current.profile?.createdAt ?? nowIso(),
        };
        const start = todayKey();
        const next: AppData = {
          ...EMPTY_DATA,
          profile,
          programs: dataRef.current.programs,
          enrollments: input.programIds.map((programId) => ({ id: uid(), programId, startDate: start, status: "active" as const, createdAt: nowIso() })),
        };
        next.garden = { ...computeGarden(next, null, profileId()), seen: [], updatedAt: nowIso() };
        dataRef.current = next;
        setData(next);
        const p = persistRef.current;
        p?.replaceAll(next).catch((e) => {
          console.error(e);
          toast("We couldn't save your setup. Please check your connection.", "☁️", "error");
        });
      },

      updateProfile(patch: Partial<Profile>) {
        mutate((d) => {
          if (!d.profile) return { next: d, ops: [] };
          const profile = { ...d.profile, ...patch, id: profileId() };
          return { next: { ...d, profile }, ops: [{ type: "upsert", table: "profiles", row: row(profile) }] };
        });
      },

      /* habits */
      saveHabit(h: Omit<Habit, "id" | "createdAt" | "position"> & { id?: string }) {
        let saved: Habit | null = null;
        mutate((d) => {
          const existing = h.id ? d.habits.find((x) => x.id === h.id) : undefined;
          const habit: Habit = existing
            ? { ...existing, ...h, id: existing.id }
            : { ...h, id: uid(), createdAt: nowIso(), position: d.habits.length };
          saved = habit;
          const habits = existing ? d.habits.map((x) => (x.id === habit.id ? habit : x)) : [...d.habits, habit];
          return { next: { ...d, habits }, ops: [{ type: "upsert", table: "habits", row: row(habit) }] };
        });
        return saved as unknown as Habit;
      },
      deleteHabit(id: string) {
        mutate((d) => ({
          next: { ...d, habits: d.habits.filter((h) => h.id !== id), completions: d.completions.filter((c) => c.habitId !== id) },
          ops: [{ type: "remove", table: "habits", id }],
        }));
      },
      togglePause(id: string) {
        mutate((d) => {
          const h = d.habits.find((x) => x.id === id);
          if (!h) return { next: d, ops: [] };
          const habit = { ...h, paused: !h.paused };
          return { next: { ...d, habits: d.habits.map((x) => (x.id === id ? habit : x)) }, ops: [{ type: "upsert", table: "habits", row: row(habit) }] };
        });
      },
      /** Returns true when the habit is now complete. */
      toggleCompletion(habitId: string, date: string, level: Completion["level"] = "full") {
        let nowDone = false;
        mutate((d) => {
          const existing = d.completions.find((c) => c.habitId === habitId && c.date === date);
          if (existing) {
            return { next: { ...d, completions: d.completions.filter((c) => c.id !== existing.id) }, ops: [{ type: "remove", table: "habit_completions", id: existing.id }] };
          }
          nowDone = true;
          const c: Completion = { id: uid(), habitId, date, level, createdAt: nowIso() };
          return { next: { ...d, completions: [...d.completions, c] }, ops: [{ type: "upsert", table: "habit_completions", row: row(c) }] };
        });
        return nowDone;
      },
      setCompletionLevel(habitId: string, date: string, level: Completion["level"]) {
        mutate((d) => {
          const existing = d.completions.find((c) => c.habitId === habitId && c.date === date);
          const c: Completion = existing ? { ...existing, level } : { id: uid(), habitId, date, level, createdAt: nowIso() };
          const completions = existing ? d.completions.map((x) => (x.id === c.id ? c : x)) : [...d.completions, c];
          return { next: { ...d, completions }, ops: [{ type: "upsert", table: "habit_completions", row: row(c) }] };
        });
      },

      /* goals */
      saveGoal(g: Omit<Goal, "id" | "createdAt"> & { id?: string }, newMilestones: string[] = []) {
        let saved: Goal | null = null;
        mutate((d) => {
          const existing = g.id ? d.goals.find((x) => x.id === g.id) : undefined;
          const goal: Goal = existing ? { ...existing, ...g, id: existing.id } : { ...g, id: uid(), createdAt: nowIso() };
          saved = goal;
          const base = d.milestones.filter((m) => m.goalId === goal.id).length;
          const ms: Milestone[] = newMilestones.filter((t) => t.trim()).map((t, i) => ({
            id: uid(), goalId: goal.id, title: t.trim(), kind: "milestone", done: false, doneAt: null, position: base + i, createdAt: nowIso(),
          }));
          const goals = existing ? d.goals.map((x) => (x.id === goal.id ? goal : x)) : [...d.goals, goal];
          return {
            next: { ...d, goals, milestones: [...d.milestones, ...ms] },
            ops: [{ type: "upsert", table: "goals", row: row(goal) }, ...ms.map((m) => ({ type: "upsert" as const, table: "goal_milestones" as const, row: row(m) }))],
          };
        });
        return saved as unknown as Goal;
      },
      deleteGoal(id: string) {
        mutate((d) => {
          const unlinked = d.habits.filter((h) => h.goalId === id).map((h) => ({ ...h, goalId: null }));
          return {
            next: {
              ...d,
              goals: d.goals.filter((g) => g.id !== id),
              milestones: d.milestones.filter((m) => m.goalId !== id),
              habits: d.habits.map((h) => (h.goalId === id ? { ...h, goalId: null } : h)),
            },
            ops: [...unlinked.map((h) => ({ type: "upsert" as const, table: "habits" as const, row: row(h) })), { type: "remove", table: "goals", id }],
          };
        });
      },
      addMilestone(goalId: string, title: string, kind: Milestone["kind"] = "milestone") {
        mutate((d) => {
          const m: Milestone = {
            id: uid(), goalId, title: title.trim(), kind, done: false, doneAt: null,
            position: d.milestones.filter((x) => x.goalId === goalId).length + (kind === "task" ? 100 : 0), createdAt: nowIso(),
          };
          return { next: { ...d, milestones: [...d.milestones, m] }, ops: [{ type: "upsert", table: "goal_milestones", row: row(m) }] };
        });
      },
      toggleMilestone(id: string) {
        let nowDone = false;
        mutate((d) => {
          const m0 = d.milestones.find((m) => m.id === id);
          if (!m0) return { next: d, ops: [] };
          const m = { ...m0, done: !m0.done, doneAt: m0.done ? null : nowIso() };
          nowDone = m.done;
          const milestones = d.milestones.map((x) => (x.id === id ? m : x));
          const ops: Op[] = [{ type: "upsert", table: "goal_milestones", row: row(m) }];
          // auto-complete / re-open the goal
          const goal = d.goals.find((g) => g.id === m.goalId);
          let goals = d.goals;
          if (goal) {
            const mine = milestones.filter((x) => x.goalId === goal.id);
            const all = mine.length > 0 && mine.every((x) => x.done);
            if (all !== Boolean(goal.completedAt)) {
              const g = { ...goal, completedAt: all ? nowIso() : null };
              goals = d.goals.map((x) => (x.id === g.id ? g : x));
              ops.push({ type: "upsert", table: "goals", row: row(g) });
            }
          }
          return { next: { ...d, milestones, goals }, ops };
        });
        return nowDone;
      },
      renameMilestone(id: string, title: string) {
        mutate((d) => {
          const m0 = d.milestones.find((m) => m.id === id);
          if (!m0 || !title.trim()) return { next: d, ops: [] };
          const m = { ...m0, title: title.trim() };
          return { next: { ...d, milestones: d.milestones.map((x) => (x.id === id ? m : x)) }, ops: [{ type: "upsert", table: "goal_milestones", row: row(m) }] };
        });
      },
      deleteMilestone(id: string) {
        mutate((d) => ({ next: { ...d, milestones: d.milestones.filter((m) => m.id !== id) }, ops: [{ type: "remove", table: "goal_milestones", id }] }));
      },

      /* priorities */
      addPriority(title: string, date: string) {
        mutate((d) => {
          const p: Priority = { id: uid(), date, title: title.trim(), done: false, position: d.priorities.filter((x) => x.date === date).length, createdAt: nowIso() };
          return { next: { ...d, priorities: [...d.priorities, p] }, ops: [{ type: "upsert", table: "daily_priorities", row: row(p) }] };
        });
      },
      updatePriority(id: string, patch: Partial<Priority>) {
        let nowDone = false;
        mutate((d) => {
          const p0 = d.priorities.find((p) => p.id === id);
          if (!p0) return { next: d, ops: [] };
          const p = { ...p0, ...patch };
          nowDone = !p0.done && p.done;
          return { next: { ...d, priorities: d.priorities.map((x) => (x.id === id ? p : x)) }, ops: [{ type: "upsert", table: "daily_priorities", row: row(p) }] };
        });
        return nowDone;
      },
      deletePriority(id: string) {
        mutate((d) => ({ next: { ...d, priorities: d.priorities.filter((p) => p.id !== id) }, ops: [{ type: "remove", table: "daily_priorities", id }] }));
      },

      /* reflections */
      saveReflection(r: Omit<Reflection, "id" | "createdAt">) {
        mutate((d) => {
          const existing = d.reflections.find((x) => x.date === r.date);
          const ref: Reflection = existing ? { ...existing, ...r } : { ...r, id: uid(), createdAt: nowIso() };
          const reflections = existing ? d.reflections.map((x) => (x.id === ref.id ? ref : x)) : [...d.reflections, ref];
          return { next: { ...d, reflections }, ops: [{ type: "upsert", table: "daily_reflections", row: row(ref) }] };
        });
      },
      deleteReflection(id: string) {
        mutate((d) => ({ next: { ...d, reflections: d.reflections.filter((r) => r.id !== id) }, ops: [{ type: "remove", table: "daily_reflections", id }] }));
      },

      /* programs */
      joinProgram(programId: string, startDate: string) {
        const e: Enrollment = { id: uid(), programId, startDate, status: "active", createdAt: nowIso() };
        mutate((d) => ({ next: { ...d, enrollments: [...d.enrollments, e] }, ops: [{ type: "upsert", table: "program_enrollments", row: row(e) }] }));
        return e;
      },
      leaveProgram(enrollmentId: string) {
        mutate((d) => {
          const e = d.enrollments.find((x) => x.id === enrollmentId);
          if (!e) return { next: d, ops: [] };
          const left: Enrollment = { ...e, status: "left" };
          return { next: { ...d, enrollments: d.enrollments.map((x) => (x.id === e.id ? left : x)) }, ops: [{ type: "upsert", table: "program_enrollments", row: row(left) }] };
        });
      },
      /** Returns true when the day is now done. */
      toggleCheck(enrollmentId: string, day: number, date: string) {
        let nowDone = false;
        mutate((d) => {
          const existing = d.checks.find((c) => c.enrollmentId === enrollmentId && c.day === day);
          if (existing) {
            return { next: { ...d, checks: d.checks.filter((c) => c.id !== existing.id) }, ops: [{ type: "remove", table: "program_checks", id: existing.id }] };
          }
          nowDone = true;
          const c: ProgramCheck = { id: uid(), enrollmentId, day, date, createdAt: nowIso() };
          return { next: { ...d, checks: [...d.checks, c] }, ops: [{ type: "upsert", table: "program_checks", row: row(c) }] };
        });
        return nowDone;
      },
      saveProgram(input: Omit<Program, "id" | "createdAt"> & { id?: string }) {
        let saved: Program | null = null;
        mutate((d) => {
          const existing = input.id ? d.programs.find((x) => x.id === input.id) : undefined;
          const prog: Program = existing ? { ...existing, ...input, id: existing.id } : { ...input, id: uid(), createdAt: nowIso() };
          saved = prog;
          const programs = existing ? d.programs.map((x) => (x.id === prog.id ? prog : x)) : [...d.programs, prog];
          return { next: { ...d, programs }, ops: [{ type: "upsert", table: "programs", row: row(prog) }] };
        });
        return saved as unknown as Program;
      },
      deleteProgram(id: string) {
        mutate((d) => {
          const gone = d.enrollments.filter((e) => e.programId === id);
          const goneIds = new Set(gone.map((e) => e.id));
          return {
            next: { ...d, programs: d.programs.filter((p) => p.id !== id), enrollments: d.enrollments.filter((e) => !goneIds.has(e.id)), checks: d.checks.filter((c) => !goneIds.has(c.enrollmentId)) },
            ops: [...gone.map((e) => ({ type: "remove" as const, table: "program_enrollments" as const, id: e.id })), { type: "remove", table: "programs", id }],
          };
        });
      },

      /* garden */
      markGardenSeen(keys: string[]) {
        mutate((d) => {
          if (!d.garden) return { next: d, ops: [] };
          const g = { ...d.garden, seen: Array.from(new Set([...d.garden.seen, ...keys])) };
          return { next: { ...d, garden: g }, ops: [{ type: "upsert", table: "garden_progress", row: row(g) }] };
        });
      },

      /* data */
      async resetEverything() {
        const p = persistRef.current;
        try {
          await p?.clear();
        } catch (e) {
          toast(e instanceof Error ? e.message : "Couldn't reset right now.", "☁️", "error");
          return;
        }
        const profile = dataRef.current.profile ? { ...dataRef.current.profile, onboarded: false } : null;
        const next = { ...EMPTY_DATA, profile };
        dataRef.current = next;
        setData(next);
      },
      exportData() {
        return JSON.stringify(dataRef.current, null, 2);
      },
    };
  }, [mutate, toast]);

  return { status, error, data, email, mode, today, toasts, toast, dismissToast, auth, actions, cloudAvailable: supabaseConfigured };
}

export type Store = ReturnType<typeof useStoreValue>;
const StoreContext = createContext<Store | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const value = useStoreValue();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <AppProvider>");
  return ctx;
}
