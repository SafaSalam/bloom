import type { AppData, Completion, Habit, Milestone } from "./types";
import { addDays, diffDays, lastNDays, startOfWeek, todayKey, weekdayOf } from "./date";

export function isActiveOn(h: Habit, date: string): boolean {
  return !h.paused && date >= h.startDate;
}

/** Does this habit belong on the checklist for `date`? */
export function isScheduled(h: Habit, date: string, completions?: Completion[]): boolean {
  if (!isActiveOn(h, date)) return false;
  const f = h.frequency;
  if (f.type === "daily") return true;
  if (f.type === "weekdays") return f.days.includes(weekdayOf(date));
  // N times per week: show every day until the weekly target is reached
  // (but keep it visible on the day it was completed).
  if (!completions) return true;
  const ws = startOfWeek(date);
  const doneThisWeek = completions.filter(
    (c) => c.habitId === h.id && c.date >= ws && c.date <= addDays(ws, 6) && c.date !== date,
  ).length;
  const doneToday = completions.some((c) => c.habitId === h.id && c.date === date);
  return doneToday || doneThisWeek < f.timesPerWeek;
}

export function completionIndex(completions: Completion[]) {
  const m = new Map<string, Completion>();
  for (const c of completions) m.set(`${c.habitId}|${c.date}`, c);
  return m;
}

export function frequencyLabel(h: Habit): string {
  const f = h.frequency;
  if (f.type === "daily") return "Every day";
  if (f.type === "weekly") return `${f.timesPerWeek}× a week`;
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const d = [...f.days].sort();
  if (d.length === 7) return "Every day";
  if (d.join() === "1,2,3,4,5") return "Weekdays";
  if (d.join() === "0,6") return "Weekends";
  return [1, 2, 3, 4, 5, 6, 0].filter((x) => d.includes(x)).map((x) => names[x]).join(", ");
}

/**
 * Current streak. For daily / weekday habits: consecutive scheduled days
 * completed (today doesn't break it until the day is over).
 * For N-per-week habits: consecutive weeks hitting the target.
 */
export function streakOf(h: Habit, completions: Completion[], today = todayKey()) {
  const done = new Set(completions.filter((c) => c.habitId === h.id).map((c) => c.date));
  if (h.frequency.type === "weekly") {
    const target = h.frequency.timesPerWeek;
    let ws = startOfWeek(today);
    let count = 0;
    const countWeek = (start: string) => {
      let n = 0;
      for (let i = 0; i < 7; i++) if (done.has(addDays(start, i))) n++;
      return n;
    };
    // current week counts only if target already met
    if (countWeek(ws) >= target) count++;
    ws = addDays(ws, -7);
    while (ws >= startOfWeek(h.startDate) && countWeek(ws) >= target) {
      count++;
      ws = addDays(ws, -7);
    }
    return { value: count, unit: "week" as const };
  }
  let day = done.has(today) ? today : addDays(today, -1);
  let count = 0;
  let guard = 0;
  while (day >= h.startDate && guard < 2000) {
    guard++;
    const scheduled =
      h.frequency.type === "daily" || h.frequency.days.includes(weekdayOf(day));
    if (scheduled) {
      if (done.has(day)) count++;
      else break;
    }
    day = addDays(day, -1);
  }
  return { value: count, unit: "day" as const };
}

export function bestStreak(h: Habit, completions: Completion[]): number {
  const dates = completions.filter((c) => c.habitId === h.id).map((c) => c.date).sort();
  if (!dates.length) return 0;
  if (h.frequency.type === "weekly") return streakOf(h, completions).value;
  let best = 0;
  let cur = 0;
  const done = new Set(dates);
  for (let day = h.startDate; day <= todayKey(); day = addDays(day, 1)) {
    const scheduled = h.frequency.type === "daily" || h.frequency.days.includes(weekdayOf(day));
    if (!scheduled) continue;
    if (done.has(day)) {
      cur++;
      best = Math.max(best, cur);
    } else if (day !== todayKey()) cur = 0;
  }
  return best;
}

/** Completion rate over the last 7 days (0..1), or null if nothing was due. */
export function weeklyRate(h: Habit, completions: Completion[], end = todayKey()): number | null {
  const mine = completions.filter((c) => c.habitId === h.id);
  if (h.frequency.type === "weekly") {
    const days = lastNDays(7, end).filter((d) => isActiveOn(h, d) || mine.some((c) => c.date === d));
    if (!days.length) return null;
    const n = mine.filter((c) => c.date > addDays(end, -7) && c.date <= end).length;
    return Math.min(1, n / h.frequency.timesPerWeek);
  }
  let due = 0;
  let hit = 0;
  for (const d of lastNDays(7, end)) {
    if (d < h.startDate) continue;
    const scheduled = h.frequency.type === "daily" || h.frequency.days.includes(weekdayOf(d));
    if (!scheduled) continue;
    const isDone = mine.some((c) => c.date === d);
    // don't penalise today until it's done
    if (d === end && !isDone) continue;
    due++;
    if (isDone) hit++;
  }
  return due ? hit / due : null;
}

export function overallWeeklyRate(data: AppData, end = todayKey()): number {
  let due = 0;
  let hit = 0;
  const idx = completionIndex(data.completions);
  for (const d of lastNDays(7, end)) {
    for (const h of data.habits) {
      if (!isScheduled(h, d, data.completions)) continue;
      const isDone = idx.has(`${h.id}|${d}`);
      if (d === end && !isDone) continue;
      due++;
      if (isDone) hit++;
    }
  }
  return due ? hit / due : 0;
}

/** Days with at least one completed habit, priority or reflection */
export function showUpDays(data: AppData): Set<string> {
  const s = new Set<string>();
  data.completions.forEach((c) => s.add(c.date));
  data.priorities.filter((p) => p.done).forEach((p) => s.add(p.date));
  data.reflections.forEach((r) => s.add(r.date));
  (data.checks ?? []).forEach((c) => s.add(c.date));
  return s;
}

/** Consecutive days showing up (gentle: today doesn't break it). */
export function showUpStreak(data: AppData, today = todayKey()): number {
  const s = showUpDays(data);
  let d = s.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (s.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function goalProgress(goalId: string, milestones: Milestone[]): number {
  const ms = milestones.filter((m) => m.goalId === goalId);
  if (!ms.length) return 0;
  return ms.filter((m) => m.done).length / ms.length;
}

export function dayActivity(data: AppData, date: string): number {
  return data.completions.filter((c) => c.date === date).length +
    data.priorities.filter((p) => p.done && p.date === date).length;
}

export function daysSince(date: string) {
  return diffDays(todayKey(), date);
}
