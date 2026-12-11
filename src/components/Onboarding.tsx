"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { FOCUS_AREAS, CATEGORIES, habitIcon } from "@/lib/meta";
import { goalSuggestions, suggestTemplates, type HabitTemplate } from "@/lib/sample";
import type { FocusArea } from "@/lib/types";
import { Bloomie, Cloud, Flower, Sparkle } from "./illustrations";
import { Button, Chip, Input, Toggle, cn } from "./ui";
import { frequencyLabel } from "@/lib/stats";

const STEPS = 4;

export function Onboarding() {
  const { actions, data } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(data.profile?.name ?? "");
  const [focus, setFocus] = useState<FocusArea[]>([]);
  const [goal, setGoal] = useState("");
  const [picked, setPicked] = useState<string[] | null>(null);
  const [withSample, setWithSample] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const templates = useMemo(() => suggestTemplates(focus), [focus]);
  const chosen = picked ?? templates.slice(0, 3).map((t) => t.name);

  const next = () => {
    setError(null);
    if (step === 0 && !name.trim()) return setError("What should we call you? Just a first name is perfect.");
    if (step === 1 && focus.length === 0) return setError("Pick at least one — you can change it later.");
    if (step < STEPS - 1) setStep(step + 1);
    else finish();
  };

  const finish = () => {
    const ts: HabitTemplate[] = templates.filter((t) => chosen.includes(t.name));
    actions.completeOnboarding({ name, focusAreas: focus, mainGoal: goal, templates: ts, withSample });
  };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-cream">
      {/* soft background decor */}
      <Cloud size={130} className="absolute -left-6 top-16 opacity-80" />
      <Cloud size={90} className="absolute right-4 top-40 opacity-70" />
      <Sparkle size={18} color="#FFE08A" className="absolute right-16 top-20" />
      <Sparkle size={12} className="absolute left-20 top-64" />
      <div className="absolute -bottom-4 left-0 right-0 flex justify-around opacity-70">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Flower key={i} size={28 + (i % 3) * 6} variant={i} hue={i} />
        ))}
      </div>

      <div className="safe-top relative mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-28 pt-8">
        <div className="mb-8 flex items-center gap-3">
          {step > 0 ? (
            <button onClick={() => setStep(step - 1)} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-soft cursor-pointer">
              <ArrowLeft size={18} />
            </button>
          ) : (
            <span className="h-10 w-10" />
          )}
          <div className="flex flex-1 gap-1.5" aria-label={`Step ${step + 1} of ${STEPS}`}>
            {Array.from({ length: STEPS }).map((_, i) => (
              <span key={i} className={cn("h-2 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-plum" : "bg-lavender-soft")} />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="flex-1"
          >
            {step === 0 && (
              <div>
                <motion.div animate={{ rotate: [0, -4, 4, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="w-fit">
                  <Bloomie size={120} mood="wave" />
                </motion.div>
                <h1 className="mt-4 text-[32px] font-semibold leading-tight">Hi, I&apos;m Bloom 🌸</h1>
                <p className="mt-2 text-lg text-ink-soft">
                  Small steps, little by little, you&apos;re becoming who you want to be. Let&apos;s set up your little garden — it takes under a minute.
                </p>
                <label htmlFor="ob-name" className="mt-8 block text-sm font-bold">What should I call you?</label>
                <Input id="ob-name" className="mt-2" autoFocus placeholder="Your first name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && next()} />
              </div>
            )}

            {step === 1 && (
              <div>
                <h1 className="text-[28px] font-semibold leading-tight">What would you like to focus on, {name.trim()}?</h1>
                <p className="mt-2 text-ink-soft">Pick as many as you like.</p>
                <div className="mt-6 flex flex-col gap-2.5">
                  {FOCUS_AREAS.map((f) => {
                    const on = focus.includes(f.key);
                    return (
                      <motion.button
                        key={f.key}
                        whileTap={{ scale: 0.98 }}
                        aria-pressed={on}
                        onClick={() => setFocus(on ? focus.filter((x) => x !== f.key) : [...focus, f.key])}
                        className={cn(
                          "flex items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3.5 text-left font-bold transition cursor-pointer",
                          on ? "border-plum bg-lavender-soft" : "border-transparent shadow-soft",
                        )}
                      >
                        <span className="text-xl">{f.emoji}</span>
                        <span className="flex-1">{f.label}</span>
                        <span className={cn("grid h-6 w-6 place-items-center rounded-full border-2 transition", on ? "border-plum bg-plum text-white" : "border-lavender")}>
                          {on && <Check size={14} strokeWidth={3.5} />}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h1 className="text-[28px] font-semibold leading-tight">What&apos;s one thing you&apos;d love to achieve?</h1>
                <p className="mt-2 text-ink-soft">Dream a little. We&apos;ll break it into tiny, doable steps.</p>
                <Input className="mt-6" placeholder="e.g. Start freelancing" value={goal} maxLength={120} onChange={(e) => setGoal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && next()} />
                <div className="mt-4 flex flex-wrap gap-2">
                  {goalSuggestions(focus).map((g) => (
                    <Chip key={g} active={goal === g} onClick={() => setGoal(g)} color="bg-butter">
                      {g}
                    </Chip>
                  ))}
                </div>
                <p className="mt-6 text-sm text-ink-faint">Not sure yet? You can skip this and add goals any time.</p>
              </div>
            )}

            {step === 3 && (
              <div>
                <h1 className="text-[28px] font-semibold leading-tight">Let&apos;s plant your first habits 🌱</h1>
                <p className="mt-2 text-ink-soft">Start small — two or three is perfect. Each has a tiny &ldquo;minimum version&rdquo; for busy days.</p>
                <div className="mt-6 flex flex-col gap-2.5">
                  {templates.map((t) => {
                    const on = chosen.includes(t.name);
                    const Icon = habitIcon(t.icon);
                    return (
                      <button
                        key={t.name}
                        aria-pressed={on}
                        onClick={() => setPicked(on ? chosen.filter((x) => x !== t.name) : [...chosen, t.name])}
                        className={cn("flex items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 text-left transition cursor-pointer", on ? "border-plum" : "border-transparent shadow-soft")}
                      >
                        <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", CATEGORIES[t.category].chip)}>
                          <Icon size={19} />
                        </span>
                        <span className="flex-1">
                          <span className="block font-bold">{t.name}</span>
                          <span className="block text-xs text-ink-soft">
                            {frequencyLabel({ frequency: t.frequency } as never)} · min: {t.minVersion}
                          </span>
                        </span>
                        <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border-2", on ? "border-plum bg-plum text-white" : "border-lavender")}>
                          {on && <Check size={14} strokeWidth={3.5} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-5 flex items-center gap-3 rounded-2xl bg-butter-soft p-4">
                  <Sparkles size={20} className="shrink-0 text-[#c9a227]" />
                  <div className="flex-1 text-sm">
                    <p className="font-bold">Fill in a few weeks of example history</p>
                    <p className="text-ink-soft">See your charts and garden come alive. You can clear it later in Profile.</p>
                  </div>
                  <Toggle checked={withSample} onChange={setWithSample} label="Include example history" />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && <p role="alert" className="mt-4 text-sm font-semibold text-[#c25584]">{error}</p>}
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 bg-gradient-to-t from-cream via-cream to-transparent px-6 pb-6 pt-8">
        <div className="mx-auto flex max-w-md gap-2">
          {step === 2 && (
            <Button variant="ghost" className="flex-1" onClick={() => { setGoal(""); setStep(3); }}>
              Skip
            </Button>
          )}
          <Button size="lg" className="flex-[2]" onClick={next} icon={step === STEPS - 1 ? Sparkles : undefined}>
            {step === STEPS - 1 ? "Start blooming" : "Continue"}
            {step < STEPS - 1 && <ArrowRight size={18} />}
          </Button>
        </div>
      </div>
    </div>
  );
}
