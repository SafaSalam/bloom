import type { AppData, Enrollment, Program, ProgramCheck, Tint } from "./types";
import { addDays, diffDays } from "./date";

/** Soft colour sets for programs. One tint per program keeps screens warm without getting busy. */
export const TINTS: Record<Tint, { label: string; soft: string; foil: string; accent: string; ink: string }> = {
  lilac: { label: "Lilac", soft: "#EFECFA", foil: "#DCD6F7", accent: "#6A5ABD", ink: "#4B3D96" },
  peach: { label: "Peach", soft: "#FDEBDF", foil: "#F8D3BC", accent: "#C8693F", ink: "#8E4322" },
  sage: { label: "Sage", soft: "#E4F0E8", foil: "#C8E2D2", accent: "#4E8A69", ink: "#2F6248" },
  sky: { label: "Sky", soft: "#E4EEF8", foil: "#C9DCF0", accent: "#4D7CB0", ink: "#2D5784" },
  butter: { label: "Butter", soft: "#FBF1D6", foil: "#F3E0A6", accent: "#B58A1E", ink: "#7A5B0C" },
};
export const TINT_KEYS = Object.keys(TINTS) as Tint[];

const lib = (key: string, title: string, description: string, icon: string, tint: Tint, tasks: string[]): Program => ({
  id: `lib:${key}`, title, description, icon, tint, tasks, createdAt: "2026-01-01T00:00:00.000Z",
});

export const LIBRARY: Program[] = [
  lib("freelance", "Freelance launch", "Set up and land your first gig, one small step a day.", "briefcase", "peach", [
    "Write down 3 skills someone would pay you for",
    "Pick one service to offer first and name it in one sentence",
    "Look at 5 freelancers who offer it and note what you like",
    "Write a 3-sentence bio: who you help, how, and one result",
    "Choose a platform (Upwork, Fiverr, LinkedIn…) and create your account",
    "Add a friendly, clear profile photo",
    "Draft your first service description",
    "Make one small portfolio sample, even a mock project",
    "Set a starting price and write down why",
    "Polish your profile headline",
    "Ask a friend to read your profile and give honest feedback",
    "Write a reusable proposal template",
    "Send your first proposal",
    "Send two more proposals",
    "Post about your service once where your people hang out",
    "Message 3 people you know who might need your help",
    "Make a second portfolio sample",
    "Follow up on proposals with a short, kind message",
    "Note what's working and what isn't",
    "Send 3 more proposals with what you learned",
    "Celebrate: write down everything you built in 21 days",
  ]),
  lib("reading", "21 days of reading", "Build a gentle reading habit with a small task each day.", "book", "lilac", [
    "Choose a book you're genuinely curious about",
    "Read 5 pages before bed",
    "Read 10 pages and note one line you liked",
    "Read somewhere new: a café, a park, a balcony",
    "Read for 15 minutes without your phone nearby",
    "Write 2 sentences about what's happened so far",
    "Read a chapter",
    "Read 10 pages first thing in the morning",
    "Tell someone about the book",
    "Read for 20 minutes",
    "Copy your favourite quote so far into your notes",
    "Read a chapter outside",
    "Read 15 pages and guess what happens next",
    "Read before opening social media today",
    "Read for 25 minutes",
    "Look up one word or idea you didn't know",
    "Read a chapter with a warm drink",
    "Read 20 pages",
    "Write what you'd tell a friend about this book",
    "Pick your next book",
    "Finish a chapter and celebrate 21 days of reading",
  ]),
  lib("move", "Move every day", "Gentle daily movement. No gym, no pressure.", "footprints", "sage", [
    "Take a 10-minute walk",
    "Stretch for 5 minutes after waking up",
    "Do 10 squats while the kettle boils",
    "Walk for 15 minutes and notice 3 nice things",
    "Dance to two songs",
    "Take the stairs every time today",
    "Try a 10-minute beginner yoga video",
    "Walk 20 minutes",
    "Do a 2-minute plank, split however you like",
    "Stretch your neck and shoulders 3 times today",
    "Walk somewhere you'd usually drive or ride",
    "Do 3 rounds: 10 squats, 10 wall push-ups",
    "Try a 15-minute yoga or pilates video",
    "Walk 25 minutes with a podcast",
    "Hold a 1-minute wall sit, twice",
    "Dance to three songs",
    "Stretch for 10 minutes before bed",
    "Walk 30 minutes",
    "Do your favourite movement from this program",
    "Try something new: skipping, cycling, a swim",
    "Celebrate with a long, easy walk",
  ]),
  lib("mornings", "Mindful mornings", "A calmer start, five quiet minutes at a time.", "sun", "butter", [
    "Drink a glass of water before your phone",
    "Take 5 slow breaths by a window",
    "Write one thing you're looking forward to",
    "Make your bed and notice how it feels",
    "Spend 5 minutes without a screen",
    "Stretch gently for 3 minutes",
    "Write down your one priority for today",
    "Eat breakfast sitting down, no scrolling",
    "Step outside for 2 minutes of fresh air",
    "Write 3 things you're grateful for",
    "Try a 5-minute guided breathing session",
    "Plan tomorrow morning tonight",
    "Wake up 10 minutes earlier and just sit",
    "Notice which morning step you liked most and keep it",
  ]),
  lib("code", "Learn to code basics", "From zero to a tiny program, one bite a day.", "code", "sky", [
    "Pick a beginner course or site (freeCodeCamp, Codecademy…)",
    "Learn what a variable is and make one",
    "Print 'Hello' with your name",
    "Learn about strings and join two together",
    "Do maths with numbers in code",
    "Write an if statement that checks your age",
    "Make a list of your 3 favourite foods",
    "Loop through that list and print each one",
    "Write your first function",
    "Give your function an input and use it",
    "Solve one tiny practice problem",
    "Learn what a bug is and fix one on purpose",
    "Read someone else's short code and explain it",
    "Make a program that counts from 1 to 10",
    "Build a tip calculator",
    "Learn about objects or dictionaries",
    "Store a contact with a name and number",
    "Solve two practice problems",
    "Plan a tiny project you'd enjoy",
    "Build the first part of it",
    "Finish it and show someone",
  ]),
  lib("selfcare", "Self-care reset", "Fourteen small kindnesses to yourself.", "heart", "peach", [
    "Drink 6 glasses of water today",
    "Go to bed 30 minutes earlier",
    "Cook or order something nourishing",
    "Take a long shower or bath with no rush",
    "Unfollow 5 accounts that drain you",
    "Call or message someone who makes you smile",
    "Spend 20 minutes on something just for fun",
    "Tidy one small corner of your room",
    "Write a kind note to yourself",
    "Take a nap or rest without guilt",
    "Wear something that makes you feel good",
    "Go for a slow walk with no destination",
    "Say no to one thing you don't want to do",
    "List 5 things you did well these two weeks",
  ]),
  lib("declutter", "Tiny declutter", "A week of small, satisfying tidy-ups.", "sparkles", "lilac", [
    "Clear your bedside table",
    "Delete 50 photos you don't need",
    "Empty one drawer and keep only what you use",
    "Clean out your bag or backpack",
    "Unsubscribe from 10 emails",
    "Donate or bag 5 clothes you don't wear",
    "Clear your desk and enjoy the space",
  ]),
];

