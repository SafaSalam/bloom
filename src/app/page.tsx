"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Lock, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { greeting, prettyDate } from "@/lib/date";
import { isScheduled } from "@/lib/stats";
import { useRevealed } from "@/lib/reveals";
import type { Habit } from "@/lib/types";
import { DayCard } from "@/components/DayCard";
import { WeekStrip } from "@/components/WeekStrip";
import { HabitDetail } from "@/components/HabitDetail";
import { HabitForm } from "@/components/HabitForm";
import { Priorities } from "@/components/Priorities";
import { Bloomie, Seedling } from "@/components/illustrations";
import { Button, EmptyState, ProgressBar } from "@/components/ui";

function message(done: number, total: number, isToday: boolean) {
  if (total === 0) return "Nothing planned. Enjoy the breather.";
  if (done === total) return isToday ? "All done. Look at you showing up! 🎉" : "Every one done that day 🌸";
  if (done === 0) return isToday ? "Scratch a card to see what's waiting." : "Missed some? That's okay. You can still fill them in.";
  return "A little progress is still progress.";
}

export default function HomePage() {
  const { data, today } = useStore();
  const [selected, setSelected] = useState(today);
  const [open, setOpen] = useState<Habit | null>(null);
  const [adding, setAdding] = useState(false);
  const { revealed, reveal } = useRevealed(selected);

  const isFuture = selected > today;
  const isToday = selected === today;

  const habits = useMemo(
    () =>
      data.habits
        .filter((h) => isScheduled(h, selected, data.completions))
        .sort((a, b) => (a.reminderTime ?? "99").localeCompare(b.reminderTime ?? "99") || a.position - b.position),
    [data.habits, data.completions, selected],
  );
  const doneCount = habits.filter((h) => data.completions.some((c) => c.habitId === h.id && c.date === selected)).length;

  const dayProgress = (d: string) => {
    if (d > today) return null;
    const hs = data.habits.filter((h) => isScheduled(h, d, data.completions));
    if (!hs.length) return null;
    return hs.filter((h) => data.completions.some((c) => c.habitId === h.id && c.date === d)).length / hs.length;
  };

  const name = data.profile?.name || "friend";

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex items-center gap-3">
        <div className="flex-1">
          <h1 className="text-[26px] font-semibold leading-tight sm:text-3xl">{greeting()}, {name}</h1>
          <p className="text-sm text-ink-soft">{prettyDate(today)}</p>
        </div>
        <Bloomie size={56} mood={doneCount > 0 && doneCount === habits.length && isToday ? "proud" : "happy"} />
      </header>

      <WeekStrip selected={selected} today={today} onSelect={setSelected} progress={dayProgress} />

      <AnimatePresence mode="wait">
        <motion.section
          key={selected}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mt-6"
        >
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">{isToday ? "Today" : prettyDate(selected, { weekday: "long", month: "short", day: "numeric" })}</h2>
              <p className="text-sm text-ink-soft">{isFuture ? "Not yet! These open on the day." : message(doneCount, habits.length, isToday)}</p>
            </div>
            {!isFuture && habits.length > 0 && <span className="font-display text-lg text-ink-soft">{doneCount}/{habits.length}</span>}
          </div>
          {!isFuture && habits.length > 0 && <ProgressBar value={doneCount / habits.length} className="mb-5" color={doneCount === habits.length ? "bg-[#8FCFB0]" : "bg-plum"} />}

          {data.habits.length === 0 ? (
            <EmptyState art={<Seedling size={100} />} title="No habits yet" message="Plant one tiny habit and it'll show up here as a card to scratch each day." action={<Button icon={Plus} onClick={() => setAdding(true)}>Add a habit</Button>} />
          ) : habits.length === 0 ? (
            <p className="rounded-[22px] border-2 border-dashed border-line py-10 text-center text-ink-soft">A free day. Rest is part of growing too 🌙</p>
          ) : isFuture ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {habits.map((h) => (
                <div key={h.id} className="flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed border-line text-ink-faint">
                  <Lock size={18} />
                  <span className="text-xs font-bold">Opens {prettyDate(selected, { weekday: "short" })}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {habits.map((h) => (
                <DayCard key={h.id} habit={h} date={selected} revealed={revealed.includes(h.id)} onReveal={() => reveal(h.id)} onOpen={() => setOpen(h)} />
              ))}
            </div>
          )}

          <div className="mt-8">
            <Priorities date={selected} />
          </div>
        </motion.section>
      </AnimatePresence>

      <Link href="/checkin" className="mt-3 flex items-center justify-between rounded-[22px] px-5 py-4 text-sm font-bold text-ink-soft transition hover:bg-white hover:text-ink">
        <span>🌙 Evening check-in</span>
        <ChevronRight size={16} />
      </Link>

      <HabitDetail habit={open} onClose={() => setOpen(null)} />
      <HabitForm open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
