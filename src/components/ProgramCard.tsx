"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, RotateCcw, Trophy } from "lucide-react";
import type { EnrollmentState } from "@/lib/programs";
import { TINTS } from "@/lib/programs";
import { habitIcon, CHEERS, pick } from "@/lib/meta";
import { useStore } from "@/lib/store";
import { celebrateTap } from "@/lib/haptics";
import { ScratchCard } from "./ScratchCard";
import { Burst, usePulse } from "./ui";

/** Little dots for every day of a program: done, missed, today, ahead. */
export function DayDots({ s }: { s: EnrollmentState }) {
  const t = TINTS[s.program.tint];
  return (
    <div className="flex flex-wrap gap-[3px]" aria-hidden>
      {Array.from({ length: s.length }, (_, i) => {
        const d = i + 1;
        const done = s.doneDays.has(d);
        const isToday = d === s.day;
        const past = d < s.day;
        return (
          <span
            key={d}
            className="h-[7px] w-[7px] rounded-full"
            style={{
              background: done ? t.accent : past ? "rgba(38,34,47,0.12)" : "rgba(255,255,255,0.9)",
              boxShadow: isToday && !done ? `inset 0 0 0 1.5px ${t.accent}` : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

export function ProgramCard({ s, revealed, onReveal }: { s: EnrollmentState; revealed: boolean; onReveal: () => void }) {
  const { actions, toast, today } = useStore();
  const t = TINTS[s.program.tint];
  const Icon = habitIcon(s.program.icon);
  const [burst, fire] = usePulse(900);
  const href = `/program/?id=${encodeURIComponent(s.program.id)}`;

  const done = () => {
    if (actions.toggleCheck(s.enrollment.id, s.day, today)) {
      fire();
      void celebrateTap();
      toast(s.day === s.length ? `You finished ${s.program.title}!` : pick(CHEERS), s.day === s.length ? "🏆" : "🐧");
    }
  };

  return (
    <motion.article layout className="overflow-hidden rounded-3xl p-4" style={{ background: t.soft }}>
      <Link href={href} className="mb-3 flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white" style={{ color: t.accent }}>
          <Icon size={19} strokeWidth={2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-bold">{s.program.title}</span>
          <span className="block text-xs font-bold" style={{ color: t.ink }}>
            {s.finished ? "Finished" : `Day ${s.day} of ${s.length}`}
          </span>
        </span>
        <ChevronRight size={18} className="text-ink-faint" />
      </Link>

      {s.finished ? (
        <div className="flex items-center gap-3 rounded-2xl bg-white p-4">
          <Trophy size={22} style={{ color: t.accent }} />
          <div className="flex-1">
            <p className="font-bold">You did {s.doneDays.size} of {s.length} days</p>
            <p className="text-sm text-ink-soft">Restart it or pick something new.</p>
          </div>
        </div>
      ) : s.doneToday ? (
        <div className="relative flex items-center gap-3 rounded-2xl bg-white p-4">
          <Burst show={burst} />
          <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white" style={{ background: t.accent }}>
            <Check size={18} strokeWidth={3} />
          </motion.span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[18px] leading-6">{s.task}</p>
            <p className="text-xs font-bold" style={{ color: t.ink }}>Done · day {s.day + 1} unlocks tomorrow</p>
          </div>
          <button aria-label="Undo" onClick={() => actions.toggleCheck(s.enrollment.id, s.day, today)} className="grid h-8 w-8 place-items-center rounded-full text-ink-faint hover:bg-sunken hover:text-ink cursor-pointer">
            <RotateCcw size={14} />
          </button>
        </div>
      ) : (
        <ScratchCard revealed={revealed} onReveal={onReveal} foil={t.foil} accent={t.accent} labelColor={t.ink} label={`Scratch day ${s.day}`} className="rounded-2xl bg-white">
          <div className="relative flex min-h-[176px] flex-col p-5">
            <Burst show={burst} />
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: t.ink }}>Day {s.day}</p>
            <p className="mt-1 font-display text-[22px] leading-7">{s.task}</p>
            <AnimatePresence>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={done}
                className="mt-auto inline-flex h-11 w-fit items-center gap-1.5 self-start rounded-full px-5 pt-0 text-[15px] font-bold text-white cursor-pointer"
                style={{ background: t.accent }}
              >
                <Check size={18} strokeWidth={2.6} /> Mark done
              </motion.button>
            </AnimatePresence>
          </div>
        </ScratchCard>
      )}

      <div className="mt-3 px-1">
        <DayDots s={s} />
      </div>
    </motion.article>
  );
}
