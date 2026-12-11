"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, ChevronRight, Link2, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { CATEGORIES } from "@/lib/meta";
import { goalProgress } from "@/lib/stats";
import { prettyDate } from "@/lib/date";
import type { Goal } from "@/lib/types";
import { GoalForm } from "@/components/GoalForm";
import { GoalDetail } from "@/components/GoalDetail";
import { Star } from "@/components/illustrations";
import { Button, EmptyState, PageHeader, ProgressBar, cn } from "@/components/ui";

const TINTS = ["bg-lavender-soft", "bg-pink-soft", "bg-butter-soft", "bg-mint-soft"];

export default function GoalsPage() {
  const { data } = useStore();
  const [formOpen, setFormOpen] = useState(false);
  const [open, setOpen] = useState<Goal | null>(null);

  const active = data.goals.filter((g) => !g.completedAt).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const done = data.goals.filter((g) => g.completedAt);

  const card = (g: Goal, i: number) => {
    const items = data.milestones.filter((m) => m.goalId === g.id).sort((a, b) => a.position - b.position);
    const pct = goalProgress(g.id, data.milestones);
    const next = items.find((m) => !m.done && m.kind === "milestone") ?? items.find((m) => !m.done);
    const habits = data.habits.filter((h) => h.goalId === g.id).length;
    return (
      <motion.button
        key={g.id}
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(i * 0.04, 0.3) }}
        onClick={() => setOpen(g)}
        className={cn("group rounded-[24px] p-5 text-left shadow-soft transition hover:shadow-lift cursor-pointer", TINTS[i % TINTS.length])}
      >
        <div className="flex items-start gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl shadow-soft">{g.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-medium leading-snug">{g.title}</p>
            <p className="text-xs font-bold text-ink-soft">{CATEGORIES[g.category].label}</p>
          </div>
          <ChevronRight size={18} className="mt-1 text-ink-faint transition group-hover:translate-x-1" />
        </div>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={pct} color={g.completedAt ? "bg-[#8FCFB0]" : "bg-plum"} className="bg-white/80" />
          <span className="w-10 text-right text-sm font-extrabold">{Math.round(pct * 100)}%</span>
        </div>
        <div className="mt-3 space-y-1 text-sm">
          {g.completedAt ? (
            <p className="font-bold text-[#3d7a5c]">Completed {prettyDate(g.completedAt.slice(0, 10), { month: "short", day: "numeric" })} 🎉</p>
          ) : next ? (
            <p className="truncate text-ink-soft"><span className="font-bold text-ink">Next:</span> {next.title}</p>
          ) : (
            <p className="text-ink-soft">Add your first milestone ✨</p>
          )}
          <p className="flex flex-wrap gap-x-3 text-xs font-semibold text-ink-soft">
            <span>{items.filter((m) => m.done).length}/{items.length} steps</span>
            {habits > 0 && <span className="inline-flex items-center gap-1"><Link2 size={11} />{habits} habit{habits > 1 ? "s" : ""}</span>}
            {g.targetDate && <span className="inline-flex items-center gap-1"><CalendarDays size={11} />{prettyDate(g.targetDate, { month: "short", day: "numeric" })}</span>}
          </p>
        </div>
      </motion.button>
    );
  };

  return (
    <div>
      <PageHeader title="My Goals" subtitle="Big dreams, gentle steps." action={<Button icon={Plus} className="shrink-0" onClick={() => setFormOpen(true)}>New goal</Button>} />

      {data.goals.length === 0 ? (
        <EmptyState
          art={<div className="flex gap-1"><Star size={30} /><Star size={40} /><Star size={30} /></div>}
          title="What are you dreaming of?"
          message="Start freelancing, launch a business, learn a skill… Add a goal and we'll break it into tiny steps."
          action={<Button icon={Plus} onClick={() => setFormOpen(true)}>Add my first goal</Button>}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">{active.map(card)}</div>
          {active.length === 0 && <p className="rounded-[22px] bg-mint-soft p-5 text-center font-display text-lg">All goals complete! Time to dream up the next one? 🌈</p>}
          {done.length > 0 && (
            <>
              <h2 className="mb-3 mt-10 text-lg font-semibold">Completed journeys 🏆</h2>
              <div className="grid gap-4 opacity-90 sm:grid-cols-2">{done.map((g, i) => card(g, i + 3))}</div>
            </>
          )}
        </>
      )}

      <GoalForm open={formOpen} onClose={() => setFormOpen(false)} onSaved={(g) => setTimeout(() => setOpen(g), 250)} />
      <GoalDetail goal={open} onClose={() => setOpen(null)} />
    </div>
  );
}
