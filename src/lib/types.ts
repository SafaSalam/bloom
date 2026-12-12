export type FocusArea =
  | "routines"
  | "new-habits"
  | "productivity"
  | "freelancing"
  | "business"
  | "skills"
  | "growth";

export type HabitCategory =
  | "health"
  | "learning"
  | "career"
  | "business"
  | "personal"
  | "spirituality"
  | "selfcare"
  | "custom";

export type Frequency =
  | { type: "daily" }
  | { type: "weekdays"; days: number[] } // 0 = Sunday … 6 = Saturday
  | { type: "weekly"; timesPerWeek: number }; // "custom": any days, N times a week

export interface Profile {
  id: string;
  name: string;
  focusAreas: FocusArea[];
  mainGoal: string;
  onboarded: boolean;
  remindersEnabled: boolean;
  gardenEnabled: boolean;
  dailyReminderTime?: string | null; // HH:mm, when today's cards are ready
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  customCategory?: string | null;
  description?: string | null;
  icon: string; // lucide icon key from ICONS map
  frequency: Frequency;
  startDate: string; // YYYY-MM-DD
  reminderTime?: string | null; // HH:mm
  reminderOn: boolean;
  minVersion?: string | null;
  fullVersion?: string | null;
  goalId?: string | null;
  paused: boolean;
  position: number;
  createdAt: string;
}

export interface Completion {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  level: "min" | "full";
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string | null;
  category: HabitCategory;
  emoji: string;
  targetDate?: string | null;
  reminderTime?: string | null;
  reminderOn: boolean;
  completedAt?: string | null;
  createdAt: string;
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  kind: "milestone" | "task";
  done: boolean;
  doneAt?: string | null;
  position: number;
  createdAt: string;
}

export interface Priority {
  id: string;
  date: string;
  title: string;
  done: boolean;
  position: number;
  createdAt: string;
}

export interface Reflection {
  id: string;
  date: string;
  mood: number; // 1..5
  day: string;
  accomplished: string;
  better: string;
  grateful: string;
  createdAt: string;
}

export interface GardenProgress {
  id: string;
  flowers: number;
  plants: number;
  decorations: string[];
  seen: string[]; // unlock keys the user has already celebrated
  updatedAt: string;
}

export type Tint = "lilac" | "peach" | "sage" | "sky" | "butter";

/** A day-by-day activity: exactly one task per day. */
export interface Program {
  id: string; // "lib:<key>" for built-ins, uuid for custom
  title: string;
  description: string;
  icon: string;
  tint: Tint;
  tasks: string[]; // tasks[0] is day 1
  createdAt: string;
}

export interface Enrollment {
  id: string;
  programId: string;
  startDate: string; // day 1
  status: "active" | "left";
  createdAt: string;
}

export interface ProgramCheck {
  id: string;
  enrollmentId: string;
  day: number;
  date: string;
  createdAt: string;
}

export interface AppData {
  profile: Profile | null;
  habits: Habit[];
  completions: Completion[];
  goals: Goal[];
  milestones: Milestone[];
  priorities: Priority[];
  reflections: Reflection[];
  garden: GardenProgress | null;
  programs: Program[]; // custom programs only
  enrollments: Enrollment[];
  checks: ProgramCheck[];
}

export type TableName =
  | "profiles"
  | "habits"
  | "habit_completions"
  | "goals"
  | "goal_milestones"
  | "daily_priorities"
  | "daily_reflections"
  | "garden_progress"
  | "programs"
  | "program_enrollments"
  | "program_checks";

export const EMPTY_DATA: AppData = {
  profile: null,
  habits: [],
  completions: [],
  goals: [],
  milestones: [],
  priorities: [],
  reflections: [],
  garden: null,
  programs: [],
  enrollments: [],
  checks: [],
};
