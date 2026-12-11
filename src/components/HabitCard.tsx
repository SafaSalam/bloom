"use client";

import { motion } from "framer-motion";
import { Clock, Flame, Link2 } from "lucide-react";
import type { Habit } from "@/lib/types";
import { CATEGORIES, CHEERS, habitIcon, pick } from "@/lib/meta";
import { formatTime } from "@/lib/date";
import { frequencyLabel, streakOf } from "@/lib/stats";
import { useStore } from "@/lib/store";
import { celebrateTap } from "@/lib/haptics";
import { Burst, CheckCircle, cn, usePulse } from "./ui";

export function HabitCard({ habit, date, onOpen }: { habit: Habit; date: string; onOpen?: () => void }) {
  const { data, actions, toast } = useStore();
  const completion = data.completions.find((c) => c.habitId === habit.id && c.date === date);
  const done = Boolean(completion);
  const cat = CATEGORIES[habit.category];
  const Icon = habitIcon(habit.icon);
  const streak = streakOf(habit, data.completions, date);
  const goal = habit.goalId ? data.goals.find((g) => g.id === habit.goalId) : null;
  const [burst, fire] = usePulse(800);

  const complete = (level: "min" | "full") => {
    const nowDone = actions.toggleCompletion(habit.id, date, level);
    if (nowDone) {
      fire();
      void celebrateTap();
      if (Math.random() < 0.45) toast(level === "min" ? "The tiny version still counts!" : pick(CHEERS), "🌸");
    }
  };

  return (
    <motion.div
      layout
      animate={done ? { scale: [1, 1.025, 1] } : { scale: 1 }}
      transition={{ duration: 0.35 }}
      className={cn(
        "relative flex items-center gap-3.5 rounded-[22px] p-3.5 pr-4 shadow-soft transition-colors duration-500",
        done ? cat.bg : "bg-white",
      )}
    >
      <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer" aria-label={`Open ${habit.name}`}>
        <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-2xl", cat.chip)}>
          <Icon size={22} strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate font-bold transition", done && "text-ink-soft")}>{habit.name}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-semibold text-ink-soft">
            {habit.reminderTime && (
              <span className="inline-flex items-center gap-1"><Clock size={12} />{formatTime(habit.reminderTime)}</span>
            )}
            <span>{frequencyLabel(habit)}</span>
            {streak.value > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-butter px-1.5 py-0.5 text-[11px] text-[#9a7413]">
                <Flame size={11} />{streak.value} {streak.unit}{streak.value > 1 ? "s" : ""}
              </span>
            )}
            {goal && <span className="inline-flex items-center gap-1 truncate"><Link2 size={11} />{goal.emoji} {goal.title}</span>}
          </span>
          {!done && habit.minVersion && (
            <span className="mt-1 block truncate text-xs text-ink-faint">Tiny version: {habit.minVersion}</span>
          )}
        </span>
      </button>
      {!done && habit.minVersion && (
        <button onClick={() => complete("min")} className="shrink-0 rounded-full border-2 border-butter bg-butter-soft px-2.5 py-1 text-[11px] font-extrabold text-[#9a7413] transition hover:bg-butter sm:block cursor-pointer" title="I did the tiny version">
          tiny ✓
        </button>
      )}
      <div className="relative">
        <Burst show={burst} />
        <CheckCircle checked={done} half={completion?.level === "min"} onClick={() => complete("full")} label={done ? `Mark ${habit.name} as not done` : `Complete ${habit.name}`} color={cat.dot} />
      </div>
    </motion.div>
  );
}
