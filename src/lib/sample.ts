import type { AppData, FocusArea, Goal, Habit, HabitCategory, Milestone, Priority, Reflection, Completion, Frequency } from "./types";
import { addDays, diffDays, nowIso, todayKey, uid, weekdayOf } from "./date";
import { hashString } from "./meta";

export interface HabitTemplate {
  name: string;
  category: HabitCategory;
  icon: string;
  frequency: Frequency;
  minVersion: string;
  fullVersion: string;
  reminderTime?: string;
  focus: FocusArea[];
}

export const HABIT_TEMPLATES: HabitTemplate[] = [
  { name: "Drink a glass of water", category: "health", icon: "water", frequency: { type: "daily" }, minVersion: "One glass when I wake up", fullVersion: "8 glasses through the day", reminderTime: "08:00", focus: ["routines", "new-habits"] },
  { name: "Morning stretch", category: "health", icon: "wind", frequency: { type: "daily" }, minVersion: "1 minute of stretching", fullVersion: "10 minute stretch flow", reminderTime: "07:30", focus: ["routines", "growth"] },
  { name: "Plan my day", category: "personal", icon: "journal", frequency: { type: "weekdays", days: [1, 2, 3, 4, 5] }, minVersion: "Write my top task", fullVersion: "Plan the day in time blocks", reminderTime: "09:00", focus: ["productivity", "routines"] },
  { name: "Deep work session", category: "career", icon: "laptop", frequency: { type: "weekdays", days: [1, 2, 3, 4, 5] }, minVersion: "15 focused minutes", fullVersion: "90 minutes, phone away", reminderTime: "10:00", focus: ["productivity"] },
  { name: "Practice coding", category: "learning", icon: "code", frequency: { type: "daily" }, minVersion: "Solve one coding problem", fullVersion: "Practice for 45 minutes", reminderTime: "19:00", focus: ["skills", "freelancing"] },
  { name: "Apply to freelance projects", category: "career", icon: "briefcase", frequency: { type: "weekdays", days: [1, 3, 5] }, minVersion: "Send one proposal", fullVersion: "Send three tailored proposals", reminderTime: "11:00", focus: ["freelancing"] },
  { name: "Work on my business", category: "business", icon: "rocket", frequency: { type: "weekly", timesPerWeek: 4 }, minVersion: "10 minutes on one task", fullVersion: "A 1-hour focused build session", focus: ["business"] },
  { name: "Post on social media", category: "business", icon: "camera", frequency: { type: "weekly", timesPerWeek: 3 }, minVersion: "Share one story", fullVersion: "Publish a thoughtful post", focus: ["business", "freelancing"] },
  { name: "Read a few pages", category: "learning", icon: "book", frequency: { type: "daily" }, minVersion: "Read one page", fullVersion: "Read for 20 minutes", reminderTime: "21:30", focus: ["skills", "growth", "new-habits"] },
  { name: "Gratitude journaling", category: "selfcare", icon: "heart", frequency: { type: "daily" }, minVersion: "Write one thing I'm grateful for", fullVersion: "Journal for 10 minutes", reminderTime: "22:00", focus: ["growth"] },
  { name: "Go for a walk", category: "health", icon: "footprints", frequency: { type: "weekly", timesPerWeek: 4 }, minVersion: "A 5-minute walk outside", fullVersion: "A 30-minute walk", focus: ["routines", "growth", "new-habits"] },
  { name: "Meditate", category: "spirituality", icon: "feather", frequency: { type: "daily" }, minVersion: "3 deep breaths", fullVersion: "10 minutes of quiet", reminderTime: "07:45", focus: ["growth", "routines"] },
];

export function suggestTemplates(focus: FocusArea[]): HabitTemplate[] {
  const scored = HABIT_TEMPLATES.map((t, i) => ({
    t,
    score: t.focus.filter((f) => focus.includes(f)).length * 10 - i * 0.1,
  }));
  return scored.sort((a, b) => b.score - a.score).slice(0, 6).map((s) => s.t);
}

export function habitFromTemplate(t: HabitTemplate, position: number, startDate = todayKey()): Habit {
  return {
    id: uid(),
    name: t.name,
    category: t.category,
    icon: t.icon,
    description: null,
    customCategory: null,
    frequency: t.frequency,
    startDate,
    reminderTime: t.reminderTime ?? null,
    reminderOn: Boolean(t.reminderTime),
    minVersion: t.minVersion,
    fullVersion: t.fullVersion,
    goalId: null,
    paused: false,
    position,
    createdAt: nowIso(),
  };
}

const FREELANCE_MILESTONES = [
  "Set up my Fiverr profile",
  "Create three portfolio projects",
  "Publish my freelance gigs",
  "Start applying to projects",
  "Get my first client 🎉",
];

export function goalSuggestions(focus: FocusArea[]): string[] {
  const map: Record<FocusArea, string> = {
    freelancing: "Start freelancing",
    business: "Launch my small business",
    skills: "Learn a new skill",
    routines: "Establish a morning routine",
    productivity: "Build a portfolio",
    "new-habits": "Improve my fitness",
    growth: "Become a calmer, kinder me",
  };
  const list = focus.map((f) => map[f]);
  for (const g of ["Start freelancing", "Establish a morning routine", "Learn a new skill"]) if (!list.includes(g)) list.push(g);
  return list.slice(0, 5);
}

