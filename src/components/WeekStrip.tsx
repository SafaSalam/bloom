"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, fromKey, startOfWeek, WEEKDAY_SHORT } from "@/lib/date";
import { cn } from "./ui";

/** Mon–Sun strip. Tap a day to open it. `progress` gives 0..1 per day (or null). */
export function WeekStrip({
  selected,
  today,
  onSelect,
  progress,
}: {
  selected: string;
  today: string;
  onSelect: (d: string) => void;
  progress: (d: string) => number | null;
}) {
  const start = startOfWeek(selected);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const canGoNext = addDays(start, 7) <= startOfWeek(today);

  return (
    <div className="flex items-center gap-1">
      <button aria-label="Previous week" onClick={() => onSelect(addDays(start, -7))} className="grid h-9 w-7 shrink-0 place-items-center rounded-full text-ink-faint hover:text-ink cursor-pointer">
        <ChevronLeft size={18} />
      </button>
      <div className="grid flex-1 grid-cols-7 gap-1">
        {days.map((d) => {
          const p = progress(d);
          const active = d === selected;
          const isToday = d === today;
          return (
            <button
              key={d}
              onClick={() => onSelect(d)}
              aria-pressed={active}
              aria-label={fromKey(d).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
              className="relative flex flex-col items-center gap-1 rounded-2xl py-2 cursor-pointer"
            >
              {active && <motion.span layoutId="day-active" className="absolute inset-0 rounded-2xl bg-lavender" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
              <span className={cn("relative text-[11px] font-bold", active ? "text-ink-soft" : "text-ink-faint")}>{WEEKDAY_SHORT[fromKey(d).getDay()].slice(0, 2)}</span>
              <span className={cn("relative font-display text-lg leading-none", active ? "text-ink" : d > today ? "text-ink-faint" : "text-ink", isToday && !active && "underline decoration-plum decoration-2 underline-offset-4")}>
                {fromKey(d).getDate()}
              </span>
              <span
                className="relative h-1.5 w-1.5 rounded-full"
                style={{
                  background: p === null ? "transparent" : p >= 1 ? "#8FCFB0" : p > 0 ? "#A99BD8" : active ? "rgba(255,255,255,0.8)" : "#E9E4DA",
                }}
              />
            </button>
          );
        })}
      </div>
      <button aria-label="Next week" disabled={!canGoNext} onClick={() => onSelect(addDays(start, 7))} className="grid h-9 w-7 shrink-0 place-items-center rounded-full text-ink-faint hover:text-ink disabled:opacity-0 cursor-pointer">
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
