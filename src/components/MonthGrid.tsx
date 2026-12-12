"use client";

import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { fromKey, monthGrid, WEEK_ORDER, WEEKDAY_LETTER } from "@/lib/date";
import { cn } from "./ui";

/**
 * The home calendar: every day of the month is a tile.
 * done = sage with a tick, partly done = lilac dot, missed = sunken grey,
 * today = lilac ring, selected = lilac tint, future = outlined.
 */
export function MonthGrid({
  month,
  onMonth,
  selected,
  today,
  onSelect,
  progress,
}: {
  month: { y: number; m: number };
  onMonth: (m: { y: number; m: number }) => void;
  selected: string;
  today: string;
  onSelect: (d: string) => void;
  progress: (d: string) => number | null;
}) {
  const cells = monthGrid(month.y, month.m);
  const t = fromKey(today);
  const atCurrent = month.y === t.getFullYear() && month.m === t.getMonth();
  const shift = (d: number) => {
    const nm = month.m + d;
    onMonth({ y: month.y + Math.floor(nm / 12), m: ((nm % 12) + 12) % 12 });
  };

  return (
    <div className="rounded-2xl bg-white p-3 shadow-soft sm:p-4">
      <div className="mb-2 flex items-center justify-between px-1">
        <button aria-label="Previous month" onClick={() => shift(-1)} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-sunken cursor-pointer">
          <ChevronLeft size={18} />
        </button>
        <span className="text-[13px] font-bold text-ink-soft">
          {new Date(month.y, month.m, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </span>
        <button aria-label="Next month" disabled={atCurrent} onClick={() => shift(1)} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-sunken disabled:opacity-0 cursor-pointer">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEK_ORDER.map((d, i) => (
          <span key={i} className="pb-1 text-[11px] font-bold text-ink-faint">{WEEKDAY_LETTER[d]}</span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const p = progress(d);
          const future = d > today;
          const isToday = d === today;
          const isSel = d === selected;
          const done = p !== null && p >= 1;
          const partial = p !== null && p > 0 && p < 1;
          const missed = !future && !isToday && p === 0;
          return (
            <button
              key={d}
              onClick={() => onSelect(d)}
              aria-pressed={isSel}
              aria-label={`${fromKey(d).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}${done ? ", all done" : partial ? ", partly done" : ""}`}
              className={cn(
                "relative flex aspect-square flex-col items-center justify-center rounded-lg font-display text-[15px] font-semibold leading-none transition cursor-pointer",
                future && "border border-line text-ink-soft",
                !future && !done && "bg-sunken text-ink-soft",
                missed && "text-ink-faint",
                done && "bg-sage-100 text-sage-700",
                isSel && !done && "bg-lilac-100 text-lilac-700",
                isToday && "ring-2 ring-inset ring-lilac-500 text-lilac-700",
                isSel && !isToday && "ring-2 ring-inset ring-lilac-200",
              )}
            >
              <span className={cn(done && "text-[13px]")}>{fromKey(d).getDate()}</span>
              {done && <Check size={12} strokeWidth={3} className="mt-0.5" />}
              {partial && <span className="mt-1 h-1 w-1 rounded-full bg-lilac-500" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
