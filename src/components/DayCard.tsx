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

function useMark(habit: Habit, date: string) {
  const { actions, toast } = useStore();
  const [burst, fire] = usePulse(800);
  const mark = (level: "min" | "full") => {
    if (actions.toggleCompletion(habit.id, date, level)) {
      fire();
      void celebrateTap();
      toast(level === "min" ? "The tiny version still counts." : pick(CHEERS), "✓");
    }
  };
  return { mark, burst };
}

/** The featured card: scratch the foil to see the task, then mark it done. */
export function DayCard({ habit, date, revealed, onReveal, onOpen }: { habit: Habit; date: string; revealed: boolean; onReveal: () => void; onOpen: () => void }) {
  const Icon = habitIcon(habit.icon);
  const cat = CATEGORIES[habit.category];
  const { mark, burst } = useMark(habit, date);

  return (
    <ScratchCard revealed={revealed} onReveal={onReveal} foil={cat.foil} className="rounded-2xl bg-white shadow-soft">
      <div className="flex min-h-[188px] flex-col p-5">
        <button onClick={onOpen} className="text-left cursor-pointer" aria-label={`Details for ${habit.name}`}>
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
            <Icon size={14} strokeWidth={2} />
            {cat.label}
            {habit.reminderTime && <> · {formatTime(habit.reminderTime)}</>}
          </span>
          <span className="mt-1.5 block font-display text-[24px] font-medium leading-[30px] tracking-[-0.01em]">{habit.name}</span>
        </button>
        {habit.minVersion && <p className="mt-1 text-sm text-ink-soft">Tiny version: {habit.minVersion}</p>}
        <div className="relative mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Burst show={burst} />
          <button onClick={() => mark("full")} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-lilac-500 px-5 text-[15px] font-bold text-white transition hover:bg-lilac-700 active:scale-95 cursor-pointer">
            <Check size={18} strokeWidth={2.6} /> Mark done
          </button>
          {habit.minVersion && (
            <button onClick={() => mark("min")} className="h-11 rounded-full border border-line bg-white px-4 text-[15px] font-bold text-ink transition hover:bg-sunken active:scale-95 cursor-pointer">
              Just the tiny one
            </button>
          )}
        </div>
      </div>
    </ScratchCard>
  );
}

/** A compact row for the day's other habits. */
export function DayRow({ habit, date, revealed, onFocus, onOpen }: { habit: Habit; date: string; revealed: boolean; onFocus: () => void; onOpen: () => void }) {
  const { data, actions } = useStore();
  const completion = data.completions.find((c) => c.habitId === habit.id && c.date === date);
  const done = Boolean(completion);
  const Icon = habitIcon(habit.icon);
  const { mark, burst } = useMark(habit, date);

  return (
    <motion.div
      layout
      className={cn("flex items-center gap-3 rounded-2xl border px-3.5 py-3 transition-colors duration-300", done ? "border-sage-100 bg-sage-100" : "border-line bg-white")}
    >
      <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-[10px]", done ? "bg-white/60 text-sage-700" : "bg-sunken text-ink-soft")}>
        <Icon size={18} strokeWidth={1.9} />
      </span>
      <button onClick={done || revealed ? onOpen : onFocus} className="min-w-0 flex-1 text-left cursor-pointer">
        <span className="block truncate text-[15px] font-bold">{done || revealed ? habit.name : "A little something"}</span>
        <span className={cn("block text-xs font-semibold", done ? "text-sage-700" : "text-ink-soft")}>
          {done ? (completion?.level === "min" ? "Tiny version done" : "Done") : revealed ? "Ready when you are" : "Scratch to reveal"}
        </span>
      </button>
      <span className="relative">
        <Burst show={burst} count={8} />
        {done ? (
          <button aria-label={`Undo ${habit.name}`} onClick={() => actions.toggleCompletion(habit.id, date)} className="group grid h-7 w-7 place-items-center rounded-full bg-sage-700 text-white cursor-pointer">
            <Check size={14} strokeWidth={3} className="group-hover:hidden" />
            <RotateCcw size={13} className="hidden group-hover:block" />
          </button>
        ) : revealed ? (
          <button aria-label={`Mark ${habit.name} done`} onClick={() => mark("full")} className="block h-7 w-7 rounded-full border-2 border-line hover:border-lilac-500 cursor-pointer" />
        ) : (
          <button aria-label="Scratch this card" onClick={onFocus} className="grid h-8 w-11 place-items-center rounded-lg bg-lilac-200 cursor-pointer">
            <FlowerMark size={16} />
          </button>
        )}
      </span>
    </motion.div>
  );
}

export function FlowerMark({ size = 20, color = "#6A5ABD", center = "#DCD6F7" }: { size?: number; color?: string; center?: string }) {
  return (
    <svg width={size} height={size} viewBox="-22 -22 44 44" aria-hidden>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-10" rx="7" ry="10" fill={color} transform={`rotate(${a})`} />
      ))}
      <circle r="5.5" fill={center} />
    </svg>
  );
}
