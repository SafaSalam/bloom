import type { AppData, GardenProgress } from "./types";
import { addDays, startOfWeek } from "./date";
import { showUpDays } from "./stats";
import { programById } from "./programs";

function finishedPrograms(data: AppData) {
  return (data.enrollments ?? []).filter((e) => {
    const p = programById(data, e.programId);
    return p && data.checks.filter((c) => c.enrollmentId === e.id).length >= p.tasks.length;
  }).length;
}

export interface Decoration {
  key: string;
  label: string;
  hint: string;
  test: (s: GardenStats) => boolean;
}

export interface GardenStats {
  completions: number;
  showUpDays: number;
  goodWeeks: number;
  milestonesDone: number;
  reflections: number;
  bestShowUpStreak: number;
}

export const DECORATIONS: Decoration[] = [
  { key: "watering-can", label: "Watering can", hint: "Finish your first task", test: (s) => s.completions >= 1 },
  { key: "butterfly", label: "Butterfly", hint: "Show up 3 days in a row", test: (s) => s.bestShowUpStreak >= 3 },
  { key: "lantern", label: "Little lantern", hint: "Write your first reflection", test: (s) => s.reflections >= 1 },
  { key: "birdhouse", label: "Birdhouse", hint: "Show up on 7 different days", test: (s) => s.showUpDays >= 7 },
  { key: "bench", label: "Garden bench", hint: "Finish a whole program", test: (s) => s.milestonesDone >= 3 },
  { key: "pond", label: "Tiny pond", hint: "Finish 50 tasks", test: (s) => s.completions >= 50 },
  { key: "rainbow", label: "Rainbow", hint: "Show up on 21 different days", test: (s) => s.showUpDays >= 21 },
  { key: "sun", label: "Golden sun", hint: "Show up 14 days in a row", test: (s) => s.bestShowUpStreak >= 14 },
];

export function gardenStats(data: AppData): GardenStats {
  const days = showUpDays(data);
  const sorted = [...days].sort();
  let best = 0;
  let cur = 0;
  let prev = "";
  for (const d of sorted) {
    cur = prev && addDays(prev, 1) === d ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = d;
  }
  // A "good week" = showed up on at least 4 days that week
  const weeks = new Map<string, number>();
  for (const d of days) {
    const w = startOfWeek(d);
    weeks.set(w, (weeks.get(w) ?? 0) + 1);
  }
  const goodWeeks = [...weeks.values()].filter((n) => n >= 4).length;
  return {
    completions: data.completions.length + (data.checks?.length ?? 0),
    showUpDays: days.size,
    goodWeeks,
    milestonesDone: data.milestones.filter((m) => m.done).length + finishedPrograms(data) * 3,
    reflections: data.reflections.length,
    bestShowUpStreak: best,
  };
}

/**
 * The garden only ever grows: we keep the high-water mark, so a missed
 * day (or deleting an old habit) never takes anything away.
 */
export function computeGarden(data: AppData, stored: GardenProgress | null, id: string): GardenProgress {
  const s = gardenStats(data);
  const flowers = Math.max(stored?.flowers ?? 0, s.completions);
  const plants = Math.max(stored?.plants ?? 0, s.goodWeeks + s.milestonesDone);
  const unlocked = DECORATIONS.filter((d) => d.test(s)).map((d) => d.key);
  const decorations = Array.from(new Set([...(stored?.decorations ?? []), ...unlocked]));
  return {
    id,
    flowers,
    plants,
    decorations,
    seen: stored?.seen ?? [],
    updatedAt: stored?.updatedAt ?? new Date().toISOString(),
  };
}

export function gardenChanged(a: GardenProgress | null, b: GardenProgress) {
  return !a || a.flowers !== b.flowers || a.plants !== b.plants || a.decorations.length !== b.decorations.length;
}

export function gardenLevel(g: GardenProgress) {
  const score = g.flowers + g.plants * 5 + g.decorations.length * 8;
  const levels = [
    { min: 0, name: "Tiny seed" },
    { min: 10, name: "Little sprout" },
    { min: 40, name: "Budding patch" },
    { min: 100, name: "Blooming garden" },
    { min: 200, name: "Secret garden" },
    { min: 400, name: "Enchanted meadow" },
  ];
  let i = 0;
  while (i + 1 < levels.length && score >= levels[i + 1].min) i++;
  const next = levels[i + 1];
  return {
    name: levels[i].name,
    index: i,
    progress: next ? (score - levels[i].min) / (next.min - levels[i].min) : 1,
    nextName: next?.name ?? null,
  };
}

