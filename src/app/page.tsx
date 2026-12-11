"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, NotebookPen, Plus, Flower2, Moon as MoonIcon } from "lucide-react";
import { useStore } from "@/lib/store";
import { greeting, prettyDate } from "@/lib/date";
import { isScheduled, showUpStreak } from "@/lib/stats";
import { QUOTES, hashString, MOODS } from "@/lib/meta";
import { HabitCard } from "@/components/HabitCard";
import { HabitDetail } from "@/components/HabitDetail";
import { HabitForm } from "@/components/HabitForm";
import { Priorities } from "@/components/Priorities";
import { GardenScene } from "@/components/GardenScene";
import { Bloomie, Seedling, Sparkle, Star } from "@/components/illustrations";
import { Button, EmptyState, ProgressRing, SectionTitle } from "@/components/ui";
import type { Habit } from "@/lib/types";

function progressMessage(done: number, total: number) {
  if (total === 0) return "Let's make today count.";
  if (done === 0) return "One small step at a time. Pick the easiest one first!";
  if (done === total) return "Everything done! Look at you showing up! 🎉";
  if (done / total >= 0.5) return "More than halfway — you've got this!";
  return "A little progress is still progress.";
}

export default function HomePage() {
  const { data, today } = useStore();
  const [open, setOpen] = useState<Habit | null>(null);
  const [adding, setAdding] = useState(false);
  const name = data.profile?.name || "friend";
  const hour = new Date().getHours();

  const todays = useMemo(
    () =>
      data.habits
        .filter((h) => isScheduled(h, today, data.completions))
        .sort((a, b) => (a.reminderTime ?? "99").localeCompare(b.reminderTime ?? "99") || a.position - b.position),
    [data.habits, data.completions, today],
  );
  const doneCount = todays.filter((h) => data.completions.some((c) => c.habitId === h.id && c.date === today)).length;
  const pending = todays.filter((h) => !data.completions.some((c) => c.habitId === h.id && c.date === today));
  const completed = todays.filter((h) => data.completions.some((c) => c.habitId === h.id && c.date === today));
  const pct = todays.length ? doneCount / todays.length : 0;
  const quote = QUOTES[hashString(today) % QUOTES.length];
  const streak = showUpStreak(data, today);
  const reflection = data.reflections.find((r) => r.date === today);
  const mood = reflection ? MOODS.find((m) => m.value === reflection.mood) : null;

  return (
    <div className="space-y-7">
      {/* Greeting */}
      <section className="relative overflow-hidden rounded-[28px] bg-lavender px-6 py-6 sm:px-8 sm:py-7">
        <Sparkle size={14} color="#fff" className="absolute left-[46%] top-5 opacity-80" />
        <Star size={18} className="absolute right-[34%] bottom-6 opacity-90" />
        <div className="relative flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink-soft">{prettyDate(today)}</p>
            <h1 className="mt-1 text-[28px] font-semibold leading-tight sm:text-[34px]">
              {greeting()}, {name}!
            </h1>
            <p className="mt-2 max-w-md text-[15px] text-ink/80">
              {streak > 1 ? `You've shown up ${streak} days in a row. ` : ""}
              &ldquo;{quote}&rdquo;
            </p>
          </div>
          <motion.div className="shrink-0" animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}>
            <Bloomie size={92} mood={pct === 1 && todays.length ? "proud" : hour >= 21 ? "sleepy" : "wave"} />
          </motion.div>
        </div>
      </section>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-7">
          {/* Daily progress */}
          <section className="flex items-center gap-5 rounded-[22px] bg-white p-5 shadow-soft">
            <ProgressRing value={pct} size={104} stroke={12} color={pct === 1 ? "#8FCFB0" : "#A99BD8"}>
              <div className="text-center leading-none">
                <motion.span key={doneCount} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="block font-display text-[26px] font-semibold">
                  {doneCount}<span className="text-base text-ink-faint">/{todays.length}</span>
                </motion.span>
                <span className="text-[11px] font-bold text-ink-soft">done</span>
              </div>
            </ProgressRing>
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-faint">Today&apos;s progress</p>
              <p className="mt-1 font-display text-xl font-medium leading-snug">{progressMessage(doneCount, todays.length)}</p>
              {todays.length > 0 && <p className="mt-1 text-sm text-ink-soft">{doneCount} out of {todays.length} habits completed</p>}
            </div>
          </section>

          {/* Today's habits */}
          <section>
            <SectionTitle action={<Button size="sm" variant="soft" icon={Plus} onClick={() => setAdding(true)}>Add</Button>}>Today&apos;s habits</SectionTitle>
            {todays.length === 0 ? (
              <EmptyState
                art={<Seedling size={110} />}
                title={data.habits.length ? "A free day!" : "No habits yet"}
                message={data.habits.length ? "Nothing scheduled for today. Rest is part of growing too." : "Plant your first tiny habit. Start so small it feels easy."}
                action={!data.habits.length && <Button icon={Plus} onClick={() => setAdding(true)}>Add a habit</Button>}
              />
            ) : (
              <div className="space-y-2.5">
                {pending.map((h) => <HabitCard key={h.id} habit={h} date={today} onOpen={() => setOpen(h)} />)}
                {completed.length > 0 && pending.length > 0 && (
                  <p className="pt-2 text-xs font-extrabold uppercase tracking-wider text-ink-faint">Done today ✿</p>
                )}
                {completed.map((h) => <HabitCard key={h.id} habit={h} date={today} onOpen={() => setOpen(h)} />)}
              </div>
            )}
          </section>
        </div>

        <aside className="min-w-0 space-y-7">
          <Priorities date={today} />

          {/* Daily check-in */}
          <Link href="/checkin" className="group block rounded-[22px] bg-pink p-5 transition hover:shadow-lift">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/70">
                {hour >= 18 ? <MoonIcon size={20} /> : <NotebookPen size={20} />}
              </span>
              <div className="flex-1">
                <p className="font-display text-lg font-medium">{reflection ? "Today's reflection" : "Daily check-in"}</p>
                <p className="text-sm text-ink/70">
                  {reflection ? `You felt ${mood?.label.toLowerCase()} ${mood?.emoji}. Tap to revisit.` : hour >= 17 ? "How was your day? Take two minutes to reflect." : "Come back this evening to reflect on your day."}
                </p>
              </div>
              <ArrowRight size={18} className="mt-1 transition group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Garden preview */}
          {data.profile?.gardenEnabled && data.garden && (
            <Link href="/garden" className="block rounded-[22px] bg-white p-3 shadow-soft transition hover:shadow-lift">
              <GardenScene garden={data.garden} compact />
              <div className="flex items-center justify-between px-2 pt-3 pb-1">
                <p className="flex items-center gap-2 text-sm font-bold"><Flower2 size={16} className="text-[#d97aa5]" /> {data.garden.flowers} flowers in your garden</p>
                <ArrowRight size={16} className="text-ink-faint" />
              </div>
            </Link>
          )}

          <div className="rounded-[22px] bg-mint p-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#3d7a5c]">Gentle reminder</p>
            <p className="mt-1 font-display text-lg leading-snug">
              {data.profile?.mainGoal ? `Every habit you tick is a step towards “${data.profile.mainGoal}”.` : "You don't have to do it all. Just do the next small thing."}
            </p>
          </div>
        </aside>
      </div>

      <HabitDetail habit={open} onClose={() => setOpen(null)} />
      <HabitForm open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
