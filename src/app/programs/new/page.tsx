"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useStore } from "@/lib/store";
import { programById, TINT_KEYS, TINTS } from "@/lib/programs";
import { HABIT_ICONS } from "@/lib/meta";
import type { Tint } from "@/lib/types";
import { Pip } from "@/components/Pip";
import { Button, Chip, Field, Input, Toggle, cn } from "@/components/ui";

const LENGTHS = [7, 14, 21, 30];
const ICONS = ["sparkles", "book", "dumbbell", "footprints", "water", "sun", "moon", "heart", "code", "briefcase", "pen", "palette", "music", "leaf", "coffee", "smile"];

export default function NewProgramPage() {
  return (
    <Suspense>
      <ProgramForm />
    </Suspense>
  );
}

function ProgramForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { data, actions, today, toast } = useStore();
  const editing = programById(data, params.get("id") ?? "");
  const existing = editing && !editing.id.startsWith("lib:") ? editing : undefined;

  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [icon, setIcon] = useState(existing?.icon ?? "sparkles");
  const [tint, setTint] = useState<Tint>(existing?.tint ?? "lilac");
  const [length, setLength] = useState(existing?.tasks.length ?? 21);
  const sameStart = existing ? existing.tasks.every((x) => x === existing.tasks[0]) : false;
  const [same, setSame] = useState(sameStart);
  const [tasks, setTasks] = useState<string[]>(existing?.tasks ?? Array(21).fill(""));
  const [startNow, setStartNow] = useState(!existing);
  const [error, setError] = useState<string | null>(null);
  const t = TINTS[tint];

  const setLen = (n: number) => {
    setLength(n);
    setTasks((cur) => (cur.length >= n ? cur.slice(0, n) : [...cur, ...Array(n - cur.length).fill("")]));
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = same ? Array(length).fill(tasks[0].trim()) : tasks.slice(0, length).map((x) => x.trim());
    if (!title.trim()) return setError("Give your program a name.");
    const empty = clean.findIndex((x) => !x);
    if (empty !== -1) return setError(same ? "Write the task you'll do each day." : `Day ${empty + 1} still needs a task.`);
    const prog = actions.saveProgram({ id: existing?.id, title: title.trim(), description: description.trim(), icon, tint, tasks: clean });
    if (startNow && !data.enrollments.some((x) => x.programId === prog.id && x.status === "active")) {
      actions.joinProgram(prog.id, today);
      toast(`${prog.title} starts today!`, "🐧");
      router.replace("/");
    } else {
      toast(existing ? "Saved your changes." : "Program created.", "✓");
      router.replace(`/program/?id=${encodeURIComponent(prog.id)}`);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <button onClick={() => router.back()} className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft cursor-pointer">
        <ArrowLeft size={16} /> Back
      </button>
      <header className="mb-5 flex items-center gap-3">
        <Pip size={64} mood="think" scarf={t.accent} bob={false} />
        <div>
          <h1 className="text-[30px] leading-9">{existing ? "Edit program" : "Your own program"}</h1>
          <p className="text-sm text-ink-soft">One task per day, revealed one day at a time.</p>
        </div>
      </header>

      <form onSubmit={save} className="space-y-6" noValidate>
        <section className="space-y-4 rounded-3xl bg-white p-5 shadow-soft">
          <Field label="Name" htmlFor="pg-title">
            <Input id="pg-title" value={title} maxLength={60} placeholder="e.g. 14 days of journaling" onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="What it's about" htmlFor="pg-desc" optional>
            <Input id="pg-desc" value={description} maxLength={140} placeholder="A sentence to remind future you why" onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div>
            <p className="mb-2 text-sm font-bold">Colour</p>
            <div className="flex gap-2">
              {TINT_KEYS.map((k) => (
                <button key={k} type="button" aria-label={TINTS[k].label} aria-pressed={tint === k} onClick={() => setTint(k)} className={cn("h-10 w-10 rounded-full transition cursor-pointer", tint === k && "ring-2 ring-offset-2")} style={{ background: TINTS[k].foil, ["--tw-ring-color" as string]: TINTS[k].accent }} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold">Icon</p>
            <div className="grid grid-cols-8 gap-1.5">
              {ICONS.map((k) => {
                const I = HABIT_ICONS[k];
                return (
                  <button key={k} type="button" aria-label={k} aria-pressed={icon === k} onClick={() => setIcon(k)} className="grid aspect-square place-items-center rounded-xl transition cursor-pointer" style={{ background: icon === k ? t.soft : "#F4EEE5", color: icon === k ? t.accent : "#5F5A6E", boxShadow: icon === k ? `inset 0 0 0 2px ${t.accent}` : undefined }}>
                    <I size={18} />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-3xl bg-white p-5 shadow-soft">
          <div>
            <p className="mb-2 text-sm font-bold">How many days?</p>
            <div className="flex flex-wrap gap-2">
              {LENGTHS.map((n) => <Chip key={n} active={length === n} onClick={() => setLen(n)}>{n} days</Chip>)}
            </div>
          </div>
          <label className="flex items-center gap-3">
            <span className="flex-1">
              <span className="block text-sm font-bold">Same task every day</span>
              <span className="block text-xs text-ink-soft">Off: write a different task for each day.</span>
            </span>
            <Toggle checked={same} onChange={setSame} label="Same task every day" />
          </label>
          {same ? (
            <Field label="Daily task" htmlFor="pg-task-0">
              <Input id="pg-task-0" value={tasks[0]} maxLength={140} placeholder="e.g. Write one page in my journal" onChange={(e) => setTasks((c) => [e.target.value, ...c.slice(1)])} />
            </Field>
          ) : (
            <ol className="space-y-2">
              {tasks.slice(0, length).map((x, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full font-display text-sm font-semibold" style={{ background: t.soft, color: t.ink }}>{i + 1}</span>
                  <Input aria-label={`Day ${i + 1} task`} value={x} maxLength={140} placeholder={`Day ${i + 1}`} onChange={(e) => setTasks((c) => c.map((y, j) => (j === i ? e.target.value : y)))} className="py-2.5" />
                </li>
              ))}
            </ol>
          )}
        </section>

        {!existing && (
          <label className="flex items-center gap-3 rounded-3xl bg-white px-5 py-4 shadow-soft">
            <span className="flex-1 text-sm font-bold">Start it today</span>
            <Toggle checked={startNow} onChange={setStartNow} label="Start it today" />
          </label>
        )}

        {error && <p role="alert" className="text-sm font-bold text-blush-700">{error}</p>}
        <Button type="submit" size="lg" className="w-full" style={{ background: t.accent }}>{existing ? "Save changes" : "Create program"}</Button>
      </form>
    </div>
  );
}
