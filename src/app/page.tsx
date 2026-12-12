"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { Compass, Flame, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { greeting, prettyDate } from "@/lib/date";
import { showUpStreak } from "@/lib/stats";
import { activeEnrollments } from "@/lib/programs";
import { useRevealed } from "@/lib/reveals";
import { ProgramCard } from "@/components/ProgramCard";
import { Pip, PipSays } from "@/components/Pip";

export default function TodayPage() {
  const { data, today } = useStore();
  const { revealed, reveal } = useRevealed(today);
  const states = useMemo(() => activeEnrollments(data, today), [data, today]);
  const running = states.filter((s) => !s.finished);
  const left = running.filter((s) => !s.doneToday).length;
  const streak = showUpStreak(data, today);
  const name = data.profile?.name || "friend";
  const allDone = running.length > 0 && left === 0;

  const line =
    states.length === 0
      ? `Hi ${name}! Pick a program and I'll hide one little task for you each day.`
      : allDone
        ? "All your cards are done today. I'm so proud of you!"
        : `${greeting()}, ${name}! ${left === 1 ? "One card is" : `${left} cards are`} waiting for you.`;

  return (
    <div className="mx-auto max-w-xl">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[13px] font-bold text-ink-soft">{prettyDate(today, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="text-[34px] leading-10">Today</h1>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-[#C8693F] shadow-soft" title="Days in a row you showed up">
          <Flame size={16} strokeWidth={2.4} fill="#F8D3BC" /> {streak}
        </span>
      </header>

      <section className="relative mb-6 flex items-end gap-2 overflow-hidden rounded-3xl bg-lilac-100 px-4 pt-5">
        <Snow />
        <Pip size={92} mood={allDone ? "cheer" : states.length === 0 ? "wave" : "happy"} className="relative -mb-1 shrink-0" />
        <motion.div key={line} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="relative mb-6 flex-1">
          <PipSays>{line}</PipSays>
        </motion.div>
      </section>

      {states.length === 0 ? (
        <Link href="/explore/" className="flex items-center justify-center gap-2 rounded-full bg-lilac-500 py-3.5 font-bold text-white">
          <Compass size={18} /> Explore programs
        </Link>
      ) : (
        <div className="space-y-4">
          {states.map((s) => (
            <ProgramCard key={s.enrollment.id} s={s} revealed={revealed.includes(s.enrollment.id)} onReveal={() => reveal(s.enrollment.id)} />
          ))}
          <Link href="/explore/" className="flex items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-line py-4 text-sm font-bold text-ink-soft transition hover:border-lilac-200 hover:text-lilac-700">
            <Plus size={16} /> Add another program
          </Link>
        </div>
      )}
    </div>
  );
}

/** Soft snowflake dots behind Pip. */
function Snow() {
  const dots = [[12, 18, 3], [28, 70, 2], [46, 30, 2.5], [62, 12, 2], [78, 44, 3], [90, 20, 2], [70, 75, 2], [95, 60, 2.5], [38, 55, 1.6]];
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {dots.map(([x, y, r], i) => (
        <circle key={i} cx={`${x}%`} cy={`${y}%`} r={r} fill="#fff" opacity={0.8} />
      ))}
      <ellipse cx="18%" cy="100%" rx="30%" ry="14%" fill="#fff" opacity={0.6} />
    </svg>
  );
}
