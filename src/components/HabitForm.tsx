"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { Frequency, Habit, HabitCategory } from "@/lib/types";
import { CATEGORIES, CATEGORY_KEYS, HABIT_ICONS } from "@/lib/meta";
import { todayKey, WEEK_ORDER, WEEKDAY_SHORT } from "@/lib/date";
import { useStore } from "@/lib/store";
import { Button, Chip, Field, Input, Sheet, Textarea, Toggle, cn } from "./ui";

type Draft = {
  name: string;
  category: HabitCategory;
  customCategory: string;
  description: string;
  icon: string;
  freqType: Frequency["type"];
  days: number[];
  timesPerWeek: number;
  startDate: string;
  reminderOn: boolean;
  reminderTime: string;
  minVersion: string;
  fullVersion: string;
  goalId: string;
};

function toDraft(h?: Habit | null, preset?: Partial<Draft>): Draft {
  return {
    name: h?.name ?? "",
    category: h?.category ?? "personal",
    customCategory: h?.customCategory ?? "",
    description: h?.description ?? "",
    icon: h?.icon ?? "sparkles",
    freqType: h?.frequency.type ?? "daily",
    days: h?.frequency.type === "weekdays" ? h.frequency.days : [1, 2, 3, 4, 5],
    timesPerWeek: h?.frequency.type === "weekly" ? h.frequency.timesPerWeek : 3,
    startDate: h?.startDate ?? todayKey(),
    reminderOn: h?.reminderOn ?? false,
    reminderTime: h?.reminderTime ?? "09:00",
    minVersion: h?.minVersion ?? "",
    fullVersion: h?.fullVersion ?? "",
    goalId: h?.goalId ?? "",
    ...preset,
  };
}

