"use client";

import { motion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import type { Habit } from "@/lib/types";
import { CATEGORIES, CHEERS, habitIcon, pick } from "@/lib/meta";
import { formatTime } from "@/lib/date";
import { useStore } from "@/lib/store";
import { celebrateTap } from "@/lib/haptics";
import { ScratchCard } from "./ScratchCard";
import { Burst, cn, usePulse } from "./ui";

/** One habit for one day, as a scratch card: scratch → see the task → mark it done. */
export function DayCard({ habit, date, revealed, onReveal, onOpen }: { habit: Habit; date: string; revealed: boolean; onReveal: () => void; onOpen: () => void }) {
  const { data, actions, toast } = useStore();
  const completion = data.completions.find((c) => c.habitId === habit.id && c.date === date);
  const done = Boolean(completion);
  const cat = CATEGORIES[habit.category];
  const Icon = habitIcon(habit.icon);
  const [burst, fire] = usePulse(800);

  const mark = (level: "min" | "full") => {
    if (actions.toggleCompletion(habit.id, date, level)) {
      fire();
      void celebrateTap();
      toast(level === "min" ? "The tiny version still counts!" : pick(CHEERS), "🌸");
    }
  };

  return (
    <ScratchCard revealed={revealed || done} onReveal={onReveal} foil={cat.foil} label="scratch me" className="rounded-[22px] shadow-soft">
      <motion.div
        animate={done ? { scale: [1, 1.03, 1] } : { scale: 1 }}
        transition={{ duration: 0.35 }}
        className={cn("flex h-full min-h-[168px] flex-col p-4 transition-colors duration-500", done ? cat.bg : "bg-white")}
      >
        <button onClick={onOpen} className="flex items-start gap-2.5 text-left cursor-pointer" aria-label={`Details for ${habit.name}`}>
          <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", cat.chip)}>
            <Icon size={17} />
          </span>
          <span className="min-w-0">
            <span className="block font-bold leading-snug">{habit.name}</span>
            {habit.reminderTime && <span className="text-xs font-semibold text-ink-faint">{formatTime(habit.reminderTime)}</span>}
          </span>
        </button>

        {habit.minVersion && !done && <p className="mt-2 text-xs text-ink-soft">Tiny version: {habit.minVersion}</p>}

        <div className="relative mt-auto pt-3">
          <Burst show={burst} />
          {done ? (
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-display font-medium">
                <span className="grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: cat.dot }}><Check size={14} strokeWidth={3} /></span>
                {completion?.level === "min" ? "Tiny done!" : "Done!"}
              </span>
              <button aria-label={`Undo ${habit.name}`} onClick={() => actions.toggleCompletion(habit.id, date)} className="grid h-8 w-8 place-items-center rounded-full text-ink-faint hover:bg-white/60 hover:text-ink cursor-pointer">
                <RotateCcw size={14} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => mark("full")} className="h-9 flex-1 rounded-full bg-lavender text-sm font-bold text-ink transition hover:bg-[#d1c9f3] active:scale-95 cursor-pointer">
                Done
              </button>
              {habit.minVersion && (
                <button onClick={() => mark("min")} title="I did the tiny version" className="h-9 rounded-full bg-butter-soft px-3 text-xs font-extrabold text-[#9a7413] transition active:scale-95 cursor-pointer">
                  tiny
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </ScratchCard>
  );
}
