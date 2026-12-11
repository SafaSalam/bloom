"use client";

import { useEffect, useState } from "react";
import { Plus, Wand2, X } from "lucide-react";
import type { Goal, HabitCategory } from "@/lib/types";
import { CATEGORIES, CATEGORY_KEYS, GOAL_EMOJIS } from "@/lib/meta";
import { milestonesFor } from "@/lib/sample";
import { useStore } from "@/lib/store";
import { todayKey } from "@/lib/date";
import { Button, Chip, Field, Input, Sheet, Textarea, Toggle, cn } from "./ui";

export function GoalForm({ open, onClose, goal, onSaved }: { open: boolean; onClose: () => void; goal?: Goal | null; onSaved?: (g: Goal) => void }) {
  const { actions, toast } = useStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<HabitCategory>("personal");
  const [emoji, setEmoji] = useState("🌱");
  const [targetDate, setTargetDate] = useState("");
  const [reminderOn, setReminderOn] = useState(false);
  const [reminderTime, setReminderTime] = useState("18:00");
  const [milestones, setMilestones] = useState<string[]>([""]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(goal?.title ?? "");
    setDescription(goal?.description ?? "");
    setCategory(goal?.category ?? "personal");
    setEmoji(goal?.emoji ?? "🌱");
    setTargetDate(goal?.targetDate ?? "");
    setReminderOn(goal?.reminderOn ?? false);
    setReminderTime(goal?.reminderTime ?? "18:00");
    setMilestones(goal ? [] : [""]);
    setErrors({});
  }, [open, goal]);

  const save = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "What's the goal? Give it a name.";
    if (title.trim().length > 120) e.title = "Keep it under 120 characters.";
    if (targetDate && !goal && targetDate < todayKey()) e.targetDate = "Pick a date in the future (or leave it empty).";
    setErrors(e);
    if (Object.keys(e).length) return;
    const saved = actions.saveGoal(
      {
        id: goal?.id, title: title.trim(), description: description.trim() || null, category, emoji,
        targetDate: targetDate || null, reminderOn, reminderTime: reminderOn ? reminderTime : goal?.reminderTime ?? null,
        completedAt: goal?.completedAt ?? null,
      },
      milestones,
    );
    toast(goal ? "Goal updated" : "A new journey begins!", goal ? "✏️" : "🚀");
    onSaved?.(saved);
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={goal ? "Edit goal" : "New goal"}
      wide
      footer={
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onClose} className="flex-1 sm:flex-none">Cancel</Button>
          <Button onClick={save} className="flex-[2] sm:ml-auto sm:flex-none">{goal ? "Save changes" : "Start this journey"}</Button>
        </div>
      }
    >
      <div className="space-y-6 pt-2">
        <div className="flex gap-3">
          <Field label="Icon">
            <div className="grid grid-cols-6 gap-1 sm:grid-cols-12">
              {GOAL_EMOJIS.map((em) => (
                <button key={em} type="button" aria-pressed={emoji === em} onClick={() => setEmoji(em)} className={cn("grid h-10 w-10 place-items-center rounded-xl text-xl transition cursor-pointer", emoji === em ? "bg-lavender ring-2 ring-plum" : "bg-white hover:bg-lavender-soft")}>
                  {em}
                </button>
              ))}
            </div>
          </Field>
        </div>
        <Field label="Goal" htmlFor="gf-title" error={errors.title}>
          <Input id="gf-title" autoFocus={!goal} placeholder="e.g. Start freelancing" value={title} maxLength={120} invalid={Boolean(errors.title)} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Why it matters" htmlFor="gf-desc" optional>
          <Textarea id="gf-desc" placeholder="Picture yourself having achieved it. How does it feel?" value={description} maxLength={400} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <Field label="Category">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_KEYS.filter((k) => k !== "custom").map((k) => (
              <Chip key={k} active={category === k} color={CATEGORIES[k].chip} onClick={() => setCategory(k)}>{CATEGORIES[k].label}</Chip>
            ))}
          </div>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Target date" htmlFor="gf-date" error={errors.targetDate} optional>
            <Input id="gf-date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          </Field>
          <Field label="Daily nudge" htmlFor="gf-rem" optional>
            <div className="flex items-center gap-3">
              <Input id="gf-rem" type="time" disabled={!reminderOn} value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} className={cn(!reminderOn && "opacity-50")} />
              <Toggle checked={reminderOn} onChange={setReminderOn} label="Goal reminder" />
            </div>
          </Field>
        </div>

        {!goal && (
          <Field label="Milestones" hint="Big steps on the way. You can add small tasks later.">
            <div className="space-y-2">
              {milestones.map((m, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-lavender text-xs font-extrabold">{i + 1}</span>
                  <Input value={m} placeholder={i === 0 ? "e.g. Set up Fiverr profile" : "Next milestone"} maxLength={140} onChange={(e) => setMilestones(milestones.map((x, j) => (j === i ? e.target.value : x)))} />
                  <button type="button" aria-label="Remove milestone" onClick={() => setMilestones(milestones.filter((_, j) => j !== i))} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-pink-soft cursor-pointer"><X size={16} /></button>
                </div>
              ))}
              <div className="flex flex-wrap gap-2 pt-1">
                <Button type="button" size="sm" variant="white" icon={Plus} onClick={() => setMilestones([...milestones, ""])}>Add milestone</Button>
                <Button type="button" size="sm" variant="soft" icon={Wand2} disabled={!title.trim()} onClick={() => setMilestones(milestonesFor(title))}>Suggest steps</Button>
              </div>
            </div>
          </Field>
        )}
      </div>
    </Sheet>
  );
}
