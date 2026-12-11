"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck, CheckCircle2, Flame, Percent, Flower2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { completionIndex, goalProgress, isScheduled, overallWeeklyRate, showUpDays, showUpStreak, streakOf, weeklyRate } from "@/lib/stats";
import { CATEGORIES, habitIcon } from "@/lib/meta";
import { lastNDays, prettyDate, WEEKDAY_SHORT, weekdayOf } from "@/lib/date";
import { gardenLevel } from "@/lib/garden";
import { MonthCalendar, type DayMark } from "@/components/MonthCalendar";
import { Bloomie } from "@/components/illustrations";
import { EmptyState, PageHeader, ProgressBar, cn } from "@/components/ui";

export default function ProgressPage() {
  const { data, today } = useStore();
  const [hover, setHover] = useState<string | null>(null);

  const days = useMemo(() => showUpDays(data), [data]);
  const streak = showUpStreak(data, today);
  const weekly = overallWeeklyRate(data, today);
  const idx = useMemo(() => completionIndex(data.completions), [data.completions]);

  const week = lastNDays(7, today).map((d) => {
    const due = data.habits.filter((h) => isScheduled(h, d, data.completions));
    const done = due.filter((h) => idx.has(`${h.id}|${d}`)).length;
    return { d, due: due.length, done, rate: due.length ? done / due.length : 0 };
  });

  const monthMarks = useMemo(() => {
    const m = new Map<string, DayMark>();
    const counts = new Map<string, number>();
    data.completions.forEach((c) => counts.set(c.date, (counts.get(c.date) ?? 0) + 1));
    const max = Math.max(1, ...counts.values());
    days.forEach((d) => {
      const n = counts.get(d) ?? 0;
      m.set(d, { level: Math.max(0.25, n / max), label: `${n} habit${n === 1 ? "" : "s"} completed` });
    });
    return m;
  }, [data.completions, days]);

  const bestHabits = data.habits
    .filter((h) => !h.paused)
    .map((h) => ({ h, s: streakOf(h, data.completions, today), r: weeklyRate(h, data.completions, today) }))
    .sort((a, b) => (b.r ?? -1) - (a.r ?? -1));

  const tiles = [
    { icon: CheckCircle2, label: "Habits completed", value: data.completions.length, bg: "bg-lavender" },
    { icon: Flame, label: "Day streak", value: streak, bg: "bg-butter" },
    { icon: Percent, label: "This week", value: `${Math.round(weekly * 100)}%`, bg: "bg-mint" },
    { icon: CalendarCheck, label: "Days you showed up", value: days.size, bg: "bg-pink" },
  ];

  if (data.habits.length === 0 && data.completions.length === 0) {
    return (
      <div>
        <PageHeader title="Progress" subtitle="Your story, in gentle numbers." />
        <EmptyState art={<Bloomie size={90} />} title="Your story starts today" message="Complete a habit and your progress will start blooming here." action={<Link href="/habits" className="font-bold text-plum-deep underline">Add a habit</Link>} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Look how far you've come!" subtitle={days.size > 0 ? `You've shown up on ${days.size} day${days.size === 1 ? "" : "s"}. That's something to be proud of.` : "Every journey starts with a single step."} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t, i) => (
          <motion.div key={t.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-[22px] bg-white p-4 shadow-soft">
            <span className={cn("grid h-10 w-10 place-items-center rounded-2xl", t.bg)}><t.icon size={19} /></span>
            <p className="mt-3 font-display text-3xl font-semibold leading-none">{t.value}</p>
            <p className="mt-1 text-sm font-semibold text-ink-soft">{t.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-7 grid gap-7 lg:grid-cols-2">
        {/* Last 7 days */}
        <section className="rounded-[22px] bg-white p-5 shadow-soft">
          <h2 className="text-lg font-semibold">Last 7 days</h2>
          <p className="text-sm text-ink-soft">Share of scheduled habits completed each day</p>
          <div className="relative mt-5 flex h-44 items-end gap-2.5 border-b border-line pb-px" role="img" aria-label="Daily completion rate for the last 7 days">
            {[0.5, 1].map((g) => (
              <span key={g} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-line" style={{ bottom: `${g * 100}%` }}>
                <span className="absolute -top-2.5 right-0 bg-white pl-1 text-[10px] font-bold text-ink-faint">{g * 100}%</span>
              </span>
            ))}
            {week.map((w) => (
              <div
                key={w.d}
                className="relative flex h-full flex-1 items-end justify-center"
                onMouseEnter={() => setHover(w.d)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setHover(hover === w.d ? null : w.d)}
              >
                {hover === w.d && (
                  <div className="absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-xl bg-ink px-2.5 py-1.5 text-xs font-bold text-cream shadow-lift">
                    {prettyDate(w.d, { weekday: "short", month: "short", day: "numeric" })}: {w.done}/{w.due}
                  </div>
                )}
                <motion.div
                  className="w-full max-w-9 rounded-t-[4px]"
                  style={{ background: w.d === today ? "#7F6FC0" : "#A99BD8" }}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(w.rate * 100, w.due ? 2 : 0)}%` }}
                  transition={{ type: "spring", stiffness: 80, damping: 16 }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2.5">
            {week.map((w) => (
              <span key={w.d} className={cn("flex-1 text-center text-xs font-bold", w.d === today ? "text-ink" : "text-ink-faint")}>
                {w.d === today ? "Today" : WEEKDAY_SHORT[weekdayOf(w.d)]}
              </span>
            ))}
          </div>
        </section>

        {/* Month */}
        <section className="rounded-[22px] bg-white p-5 shadow-soft">
          <h2 className="mb-1 text-lg font-semibold">Monthly activity</h2>
          <p className="mb-4 text-sm text-ink-soft">Darker days = more habits done</p>
          <MonthCalendar marks={monthMarks} color="#A99BD8" />
        </section>

        {/* Habits */}
        <section className="rounded-[22px] bg-white p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold">Habit streaks</h2>
          <ul className="space-y-3.5">
            {bestHabits.map(({ h, s, r }) => {
              const I = habitIcon(h.icon);
              return (
                <li key={h.id} className="flex items-center gap-3">
                  <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", CATEGORIES[h.category].chip)}><I size={16} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-bold">{h.name}</p>
                      <p className="shrink-0 text-xs font-bold text-ink-soft">{r === null ? "—" : `${Math.round(r * 100)}%`}</p>
                    </div>
                    <ProgressBar value={r ?? 0} className="mt-1.5" />
                  </div>
                  <span className="flex w-12 shrink-0 items-center justify-end gap-0.5 text-sm font-extrabold text-[#9a7413]"><Flame size={14} />{s.value}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Goals + garden */}
        <section className="space-y-7">
          <div className="rounded-[22px] bg-white p-5 shadow-soft">
            <h2 className="mb-4 text-lg font-semibold">Goal progress</h2>
            {data.goals.length === 0 ? (
              <p className="text-sm text-ink-soft">No goals yet. <Link href="/goals" className="font-bold text-plum-deep underline">Add one</Link> when you&apos;re ready.</p>
            ) : (
              <ul className="space-y-3.5">
                {data.goals.map((g) => {
                  const p = goalProgress(g.id, data.milestones);
                  return (
                    <li key={g.id}>
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <p className="truncate font-bold">{g.emoji} {g.title}</p>
                        <p className="font-bold text-ink-soft">{Math.round(p * 100)}%</p>
                      </div>
                      <ProgressBar value={p} color={g.completedAt ? "bg-[#8FCFB0]" : "bg-plum"} className="mt-1.5" />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          {data.profile?.gardenEnabled && data.garden && (
            <Link href="/garden" className="flex items-center gap-4 rounded-[22px] bg-mint p-5 transition hover:shadow-lift">
              <Flower2 size={28} className="text-[#3d7a5c]" />
              <div className="flex-1">
                <p className="font-display text-lg">{gardenLevel(data.garden).name}</p>
                <p className="text-sm text-ink/70">{data.garden.flowers} flowers · {data.garden.plants} plants · {data.garden.decorations.length} treasures</p>
              </div>
              <ArrowRight size={18} />
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
