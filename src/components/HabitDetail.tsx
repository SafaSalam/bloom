"use client";

import { useMemo, useState } from "react";
import { Flame, Pause, Pencil, Play, Trash2, Trophy, CalendarDays, Link2 } from "lucide-react";
import type { Habit } from "@/lib/types";
import { CATEGORIES, habitIcon } from "@/lib/meta";
import { formatTime, prettyDate, todayKey, weekdayOf } from "@/lib/date";
import { bestStreak, frequencyLabel, streakOf, weeklyRate } from "@/lib/stats";
import { useStore } from "@/lib/store";
import { Button, ConfirmSheet, ProgressRing, Sheet, cn } from "./ui";
import { MonthCalendar, type DayMark } from "./MonthCalendar";
import { HabitForm } from "./HabitForm";

export function HabitDetail({ habit, onClose }: { habit: Habit | null; onClose: () => void }) {
  const { data, actions, toast } = useStore();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const live = habit ? data.habits.find((h) => h.id === habit.id) ?? habit : null;

  const marks = useMemo(() => {
    const m = new Map<string, DayMark>();
    if (!live) return m;
    data.completions.filter((c) => c.habitId === live.id).forEach((c) => m.set(c.date, { level: c.level === "min" ? 0.45 : 1, label: c.level === "min" ? "Tiny version" : "Done" }));
    return m;
  }, [data.completions, live]);

  if (!live) return <Sheet open={false} onClose={onClose} title="">{null}</Sheet>;
  const cat = CATEGORIES[live.category];
  const Icon = habitIcon(live.icon);
  const streak = streakOf(live, data.completions);
  const best = bestStreak(live, data.completions);
  const rate = weeklyRate(live, data.completions);
  const total = data.completions.filter((c) => c.habitId === live.id).length;
  const goal = live.goalId ? data.goals.find((g) => g.id === live.goalId) : null;
  const today = todayKey();
  const doneToday = marks.has(today);

  return (
    <>
      <Sheet open={Boolean(habit) && !editing} onClose={onClose} title={live.name} wide>
        <div className="space-y-5 pb-2">
          <div className="flex items-center gap-3">
            <span className={cn("grid h-14 w-14 place-items-center rounded-2xl", cat.chip)}><Icon size={26} /></span>
            <div className="text-sm text-ink-soft">
              <p className="font-bold text-ink">{live.category === "custom" && live.customCategory ? live.customCategory : cat.label}</p>
              <p>{frequencyLabel(live)}{live.reminderOn && live.reminderTime ? ` · reminder ${formatTime(live.reminderTime)}` : ""}</p>
              <p>Since {prettyDate(live.startDate, { month: "short", day: "numeric", year: "numeric" })}</p>
            </div>
            {live.paused && <span className="ml-auto rounded-full bg-butter px-3 py-1 text-xs font-extrabold">Paused</span>}
          </div>

          {live.description && <p className="rounded-2xl bg-white p-4 text-ink-soft shadow-soft">{live.description}</p>}

          {(live.minVersion || live.fullVersion) && (
            <div className="grid gap-2 sm:grid-cols-2">
              {live.minVersion && (
                <button
                  onClick={() => { if (!doneToday) { actions.toggleCompletion(live.id, today, "min"); toast("The tiny version still counts!", "🌱"); } }}
                  disabled={doneToday || live.paused}
                  className="rounded-2xl bg-butter-soft p-4 text-left transition enabled:hover:bg-butter enabled:cursor-pointer"
                >
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#9a7413]">Minimum version</p>
                  <p className="mt-1 font-bold">{live.minVersion}</p>
                  {!doneToday && !live.paused && <p className="mt-1 text-xs text-ink-soft">Tap to log the tiny version for today</p>}
                </button>
              )}
              {live.fullVersion && (
                <div className="rounded-2xl bg-mint-soft p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#3d7a5c]">Full version</p>
                  <p className="mt-1 font-bold">{live.fullVersion}</p>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <Stat icon={<Flame size={18} className="text-[#e0a526]" />} value={`${streak.value}`} label={`${streak.unit} streak`} />
            <Stat icon={<Trophy size={18} className="text-plum-deep" />} value={`${best}`} label="best" />
            <Stat icon={<CalendarDays size={18} className="text-[#5aa883]" />} value={`${total}`} label="times done" />
          </div>

          <div className="flex items-center gap-4 rounded-[22px] bg-white p-4 shadow-soft">
            <ProgressRing value={rate ?? 0} size={68} stroke={8} color={cat.dot}>
              <span className="font-display text-sm font-semibold">{rate === null ? "–" : `${Math.round(rate * 100)}%`}</span>
            </ProgressRing>
            <div>
              <p className="font-bold">This week</p>
              <p className="text-sm text-ink-soft">
                {streak.value === 0
                  ? "Fresh start today — every day is a new little seed. 🌱"
                  : rate !== null && rate >= 0.8 ? "You're glowing! Keep being gentle and steady." : "A little progress is still progress."}
              </p>
            </div>
          </div>

          <div className="rounded-[22px] bg-white p-4 shadow-soft">
            <MonthCalendar
              marks={marks}
              color={cat.dot}
              isDisabled={(d) => d < live.startDate || (live.frequency.type === "weekdays" && !live.frequency.days.includes(weekdayOf(d)))}
              onDayClick={(d) => actions.toggleCompletion(live.id, d)}
            />
            <p className="mt-3 text-center text-xs text-ink-faint">Tap a day to fill in or undo. Lighter days = tiny version.</p>
          </div>

          {goal && (
            <p className="flex items-center gap-2 rounded-2xl bg-lavender-soft px-4 py-3 text-sm font-bold">
              <Link2 size={16} /> Helps with: {goal.emoji} {goal.title}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="soft" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>
            <Button variant="white" icon={live.paused ? Play : Pause} onClick={() => { actions.togglePause(live.id); toast(live.paused ? "Welcome back! Habit resumed." : "Paused. Rest is part of growth.", live.paused ? "🌤️" : "🌙"); }}>
              {live.paused ? "Resume" : "Pause"}
            </Button>
            <Button variant="danger" icon={Trash2} className="ml-auto" onClick={() => setConfirm(true)}>Delete</Button>
          </div>
        </div>
      </Sheet>
      <HabitForm open={editing} onClose={() => setEditing(false)} habit={live} />
      <ConfirmSheet
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => { actions.deleteHabit(live.id); onClose(); toast("Habit removed. Your garden keeps its flowers.", "🌷"); }}
        title="Delete this habit?"
        message={`“${live.name}” and its history will be removed. Your garden keeps every flower you've earned. If you just need a break, pausing might feel better.`}
      />
    </>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white p-3 text-center shadow-soft">
      <div className="mx-auto mb-1 w-fit">{icon}</div>
      <p className="font-display text-2xl font-semibold leading-none">{value}</p>
      <p className="mt-1 text-xs font-semibold text-ink-soft">{label}</p>
    </div>
  );
}