export function milestonesFor(goalTitle: string): string[] {
  const t = goalTitle.toLowerCase();
  if (t.includes("freelanc")) return FREELANCE_MILESTONES;
  if (t.includes("business")) return ["Pick a business idea", "Talk to 5 potential customers", "Create a simple landing page", "Make my first sale"];
  if (t.includes("portfolio")) return ["Choose 3 projects to showcase", "Write case studies", "Publish the portfolio site"];
  if (t.includes("morning")) return ["Pick a wake-up time", "Prepare my evening the night before", "Keep it up for 7 days", "Keep it up for 21 days"];
  if (t.includes("fitness")) return ["Choose a simple workout plan", "Work out 3× in one week", "Complete 4 weeks"];
  if (t.includes("skill") || t.includes("learn")) return ["Choose a course or resource", "Finish the first module", "Build a small project", "Share what I learned"];
  return ["Define what success looks like", "Take the very first step", "Reach the halfway point", "Celebrate finishing! 🌸"];
}

export function makeGoal(title: string, category: HabitCategory = "personal", emoji = "🌱"): { goal: Goal; milestones: Milestone[] } {
  const goal: Goal = {
    id: uid(), title, description: null, category, emoji, targetDate: null,
    reminderOn: false, reminderTime: null, completedAt: null, createdAt: nowIso(),
  };
  const milestones = milestonesFor(title).map((m, i) => ({
    id: uid(), goalId: goal.id, title: m, kind: "milestone" as const, done: false, doneAt: null, position: i, createdAt: nowIso(),
  }));
  return { goal, milestones };
}

/** Realistic demo data: a few weeks of gentle, imperfect history. */
export function buildSampleData(base: AppData): AppData {
  const today = todayKey();
  const start = addDays(today, -27);

  const habits = base.habits.length
    ? base.habits.map((h) => ({ ...h, startDate: start }))
    : HABIT_TEMPLATES.slice(0, 5).map((t, i) => habitFromTemplate(t, i, start));

  const completions: Completion[] = [];
  habits.forEach((h, hi) => {
    for (let d = start; d < today; d = addDays(d, 1)) {
      const roll = hashString(h.id + d) % 100;
      // more consistent recently — it's a growth story!
      const age = diffDays(today, d);
      const chance = age < 8 ? 82 : age < 16 ? 70 : 58;
      const f = h.frequency;
      const scheduled = f.type === "daily" || (f.type === "weekdays" ? f.days.includes(weekdayOf(d)) : roll % 7 < 4);
      if (scheduled && roll < chance - hi * 2) {
        completions.push({ id: uid(), habitId: h.id, date: d, level: roll % 5 === 0 ? "min" : "full", createdAt: nowIso() });
      }
    }
  });

  const goals = [...base.goals];
  const milestones = [...base.milestones];
  if (!goals.some((g) => g.title.toLowerCase().includes("freelanc"))) {
    const { goal, milestones: ms } = makeGoal("Start freelancing", "career", "💻");
    goal.description = "Build a little income stream doing work I enjoy.";
    goal.targetDate = addDays(today, 60);
    goals.push(goal);
    milestones.push(...ms);
  }
  // mark early milestones done
  const byGoal = new Map<string, Milestone[]>();
  milestones.forEach((m) => byGoal.set(m.goalId, [...(byGoal.get(m.goalId) ?? []), m]));
  byGoal.forEach((list) => {
    list.sort((a, b) => a.position - b.position).slice(0, Math.min(2, list.length - 1)).forEach((m, i) => {
      m.done = true;
      m.doneAt = new Date(Date.now() - (10 - i * 4) * 864e5).toISOString();
    });
  });
  const freelance = goals.find((g) => g.title.toLowerCase().includes("freelanc"));
  if (freelance) {
    const apply = habits.find((h) => h.name.includes("freelance") || h.name.includes("coding"));
    if (apply) apply.goalId = freelance.id;
    ["Write my gig description", "Ask a friend to review my profile"].forEach((t, i) =>
      milestones.push({ id: uid(), goalId: freelance.id, title: t, kind: "task", done: i === 0, doneAt: i === 0 ? nowIso() : null, position: 100 + i, createdAt: nowIso() }),
    );
  }

  const priorities: Priority[] = [
    { id: uid(), date: today, title: "Apply to two freelance projects", done: false, position: 0, createdAt: nowIso() },
    { id: uid(), date: today, title: "Work on my business website", done: false, position: 1, createdAt: nowIso() },
    { id: uid(), date: addDays(today, -1), title: "Practice coding for 30 minutes", done: true, position: 0, createdAt: nowIso() },
  ];

  const reflections: Reflection[] = [
    { id: uid(), date: addDays(today, -1), mood: 4, day: "Busy but good! Felt focused in the morning.", accomplished: "Finished a portfolio project and went for a walk.", better: "Less scrolling before bed.", grateful: "A warm cup of tea and a sunny window.", createdAt: nowIso() },
    { id: uid(), date: addDays(today, -3), mood: 3, day: "A slow day, low energy.", accomplished: "Did the minimum version of my habits — still counts!", better: "Go to sleep earlier.", grateful: "My friend checking in on me.", createdAt: nowIso() },
    { id: uid(), date: addDays(today, -6), mood: 5, day: "Felt like myself again.", accomplished: "Published my first gig!", better: "Take more breaks.", grateful: "Small wins.", createdAt: nowIso() },
  ];

  return { ...base, habits, completions, goals, milestones, priorities, reflections };
}
