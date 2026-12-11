"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Link2, Pencil, Plus, Trash2, X, PartyPopper } from "lucide-react";
import type { Goal, Milestone } from "@/lib/types";
import { CATEGORIES, habitIcon } from "@/lib/meta";
import { diffDays, prettyDate, todayKey } from "@/lib/date";
import { goalProgress } from "@/lib/stats";
import { useStore } from "@/lib/store";
import { celebrateTap } from "@/lib/haptics";
import { Burst, Button, CheckCircle, ConfirmSheet, ProgressRing, Sheet, cn, usePulse } from "./ui";
import { GoalForm } from "./GoalForm";

function ItemRow({ m, onToggle, onDelete }: { m: Milestone; onToggle: () => void; onDelete: () => void }) {
  const [burst, fire] = usePulse();
  return (
    <motion.li layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="group flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 shadow-soft">
      <span className="relative">
        <Burst show={burst} count={10} />
        <CheckCircle size={28} checked={m.done} color={m.kind === "task" ? "#F2CF6B" : "#A99BD8"} label={m.done ? `Undo “${m.title}”` : `Complete “${m.title}”`} onClick={() => { if (!m.done) { fire(); void celebrateTap(); } onToggle(); }} />
      </span>
      <span className={cn("flex-1 font-semibold transition", m.done && "text-ink-faint line-through decoration-2")}>{m.title}</span>
      <button aria-label={`Delete “${m.title}”`} onClick={onDelete} className="grid h-8 w-8 place-items-center rounded-full text-ink-faint opacity-60 transition hover:bg-pink-soft group-hover:opacity-100 cursor-pointer"><X size={15} /></button>
    </motion.li>
  );
}

function AddRow({ placeholder, onAdd }: { placeholder: string; onAdd: (t: string) => void }) {
  const [t, setT] = useState("");
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (t.trim()) { onAdd(t.trim()); setT(""); } }}
      className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-line px-3 py-1.5 focus-within:border-plum"
    >
      <Plus size={16} className="text-ink-faint" />
      <input value={t} maxLength={140} onChange={(e) => setT(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-9 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-faint" />
      {t.trim() && <button type="submit" className="rounded-full bg-lavender px-3 py-1 text-xs font-bold text-ink cursor-pointer">Add</button>}
    </form>
  );
}

