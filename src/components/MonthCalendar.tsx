"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fromKey, monthGrid, todayKey, WEEK_ORDER, WEEKDAY_LETTER } from "@/lib/date";
import { cn } from "./ui";

export interface DayMark {
  /** 0..1 intensity, or a status */
  level: number;
  label?: string;
}

export function MonthCalendar({
  marks,
  color = "#A99BD8",
  onDayClick,
  isDisabled,
  initialMonth,
}: {
  marks: Map<string, DayMark>;
  color?: string;
  onDayClick?: (date: string) => void;
  isDisabled?: (date: string) => boolean;
  initialMonth?: string;
}) {
  const start = fromKey(initialMonth ?? todayKey());
  const [ym, setYm] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const cells = monthGrid(ym.y, ym.m);
  const today = todayKey();
  const now = new Date();
  const atCurrent = ym.y === now.getFullYear() && ym.m === now.getMonth();
  const title = new Date(ym.y, ym.m, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });

  const shift = (d: number) =>
    setYm(({ y, m }) => {
      const nm = m + d;
      return { y: y + Math.floor(nm / 12), m: ((nm % 12) + 12) % 12 };
    });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button aria-label="Previous month" onClick={() => shift(-1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-lavender-soft cursor-pointer">
          <ChevronLeft size={18} />
        </button>
        <span className="font-display text-[15px] font-medium">{title}</span>
        <button aria-label="Next month" disabled={atCurrent} onClick={() => shift(1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-lavender-soft disabled:opacity-30 cursor-pointer disabled:cursor-default">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEK_ORDER.map((d, i) => (
          <span key={i} className="pb-1 text-[11px] font-extrabold text-ink-faint">{WEEKDAY_LETTER[d]}</span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const mark = marks.get(d);
          const future = d > today;
          const disabled = future || isDisabled?.(d);
          const lvl = mark?.level ?? 0;
          return (
            <button
              key={d}
              type="button"
              disabled={disabled || !onDayClick}
              onClick={() => onDayClick?.(d)}
              title={mark?.label}
              aria-label={`${fromKey(d).toLocaleDateString()}${mark?.label ? `: ${mark.label}` : ""}`}
              className={cn(
                "relative grid aspect-square place-items-center rounded-xl text-[13px] font-bold transition",
                onDayClick && !disabled && "cursor-pointer hover:ring-2 hover:ring-lavender",
                future ? "text-ink-faint/50" : disabled ? "text-ink-faint" : "text-ink",
                d === today && "ring-2 ring-plum",
              )}
              style={{ background: lvl > 0 ? `color-mix(in srgb, ${color} ${Math.round(35 + lvl * 65)}%, #F7F4EE)` : future ? "transparent" : "#F7F4EE" }}
            >
              {fromKey(d).getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
