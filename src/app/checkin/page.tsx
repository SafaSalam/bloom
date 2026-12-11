"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { MOODS } from "@/lib/meta";
import { addDays, prettyDate } from "@/lib/date";
import type { Reflection } from "@/lib/types";
import { Bloomie, Moon } from "@/components/illustrations";
import { Button, ConfirmSheet, EmptyState, Field, PageHeader, Textarea, cn } from "@/components/ui";

const PROMPTS = [
  { key: "day", label: "How was your day?", placeholder: "A few words is plenty…" },
  { key: "accomplished", label: "What did you accomplish?", placeholder: "Big or tiny, it all counts." },
  { key: "better", label: "What could have gone better?", placeholder: "No judgement, just noticing." },
  { key: "grateful", label: "What are you grateful for today?", placeholder: "A person, a moment, a cup of tea…" },
] as const;

type Draft = Pick<Reflection, "mood" | "day" | "accomplished" | "better" | "grateful">;
const EMPTY: Draft = { mood: 0, day: "", accomplished: "", better: "", grateful: "" };

export default function CheckinPage() {
  const { data, actions, today, toast } = useStore();
  const [date, setDate] = useState(today);
  const existing = data.reflections.find((r) => r.date === date);
  const [d, setD] = useState<Draft>(existing ?? EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [toDelete, setToDelete] = useState<Reflection | null>(null);

  useEffect(() => {
    const r = data.reflections.find((x) => x.date === date);
    setD(r ? { mood: r.mood, day: r.day, accomplished: r.accomplished, better: r.better, grateful: r.grateful } : EMPTY);
    setError(null);
    // only when switching days
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const past = [...data.reflections].filter((r) => r.date !== date).sort((a, b) => b.date.localeCompare(a.date));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!d.mood) return setError("Pick a mood first — how did today feel?");
    if (![d.day, d.accomplished, d.better, d.grateful].some((x) => x.trim())) return setError("Write at least one little answer 💛");
    actions.saveReflection({ date, mood: d.mood, day: d.day.trim(), accomplished: d.accomplished.trim(), better: d.better.trim(), grateful: d.grateful.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
    toast(existing ? "Reflection updated" : "Reflection saved. Rest well tonight.", "🌙");
  };

  return (
    <div>
      <PageHeader title="Daily check-in" subtitle="Two quiet minutes with yourself." />

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <form onSubmit={save} className="space-y-6 rounded-[26px] bg-white p-5 shadow-soft sm:p-7" noValidate>
          <div className="flex items-center gap-4">
            <Moon size={52} />
            <div className="flex-1">
              <p className="font-display text-xl font-medium">{prettyDate(date)}</p>
              <div className="mt-1 flex gap-2">
                {[today, addDays(today, -1)].map((k, i) => (
                  <button key={k} type="button" onClick={() => setDate(k)} className={cn("rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer", date === k ? "bg-lavender" : "bg-cream text-ink-soft hover:bg-lavender-soft")}>
                    {i === 0 ? "Today" : "Yesterday"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-bold">How are you feeling?</legend>
            <div className="grid grid-cols-5 gap-2">
              {MOODS.map((m) => (
                <motion.button
                  key={m.value}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  aria-pressed={d.mood === m.value}
                  onClick={() => { setD({ ...d, mood: m.value }); setError(null); }}
                  className={cn("flex flex-col items-center gap-1 rounded-2xl py-3 transition cursor-pointer", d.mood === m.value ? "bg-pink ring-2 ring-[#eaa5c4]" : "bg-cream hover:bg-pink-soft")}
                >
                  <motion.span animate={d.mood === m.value ? { scale: [1, 1.3, 1.1] } : { scale: 1 }} className="text-3xl">{m.emoji}</motion.span>
                  <span className="text-[11px] font-bold text-ink-soft">{m.label}</span>
                </motion.button>
              ))}
            </div>
          </fieldset>

          {PROMPTS.map((p) => (
            <Field key={p.key} label={p.label} htmlFor={`ci-${p.key}`}>
              <Textarea id={`ci-${p.key}`} placeholder={p.placeholder} value={d[p.key]} maxLength={1000} onChange={(e) => { setD({ ...d, [p.key]: e.target.value }); setError(null); }} />
            </Field>
          ))}

          {error && <p role="alert" className="text-sm font-semibold text-[#c25584]">{error}</p>}
          <Button type="submit" size="lg" className="w-full sm:w-auto" icon={saved ? Check : undefined}>
            {saved ? "Saved!" : existing ? "Update reflection" : "Save reflection"}
          </Button>
        </form>

        <aside>
          <h2 className="mb-3 text-lg font-semibold">Past reflections</h2>
          {past.length === 0 ? (
            <EmptyState art={<Bloomie size={70} mood="sleepy" />} title="Nothing here yet" message="Your reflections will gather here like little diary pages." />
          ) : (
            <ul className="space-y-3">
              <AnimatePresence initial={false}>
                {past.map((r) => {
                  const mood = MOODS.find((m) => m.value === r.mood);
                  return (
                    <motion.li key={r.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="rounded-[22px] bg-white p-4 shadow-soft">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{mood?.emoji}</span>
                        <p className="flex-1 text-sm font-bold">{prettyDate(r.date, { weekday: "short", month: "short", day: "numeric" })}</p>
                        {r.date >= addDays(today, -1) && (
                          <button aria-label="Edit reflection" onClick={() => setDate(r.date)} className="grid h-8 w-8 place-items-center rounded-full text-ink-faint hover:bg-lavender-soft cursor-pointer"><Pencil size={14} /></button>
                        )}
                        <button aria-label="Delete reflection" onClick={() => setToDelete(r)} className="grid h-8 w-8 place-items-center rounded-full text-ink-faint hover:bg-pink-soft cursor-pointer"><Trash2 size={14} /></button>
                      </div>
                      {r.day && <p className="mt-2 text-sm">{r.day}</p>}
                      {r.accomplished && <p className="mt-2 text-sm text-ink-soft"><span className="font-bold text-ink">✓ </span>{r.accomplished}</p>}
                      {r.better && <p className="mt-1 text-sm text-ink-soft"><span className="font-bold text-ink">↻ </span>{r.better}</p>}
                      {r.grateful && <p className="mt-2 rounded-xl bg-butter-soft px-3 py-2 text-sm">💛 {r.grateful}</p>}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </aside>
      </div>
      <ConfirmSheet
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && actions.deleteReflection(toDelete.id)}
        title="Delete this reflection?"
        message="This diary page will be gone for good."
      />
    </div>
  );
}