export function HabitForm({ open, onClose, habit, preset }: { open: boolean; onClose: () => void; habit?: Habit | null; preset?: Partial<Draft> }) {
  const { actions, data, toast } = useStore();
  const [d, setD] = useState<Draft>(() => toDraft(habit, preset));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setD(toDraft(habit, preset));
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, habit?.id]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!d.name.trim()) e.name = "Give your habit a name.";
    else if (d.name.trim().length > 80) e.name = "Keep it under 80 characters.";
    if (d.category === "custom" && !d.customCategory.trim()) e.customCategory = "Name your category.";
    if (d.freqType === "weekdays" && d.days.length === 0) e.days = "Pick at least one day.";
    if (d.reminderOn && !/^\d{2}:\d{2}$/.test(d.reminderTime)) e.reminderTime = "Choose a reminder time.";
    if (!d.startDate) e.startDate = "Choose a start date.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = () => {
    if (!validate()) return;
    setBusy(true);
    const frequency: Frequency =
      d.freqType === "daily" ? { type: "daily" } : d.freqType === "weekdays" ? { type: "weekdays", days: [...d.days].sort() } : { type: "weekly", timesPerWeek: d.timesPerWeek };
    actions.saveHabit({
      id: habit?.id,
      name: d.name.trim(),
      category: d.category,
      customCategory: d.category === "custom" ? d.customCategory.trim() : null,
      description: d.description.trim() || null,
      icon: d.icon,
      frequency,
      startDate: d.startDate,
      reminderOn: d.reminderOn,
      reminderTime: d.reminderOn ? d.reminderTime : habit?.reminderTime ?? null,
      minVersion: d.minVersion.trim() || null,
      fullVersion: d.fullVersion.trim() || null,
      goalId: d.goalId || null,
      paused: habit?.paused ?? false,
    });
    setBusy(false);
    toast(habit ? "Habit updated" : "New habit planted!", habit ? "✏️" : "🌱");
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={habit ? "Edit habit" : "New habit"}
      wide
      footer={
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onClose} className="flex-1 sm:flex-none">Cancel</Button>
          <Button onClick={save} loading={busy} className="flex-[2] sm:ml-auto sm:flex-none">{habit ? "Save changes" : "Plant this habit"}</Button>
        </div>
      }
    >
      <div className="space-y-6 pt-2">
        <Field label="Habit name" htmlFor="hf-name" error={errors.name}>
          <Input id="hf-name" autoFocus={!habit} placeholder="e.g. Learn programming" value={d.name} maxLength={80} invalid={Boolean(errors.name)} onChange={(e) => set("name", e.target.value)} />
        </Field>

        <Field label="Category" error={errors.customCategory}>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_KEYS.map((k) => (
              <Chip key={k} active={d.category === k} color={CATEGORIES[k].chip} onClick={() => { set("category", k); if (d.icon === "sparkles" || d.icon === CATEGORIES[d.category].icon) set("icon", CATEGORIES[k].icon); }}>
                {CATEGORIES[k].label}
              </Chip>
            ))}
          </div>
          {d.category === "custom" && (
            <Input className="mt-2" placeholder="Category name" value={d.customCategory} maxLength={30} onChange={(e) => set("customCategory", e.target.value)} />
          )}
        </Field>

        <Field label="Icon">
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12">
            {Object.entries(HABIT_ICONS).map(([k, I]) => (
              <button
                key={k}
                type="button"
                aria-label={k}
                aria-pressed={d.icon === k}
                onClick={() => set("icon", k)}
                className={cn("grid aspect-square place-items-center rounded-xl transition cursor-pointer", d.icon === k ? cn(CATEGORIES[d.category].chip, "ring-2 ring-plum") : "bg-white hover:bg-lavender-soft")}
              >
                <I size={18} />
              </button>
            ))}
          </div>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Minimum version" htmlFor="hf-min" hint="The tiny version for low-energy days." optional>
            <Input id="hf-min" placeholder="Solve one coding problem" value={d.minVersion} maxLength={120} onChange={(e) => set("minVersion", e.target.value)} />
          </Field>
          <Field label="Full version" htmlFor="hf-full" hint="What a great day looks like." optional>
            <Input id="hf-full" placeholder="Practice for 45 minutes" value={d.fullVersion} maxLength={120} onChange={(e) => set("fullVersion", e.target.value)} />
          </Field>
        </div>

        <Field label="How often?" error={errors.days}>
          <div className="grid grid-cols-3 rounded-full bg-lavender-soft p-1">
            {([["daily", "Every day"], ["weekdays", "Specific days"], ["weekly", "X per week"]] as const).map(([k, l]) => (
              <button key={k} type="button" onClick={() => set("freqType", k)} className={cn("rounded-full py-2 text-sm font-bold transition cursor-pointer", d.freqType === k ? "bg-white shadow-soft" : "text-ink-soft")}>
                {l}
              </button>
            ))}
          </div>
          {d.freqType === "weekdays" && (
            <div className="mt-3 flex justify-between gap-1">
              {WEEK_ORDER.map((wd) => {
                const on = d.days.includes(wd);
                return (
                  <button
                    key={wd}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set("days", on ? d.days.filter((x) => x !== wd) : [...d.days, wd])}
                    className={cn("h-11 flex-1 rounded-2xl text-sm font-bold transition cursor-pointer", on ? "bg-plum text-white" : "bg-white text-ink-soft shadow-soft")}
                  >
                    {WEEKDAY_SHORT[wd].slice(0, 2)}
                  </button>
                );
              })}
            </div>
          )}
          {d.freqType === "weekly" && (
            <div className="mt-3 flex items-center gap-4 rounded-2xl bg-white p-3 shadow-soft">
              <button type="button" aria-label="Fewer" onClick={() => set("timesPerWeek", Math.max(1, d.timesPerWeek - 1))} className="grid h-9 w-9 place-items-center rounded-full bg-lavender-soft cursor-pointer"><Minus size={16} /></button>
              <span className="flex-1 text-center font-display text-lg">{d.timesPerWeek}× a week, any days</span>
              <button type="button" aria-label="More" onClick={() => set("timesPerWeek", Math.min(7, d.timesPerWeek + 1))} className="grid h-9 w-9 place-items-center rounded-full bg-lavender-soft cursor-pointer"><Plus size={16} /></button>
            </div>
          )}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date" htmlFor="hf-start" error={errors.startDate}>
            <Input id="hf-start" type="date" value={d.startDate} onChange={(e) => set("startDate", e.target.value)} />
          </Field>
          <Field label="Reminder" htmlFor="hf-time" error={errors.reminderTime} optional>
            <div className="flex items-center gap-3">
              <Input id="hf-time" type="time" disabled={!d.reminderOn} value={d.reminderTime} onChange={(e) => set("reminderTime", e.target.value)} className={cn(!d.reminderOn && "opacity-50")} />
              <Toggle checked={d.reminderOn} onChange={(v) => set("reminderOn", v)} label="Reminder on" />
            </div>
          </Field>
        </div>

        {data.goals.length > 0 && (
          <Field label="Connect to a goal" htmlFor="hf-goal" optional>
            <select id="hf-goal" value={d.goalId} onChange={(e) => set("goalId", e.target.value)} className="w-full rounded-2xl border-2 border-line bg-cream px-4 py-3 text-[15px] outline-none focus:border-plum">
              <option value="">No goal</option>
              {data.goals.map((g) => <option key={g.id} value={g.id}>{g.emoji} {g.title}</option>)}
            </select>
          </Field>
        )}

        <Field label="Description" htmlFor="hf-desc" optional>
          <Textarea id="hf-desc" placeholder="Why does this matter to you?" value={d.description} maxLength={300} onChange={(e) => set("description", e.target.value)} />
        </Field>
      </div>
    </Sheet>
  );
}
