"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { habitIcon } from "@/lib/meta";
import { LIBRARY, TINTS } from "@/lib/programs";
import { Pip, PipSays } from "./Pip";
import { Button, Input, cn } from "./ui";

const STEPS = 3;

export function Onboarding() {
  const { actions, data } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(data.profile?.name ?? "");
  const [picked, setPicked] = useState<string[]>([LIBRARY[1].id]);
  const [time, setTime] = useState("09:00");
  const [error, setError] = useState<string | null>(null);

  const next = () => {
    setError(null);
    if (step === 0 && !name.trim()) return setError("What should Pip call you? A first name is perfect.");
    if (step === 1 && picked.length === 0) return setError("Pick at least one program. You can add more later.");
    if (step < STEPS - 1) setStep(step + 1);
    else actions.completeOnboarding({ name, programIds: picked, reminderTime: time });
  };

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const lines = [
    "Hi, I'm Pip! I'll hide one small task for you every day. What's your name?",
    `Nice to meet you, ${name.trim() || "friend"}! Which programs sound fun? Pick one or two to start.`,
    "Last thing: when should I tell you your cards are ready?",
  ];

  return (
    <div className="relative min-h-dvh overflow-hidden bg-cream">
      <div className="safe-top relative mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-28 pt-8">
        <div className="mb-6 flex items-center gap-3">
          {step > 0 && (
            <button aria-label="Back" onClick={() => setStep(step - 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-sunken cursor-pointer">
              <ArrowLeft size={18} />
            </button>
          )}
          <div className="flex flex-1 gap-1.5">
            {Array.from({ length: STEPS }).map((_, i) => (
              <span key={i} className={cn("h-2 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-lilac-500" : "bg-sunken")} />
            ))}
          </div>
        </div>

        <div className="mb-6 flex items-end gap-2 rounded-3xl bg-lilac-100 px-4 pt-4">
          <Pip size={step === 0 ? 104 : 80} mood={step === 0 ? "wave" : step === 2 ? "cheer" : "happy"} className="-mb-1 shrink-0" />
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-5 flex-1">
              <PipSays>{lines[step]}</PipSays>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="flex-1">
            {step === 0 && (
              <div>
                <label htmlFor="ob-name" className="mb-2 block text-sm font-bold">Your name</label>
                <Input id="ob-name" autoFocus value={name} maxLength={40} placeholder="e.g. Safa" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && next()} />
              </div>
            )}

            {step === 1 && (
              <div className="space-y-2.5">
                {LIBRARY.map((p) => {
                  const on = picked.includes(p.id);
                  const t = TINTS[p.tint];
                  const Icon = habitIcon(p.icon);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(p.id)}
                      className="flex w-full items-center gap-3 rounded-3xl bg-white p-3 text-left shadow-soft transition cursor-pointer"
                      style={on ? { boxShadow: `inset 0 0 0 2px ${t.accent}`, background: t.soft } : undefined}
                    >
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl" style={{ background: on ? "#fff" : t.soft, color: t.accent }}>
                        <Icon size={21} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{p.title}</span>
                        <span className="block text-xs text-ink-soft">{p.tasks.length} days · {p.description}</span>
                      </span>
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-white" style={{ borderColor: on ? t.accent : "#E7E2DA", background: on ? t.accent : "transparent" }}>
                        {on && <Check size={14} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
                <p className="pt-1 text-center text-sm text-ink-soft">You can also make your own program later.</p>
              </div>
            )}

            {step === 2 && (
              <div className="rounded-3xl bg-white p-5 shadow-soft">
                <label htmlFor="ob-time" className="mb-2 block text-sm font-bold">Daily reminder</label>
                <input id="ob-time" type="time" value={time} onChange={(e) => setTime(e.target.value || "09:00")} className="w-full rounded-xl border border-line bg-white px-4 py-3 text-lg font-bold" />
                <p className="mt-3 text-sm text-ink-soft">
                  You&apos;re starting {picked.length === 1 ? "1 program" : `${picked.length} programs`}. Day 1 is waiting on your Today screen.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && <p role="alert" className="mt-4 text-sm font-semibold text-blush-700">{error}</p>}
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 bg-gradient-to-t from-cream via-cream to-transparent px-6 pb-5 pt-8">
        <div className="mx-auto max-w-md">
          <Button size="lg" className="w-full" onClick={next} icon={step === STEPS - 1 ? Sparkles : undefined}>
            {step === STEPS - 1 ? "Let's go" : "Continue"} {step < STEPS - 1 && <ArrowRight size={18} />}
          </Button>
        </div>
      </div>
    </div>
  );
}