export function GoalDetail({ goal, onClose }: { goal: Goal | null; onClose: () => void }) {
  const { data, actions, toast } = useStore();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const live = goal ? data.goals.find((g) => g.id === goal.id) ?? goal : null;
  if (!live) return null;

  const items = data.milestones.filter((m) => m.goalId === live.id).sort((a, b) => a.position - b.position);
  const ms = items.filter((m) => m.kind === "milestone");
  const tasks = items.filter((m) => m.kind === "task");
  const pct = goalProgress(live.id, data.milestones);
  const linked = data.habits.filter((h) => h.goalId === live.id);
  const unlinked = data.habits.filter((h) => h.goalId !== live.id && !h.paused);
  const daysLeft = live.targetDate ? diffDays(live.targetDate, todayKey()) : null;

  const toggle = (id: string) => {
    const before = items.filter((m) => m.done).length;
    const nowDone = actions.toggleMilestone(id);
    if (nowDone && before + 1 === items.length) toast("Goal complete! You did it! 🎉", "🏆");
    else if (nowDone) toast("One step closer!", "✨");
  };

  return (
    <>
      <Sheet open={Boolean(goal) && !editing} onClose={onClose} title={`${live.emoji} ${live.title}`} wide>
        <div className="space-y-6 pb-2">
          <div className="flex items-center gap-5 rounded-[22px] bg-white p-5 shadow-soft">
            <ProgressRing value={pct} size={92} stroke={11} color={live.completedAt ? "#8FCFB0" : CATEGORIES[live.category].dot}>
              <span className="font-display text-xl font-semibold">{Math.round(pct * 100)}%</span>
            </ProgressRing>
            <div className="min-w-0 flex-1 space-y-1 text-sm">
              <p className="font-bold">{CATEGORIES[live.category].label}</p>
              {live.description && <p className="text-ink-soft">{live.description}</p>}
              {live.targetDate && (
                <p className="flex items-center gap-1.5 text-ink-soft">
                  <CalendarDays size={14} /> {prettyDate(live.targetDate, { month: "short", day: "numeric", year: "numeric" })}
                  {daysLeft !== null && !live.completedAt && <span className="font-bold">· {daysLeft >= 0 ? `${daysLeft} days to go` : "no rush, keep going"}</span>}
                </p>
              )}
            </div>
          </div>

          <AnimatePresence>
            {live.completedAt && (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-3 rounded-[22px] bg-mint p-4">
                <PartyPopper size={22} />
                <p className="font-display text-lg">You completed this goal. Look how far you&apos;ve come!</p>
              </motion.div>
            )}
          </AnimatePresence>

          <section>
            <h3 className="mb-2 font-semibold">Milestones</h3>
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {ms.map((m) => <ItemRow key={m.id} m={m} onToggle={() => toggle(m.id)} onDelete={() => actions.deleteMilestone(m.id)} />)}
              </AnimatePresence>
            </ul>
            <div className="mt-2"><AddRow placeholder="Add a milestone" onAdd={(t) => actions.addMilestone(live.id, t, "milestone")} /></div>
          </section>

          <section>
            <h3 className="mb-2 font-semibold">Small next steps</h3>
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {tasks.map((m) => <ItemRow key={m.id} m={m} onToggle={() => toggle(m.id)} onDelete={() => actions.deleteMilestone(m.id)} />)}
              </AnimatePresence>
            </ul>
            <div className="mt-2"><AddRow placeholder="Add a tiny task (e.g. Write my bio)" onAdd={(t) => actions.addMilestone(live.id, t, "task")} /></div>
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-2 font-semibold"><Link2 size={16} /> Habits that help</h3>
            {linked.length === 0 && <p className="mb-2 text-sm text-ink-soft">Connect a habit — daily actions are how big goals happen.</p>}
            <div className="flex flex-wrap gap-2">
              {linked.map((h) => {
                const I = habitIcon(h.icon);
                return (
                  <span key={h.id} className={cn("inline-flex items-center gap-2 rounded-full py-1.5 pl-3 pr-1.5 text-sm font-bold", CATEGORIES[h.category].chip)}>
                    <I size={14} /> {h.name}
                    <button aria-label={`Unlink ${h.name}`} onClick={() => actions.saveHabit({ ...h, goalId: null })} className="grid h-6 w-6 place-items-center rounded-full hover:bg-white/60 cursor-pointer"><X size={13} /></button>
                  </span>
                );
              })}
            </div>
            {unlinked.length > 0 && (
              <select
                aria-label="Link a habit"
                value=""
                onChange={(e) => { const h = data.habits.find((x) => x.id === e.target.value); if (h) { actions.saveHabit({ ...h, goalId: live.id }); toast(`Linked “${h.name}”`, "🔗"); } }}
                className="mt-2 w-full rounded-2xl border-2 border-dashed border-line bg-transparent px-4 py-2.5 text-sm font-semibold text-ink-soft outline-none focus:border-plum"
              >
                <option value="">+ Link a habit…</option>
                {unlinked.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            )}
          </section>

          <div className="flex gap-2 pt-1">
            <Button variant="soft" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>
            <Button variant="danger" icon={Trash2} className="ml-auto" onClick={() => setConfirm(true)}>Delete</Button>
          </div>
        </div>
      </Sheet>
      <GoalForm open={editing} onClose={() => setEditing(false)} goal={live} />
      <ConfirmSheet
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => { actions.deleteGoal(live.id); onClose(); toast("Goal removed. Linked habits are kept.", "🌷"); }}
        title="Delete this goal?"
        message={`“${live.title}” and its milestones will be removed. Your habits stay — they'll just be unlinked.`}
      />
    </>
  );
}