export function allPrograms(data: AppData): Program[] {
  return [...LIBRARY, ...data.programs];
}

export function programById(data: AppData, id: string): Program | undefined {
  return id.startsWith("lib:") ? LIBRARY.find((p) => p.id === id) : data.programs.find((p) => p.id === id);
}

export function dateOfDay(e: Enrollment, day: number) {
  return addDays(e.startDate, day - 1);
}

export interface EnrollmentState {
  program: Program;
  enrollment: Enrollment;
  length: number;
  day: number; // today's day number (may exceed length when finished)
  finished: boolean;
  doneDays: Set<number>;
  doneToday: boolean;
  task: string | null; // today's task
}

export function enrollmentState(data: AppData, e: Enrollment, today: string): EnrollmentState | null {
  const program = programById(data, e.programId);
  if (!program) return null;
  const length = program.tasks.length;
  const day = diffDays(today, e.startDate) + 1;
  const doneDays = new Set(data.checks.filter((c: ProgramCheck) => c.enrollmentId === e.id).map((c) => c.day));
  const finished = day > length;
  return {
    program, enrollment: e, length, day, finished, doneDays,
    doneToday: doneDays.has(day),
    task: !finished && day >= 1 ? program.tasks[day - 1] : null,
  };
}

export function activeEnrollments(data: AppData, today: string): EnrollmentState[] {
  return data.enrollments
    .filter((e) => e.status === "active")
    .map((e) => enrollmentState(data, e, today))
    .filter((s): s is EnrollmentState => Boolean(s))
    .sort((a, b) => Number(a.finished) - Number(b.finished) || a.enrollment.createdAt.localeCompare(b.enrollment.createdAt));
}

/** Days with at least one program task done. */
export function programDays(data: AppData): Set<string> {
  return new Set(data.checks.map((c) => c.date));
}
