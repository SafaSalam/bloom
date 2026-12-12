import {
  Apple, Bed, Bike, BookOpen, Brain, Briefcase, Code, Coffee, Dumbbell, Feather, Flower2,
  Footprints, GlassWater, HandHeart, Heart, Laptop, Leaf, Lightbulb, Moon, Music, NotebookPen,
  PenLine, Rocket, Salad, Smile, Sparkles, Sprout, Store, Sun, Wallet, Wind, Camera, Languages,
  Palette, Mail, Phone, type LucideIcon,
} from "lucide-react";
import type { FocusArea, HabitCategory } from "./types";

export const HABIT_ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles, sprout: Sprout, dumbbell: Dumbbell, footprints: Footprints, bike: Bike,
  water: GlassWater, salad: Salad, apple: Apple, bed: Bed, moon: Moon, sun: Sun, book: BookOpen,
  code: Code, brain: Brain, languages: Languages, pen: PenLine, journal: NotebookPen,
  briefcase: Briefcase, laptop: Laptop, mail: Mail, phone: Phone, store: Store, rocket: Rocket,
  wallet: Wallet, lightbulb: Lightbulb, palette: Palette, camera: Camera, music: Music,
  heart: Heart, hands: HandHeart, feather: Feather, wind: Wind, leaf: Leaf, flower: Flower2,
  coffee: Coffee, smile: Smile,
};

export function habitIcon(key: string): LucideIcon {
  return HABIT_ICONS[key] ?? Sparkles;
}

export interface CategoryMeta {
  label: string;
  /** Categories share one look on purpose: told apart by icon, not colour. */
  bg: string; // done-state fill
  chip: string; // icon tile
  dot: string; // hex for charts
  foil: string; // the single brand scratch foil
  icon: string;
}

export const CATEGORIES: Record<HabitCategory, CategoryMeta> = {
  health: { label: "Health & Fitness", bg: "bg-sage-100", chip: "bg-sunken", dot: "#6A5ABD", foil: "#DCD6F7", icon: "dumbbell" },
  learning: { label: "Learning", bg: "bg-sage-100", chip: "bg-sunken", dot: "#6A5ABD", foil: "#DCD6F7", icon: "book" },
  career: { label: "Career", bg: "bg-sage-100", chip: "bg-sunken", dot: "#6A5ABD", foil: "#DCD6F7", icon: "briefcase" },
  business: { label: "Business", bg: "bg-sage-100", chip: "bg-sunken", dot: "#6A5ABD", foil: "#DCD6F7", icon: "store" },
  personal: { label: "Personal Development", bg: "bg-sage-100", chip: "bg-sunken", dot: "#6A5ABD", foil: "#DCD6F7", icon: "sprout" },
  spirituality: { label: "Spirituality", bg: "bg-sage-100", chip: "bg-sunken", dot: "#6A5ABD", foil: "#DCD6F7", icon: "feather" },
  selfcare: { label: "Self-care", bg: "bg-sage-100", chip: "bg-sunken", dot: "#6A5ABD", foil: "#DCD6F7", icon: "heart" },
  custom: { label: "Custom", bg: "bg-sage-100", chip: "bg-sunken", dot: "#6A5ABD", foil: "#DCD6F7", icon: "sparkles" },
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as HabitCategory[];

export const FOCUS_AREAS: { key: FocusArea; label: string; emoji: string }[] = [
  { key: "routines", label: "Building better daily routines", emoji: "🌤️" },
  { key: "new-habits", label: "Starting new habits", emoji: "🌱" },
  { key: "productivity", label: "Becoming more productive", emoji: "⚡" },
  { key: "freelancing", label: "Starting freelancing", emoji: "💻" },
  { key: "business", label: "Launching a business", emoji: "🚀" },
  { key: "skills", label: "Learning new skills", emoji: "📚" },
  { key: "growth", label: "Personal growth", emoji: "🌸" },
];

export const GOAL_EMOJIS = ["🌱", "💻", "🚀", "📚", "🎨", "💪", "🌅", "💼", "✨", "🧘", "💰", "🌸"];

export const MOODS = [
  { value: 1, emoji: "🥺", label: "Rough" },
  { value: 2, emoji: "😕", label: "Meh" },
  { value: 3, emoji: "🙂", label: "Okay" },
  { value: 4, emoji: "😊", label: "Good" },
  { value: 5, emoji: "🥰", label: "Lovely" },
];

export const QUOTES = [
  "A little progress is still progress.",
  "One small step at a time.",
  "You don't have to be perfect, just present.",
  "Tiny habits, big blooms.",
  "Be gentle with yourself. You're growing.",
  "Showing up is the whole secret.",
  "Every day is a fresh little seed.",
  "Slow growth is still growth.",
  "You're becoming who you want to be.",
  "Consistency is a quiet kind of magic.",
];

export const CHEERS = [
  "Look at you showing up!",
  "You've got this!",
  "Yay, another one done!",
  "That's the spirit!",
  "Little steps, big you!",
  "Proud of you!",
  "A flower for your garden",
  "Pip is doing a happy waddle!",
  "Another card, scratched and done!",
  "One more day, one more you.",
];

export function pick<T>(arr: T[], seed?: number): T {
  const i = seed === undefined ? Math.floor(Math.random() * arr.length) : Math.abs(seed) % arr.length;
  return arr[i];
}

/** Stable "random" based on a string, e.g. pick the same quote all day */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
