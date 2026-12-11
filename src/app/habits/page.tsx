"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Flame, Plus, SlidersHorizontal, Zap } from "lucide-react";
import { useStore } from "@/lib/store";
import { CATEGORIES, habitIcon } from "@/lib/meta";
import { lastNDays, WEEKDAY_LETTER, weekdayOf } from "@/lib/date";
import { frequencyLabel, isScheduled, streakOf } from "@/lib/stats";
import type { Habit } from "@/lib/types";
import { HabitDetail } from "@/components/HabitDetail";
import { HabitForm } from "@/components/HabitForm";
import { Seedling } from "@/components/illustrations";
import { Button, EmptyState, PageHeader, cn } from "@/components/ui";

type Filter = "active" | "paused";

export default function HabitsPage() {
  const { data, actions, today, toast } = useStore();
  const [quick, setQuick] = useState("");
  const [quickError, setQuickError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [preset, setPreset] = useState<{ name: string } | undefined>();
  const [open, setOpen] = useState<Habit | null>(null);
  const [filter, setFilter] = useState<Filter>("active");

  const list = useMemo(
    () =>
      data.habits
        .filter((h) => (filter === "paused" ? h.paused : !h.paused))
        .sort((a, b) => a.position - b.position),
    [data.habits, filter],
  );
  const week = lastNDays(7, today);

  const quickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const name = quick.trim();
    if (!name) return setQuickError("Type a habit name first.");
    if (name.length > 80) return setQuickError("Keep it under 80 characters.");
    actions.saveHabit({
      name, category: "personal", customCategory: null, description: null, icon: "sparkles",
      frequency: { type: "daily" }, startDate: today, reminderOn: false, reminderTime: null,
      minVersion: null, fullVersion: null, goalId: null, paused: false,
    });
    setQuick("");
    setQuickError(null);
    toast(`“${name}” planted! Tap it to add details.`, "🌱");
  };

  return (
    <div>
      <PageHeader
        title="My Habits"
        subtitle="Tiny actions, repeated with love."
        action={<div className="hidden shrink-0 sm:block"><Button icon={Plus} onClick={() => { setPreset(undefined); setFormOpen(true); }}>New habit</Button></div>}
      />

      {/* quick add */}
      <form onSubmit={quickAdd} className="mb-2">
        <div className="flex items-center gap-2 rounded-[22px] bg-white p-2 pl-4 shadow-soft focus-within:ring-2 focus-within:ring-lavender">
          <Zap size={18} className="shrink-0 text-[#e0a526]" />
          <input
            value={quick}
            onChange={(e) => { setQuick(e.target.value); setQuickError(null); }}
            placeholder="Quick add a daily habit…"
            aria-label="Quick add a habit"
            maxLength={90}
            className="h-10 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-faint"
          />
          <button type="button" aria-label="More options" title="More options" onClick={() => { setPreset(quick.trim() ? { name: quick.trim() } : undefined); setFormOpen(true); }} className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-lavender-soft cursor-pointer">
            <SlidersHorizontal size={18} />
          </button>
          <Button type="submit" size="sm" className="h-10">Add</Button>
        </div>
        {quickError && <p role="alert" className="mt-1.5 pl-4 text-xs font-semibold text-[#c25584]">{quickError}</p>}
      </form>
      <div className="mb-6" />

      {data.habits.some((h) => h.paused) && (
        <div className="mb-5 inline-grid grid-cols-2 rounded-full bg-lavender-soft p-1">
          {(["active", "paused"] as Filter[]).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full px-4 py-1.5 text-sm font-bold capitalize transition cursor-pointer", filter === f ? "bg-white shadow-soft" : "text-ink-soft")}>
              {f}
            </button>
          ))}
        </div>
      )}

      {data.habits.length === 0 ? (
        <EmptyState art={<Seedling size={120} />} title="Your habit garden is empty" message="Start with something tiny — so small it's almost silly. That's the secret!" action={<Button icon={Plus} onClick={() => setFormOpen(true)}>Plant a habit</Button>} />
      ) : list.length === 0 ? (
        <EmptyState title={filter === "paused" ? "Nothing paused" : "Everything is paused"} message={filter === "paused" ? "All your habits are active. Nice!" : "Resume a habit whenever you're ready."} />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {list.map((h, i) => {
            const c = CATEGORIES[h.category];
            const Icon = habitIcon(h.icon);
            const s = streakOf(h, data.completions, today);
            return (
              <motion.button
                key={h.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                onClick={() => setOpen(h)}
                className={cn("rounded-[22px] bg-white p-4 text-left shadow-soft transition hover:shadow-lift cursor-pointer", h.paused && "opacity-70")}
              >
                <div className="flex items-center gap-3">
                  <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", c.chip)}><Icon size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{h.name}</p>
                    <p className="text-xs font-semibold text-ink-soft">{h.category === "custom" && h.customCategory ? h.customCategory : c.label} · {frequencyLabel(h)}</p>
                  </div>
                  {h.paused ? (
                    <span className="rounded-full bg-butter px-2.5 py-1 text-[11px] font-extrabold">Paused</span>
                  ) : s.value > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-butter-soft px-2.5 py-1 text-xs font-extrabold text-[#9a7413]"><Flame size={13} />{s.value}</span>
                  ) : null}
                </div>
                <div className="mt-4">
                  <div className="flex justify-between gap-1.5" aria-label="Last 7 days">
                    {week.map((d) => {
                      const comp = data.completions.find((x) => x.habitId === h.id && x.date === d);
                      const due = isScheduled(h, d);
                      return (
                        <div key={d} className="flex flex-col items-center gap-1">
                          <span
                            className={cn("h-6 w-6 rounded-lg transition", !comp && (due ? "bg-[#F3EFE8]" : "bg-transparent border border-dashed border-line"))}
                            style={comp ? { background: comp.level === "min" ? `color-mix(in srgb, ${c.dot} 50%, white)` : c.dot } : undefined}
                          />
                          <span className={cn("text-[10px] font-bold", d === today ? "text-ink" : "text-ink-faint")}>{WEEKDAY_LETTER[weekdayOf(d)]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}


      {/* mobile FAB */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => { setPreset(undefined); setFormOpen(true); }}
        aria-label="New habit"
        className="fixed bottom-24 right-5 z-20 grid h-14 w-14 place-items-center rounded-full bg-[#CFC5F3] text-ink shadow-lift sm:hidden cursor-pointer"
      >
        <Plus size={24} />
      </motion.button>

      <HabitForm open={formOpen} onClose={() => setFormOpen(false)} preset={preset} />
      <HabitDetail habit={open} onClose={() => setOpen(null)} />
    </div>
  );
}
