"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Flame, Lock, Moon, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { fromKey, prettyDate } from "@/lib/date";
import { isScheduled, showUpStreak } from "@/lib/stats";
import { useRevealed } from "@/lib/reveals";
import type { Habit } from "@/lib/types";
import { DayCard, DayRow, FlowerMark } from "@/components/DayCard";
import { MonthGrid } from "@/components/MonthGrid";
import { HabitDetail } from "@/components/HabitDetail";
import { HabitForm } from "@/components/HabitForm";
import { Priorities } from "@/components/Priorities";
import { Seedling } from "@/components/illustrations";
import { Button, EmptyState } from "@/components/ui";

export default function HomePage() {
  const { data, today } = useStore();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => ({ y: fromKey(today).getFullYear(), m: fromKey(today).getMonth() }));
  const [focusId, setFocusId] = useState<string | null>(null);
  const [open, setOpen] = useState<Habit | null>(null);
  const [adding, setAdding] = useState(false);
  const { revealed, reveal } = useRevealed(selected);

  useEffect(() => setFocusId(null), [selected]);

  const isFuture = selected > today;
  const isToday = selected === today;
  const isDone = (id: string) => data.completions.some((c) => c.habitId === id && c.date === selected);

  const habits = useMemo(
    () =>
      data.habits
        .filter((h) => isScheduled(h, selected, data.completions))
        .sort((a, b) => (a.reminderTime ?? "99").localeCompare(b.reminderTime ?? "99") || a.position - b.position),
    [data.habits, data.completions, selected],
  );
  const doneCount = habits.filter((h) => isDone(h.id)).length;
  const allDone = habits.length > 0 && doneCount === habits.length;
  const featured = habits.find((h) => h.id === focusId && !isDone(h.id)) ?? habits.find((h) => !isDone(h.id)) ?? null;
  const rest = habits.filter((h) => h !== featured);
  const streak = showUpStreak(data, today);

  const dayProgress = (d: string) => {
    if (d > today) return null;
    const hs = data.habits.filter((h) => isScheduled(h, d, data.completions));
    if (!hs.length) return null;
    return hs.filter((h) => data.completions.some((c) => c.habitId === h.id && c.date === d)).length / hs.length;
  };

  const pickDay = (d: string) => {
    setSelected(d);
    const k = fromKey(d);
    setMonth({ y: k.getFullYear(), m: k.getMonth() });
  };

  return (
    <div className="mx-auto max-w-xl">
      <header className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-semibold text-ink-soft">{prettyDate(today, { weekday: "long" })}, {fromKey(today).getDate()}</p>
          <h1 className="text-[34px] leading-10">{fromKey(today).toLocaleDateString(undefined, { month: "long" })}</h1>
        </div>
        <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-lilac-100 px-3 py-1.5 text-sm font-bold text-lilac-700" title="Days in a row you showed up">
          <Flame size={15} strokeWidth={2.2} /> {streak}
        </span>
      </header>

      <MonthGrid month={month} onMonth={setMonth} selected={selected} today={today} onSelect={pickDay} progress={dayProgress} />

      <AnimatePresence mode="wait">
        <motion.section key={selected} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }} className="mt-6">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="font-heading text-[17px]">{isToday ? "Today's card" : prettyDate(selected, { weekday: "long", month: "short", day: "numeric" })}</h2>
            {!isFuture && habits.length > 0 && <span className="text-[13px] font-semibold text-ink-soft">{doneCount} of {habits.length} done</span>}
          </div>

          {data.habits.length === 0 ? (
            <EmptyState art={<Seedling size={96} />} title="No habits yet" message="Add one small habit. Each day it becomes a card to scratch." action={<Button icon={Plus} onClick={() => setAdding(true)}>Add a habit</Button>} />
          ) : habits.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line py-10 text-center text-ink-soft">A free day. Rest is part of growing too.</p>
          ) : isFuture ? (
            <div className="flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-ink-soft">
              <Lock size={18} />
              <span className="text-sm font-bold">{habits.length} card{habits.length > 1 ? "s" : ""} open on {prettyDate(selected, { weekday: "long" })}</span>
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {allDone ? (
                  <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="relative mb-3 overflow-hidden rounded-2xl bg-blush-100 p-5">
                    <div className="absolute right-4 top-4"><FlowerMark size={52} color="#94405F" center="#F6DDE6" /></div>
                    <p className="text-[13px] font-semibold text-blush-700">{isToday ? "Day complete" : "All done that day"}</p>
                    <h3 className="mt-1 max-w-[16rem] text-[22px] leading-7">
                      {isToday && streak > 1 ? `${streak}-day streak. Your garden grew a bloom.` : "Every card done. Lovely work."}
                    </h3>
                    <Link href="/garden" className="mt-4 inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-bold text-ink">See garden</Link>
                  </motion.div>
                ) : featured ? (
                  <motion.div key={featured.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.22 }} className="mb-3">
                    <DayCard habit={featured} date={selected} revealed={revealed.includes(featured.id)} onReveal={() => reveal(featured.id)} onOpen={() => setOpen(featured)} />
                  </motion.div>
                ) : null}
              </AnimatePresence>
              {rest.map((h) => (
                <DayRow key={h.id} habit={h} date={selected} revealed={revealed.includes(h.id)} onFocus={() => setFocusId(h.id)} onOpen={() => setOpen(h)} />
              ))}
            </div>
          )}

          <div className="mt-8">
            <Priorities date={selected} />
          </div>
        </motion.section>
      </AnimatePresence>

      <Link href="/checkin" className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 text-[15px] font-bold transition hover:bg-sunken">
        <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-sunken text-ink-soft"><Moon size={17} /></span>
        <span className="flex-1">Evening check-in</span>
        <ChevronRight size={16} className="text-ink-faint" />
      </Link>

      <HabitDetail habit={open} onClose={() => setOpen(null)} />
      <HabitForm open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
