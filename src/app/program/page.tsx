"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Lock, PenLine, Play, RotateCcw, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { prettyDate } from "@/lib/date";
import { dateOfDay, enrollmentState, programById, TINTS } from "@/lib/programs";
import { habitIcon, CHEERS, pick } from "@/lib/meta";
import { celebrateTap } from "@/lib/haptics";
import { Pip } from "@/components/Pip";
import { Button, ConfirmSheet, Sheet } from "@/components/ui";

export default function ProgramPage() {
  return (
    <Suspense>
      <ProgramView />
    </Suspense>
  );
}

function ProgramView() {
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get("id") ?? "";
  const { data, today, actions, toast } = useStore();
  const program = programById(data, id);
  const enrollment = useMemo(
    () => [...data.enrollments].reverse().find((e) => e.programId === id && e.status === "active"),
    [data.enrollments, id],
  );
  const s = enrollment ? enrollmentState(data, enrollment, today) : null;
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<"leave" | "delete" | null>(null);

  if (!program) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <Pip size={90} mood="think" className="mx-auto" />
        <p className="mt-4 font-bold">This program isn&apos;t here anymore.</p>
        <Link href="/explore/" className="mt-3 inline-block font-bold text-lilac-700 underline">Back to Explore</Link>
      </div>
    );
  }

  const t = TINTS[program.tint];
  const Icon = habitIcon(program.icon);
  const custom = !program.id.startsWith("lib:");
  const length = program.tasks.length;

  const join = () => {
    actions.joinProgram(program.id, today);
    toast(`Joined ${program.title}. Your first card is on Today!`, "🐧");
  };

  const mark = (day: number) => {
    if (!s) return;
    if (actions.toggleCheck(s.enrollment.id, day, today)) {
      void celebrateTap();
      toast(pick(CHEERS), "🐧");
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <button onClick={() => router.back()} className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft cursor-pointer">
        <ArrowLeft size={16} /> Back
      </button>

      <section className="relative mb-5 overflow-hidden rounded-3xl p-5" style={{ background: t.soft }}>
        <div className="absolute -right-2 -bottom-3">
          <Pip size={84} scarf={t.accent} mood={s?.finished ? "cheer" : s ? "happy" : "wave"} />
        </div>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white" style={{ color: t.accent }}>
          <Icon size={22} strokeWidth={2} />
        </span>
        <h1 className="mt-3 max-w-[15rem] text-[30px] leading-9">{program.title}</h1>
        {program.description && <p className="mt-1 max-w-[16rem] text-[15px] text-ink-soft">{program.description}</p>}
        <p className="mt-3 text-sm font-bold" style={{ color: t.ink }}>
          {s ? (s.finished ? `Finished · ${s.doneDays.size} of ${length} days done` : `Day ${s.day} of ${length} · ${s.doneDays.size} done`) : `${length} days · one task a day`}
        </p>
        {s && (
          <div className="mt-3 h-2 max-w-[15rem] overflow-hidden rounded-full bg-white/80">
            <motion.div className="h-full rounded-full" style={{ background: t.accent }} initial={{ width: 0 }} animate={{ width: `${(s.doneDays.size / length) * 100}%` }} />
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-soft">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-heading text-[17px]">Your calendar</h2>
          <span className="text-xs font-bold text-ink-soft">One task per day</span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length }, (_, i) => {
            const d = i + 1;
            const done = s?.doneDays.has(d);
            const isToday = s && !s.finished && d === s.day;
            const past = s && d < s.day;
            const locked = !s ? d > 1 : d > s.day;
            return (
              <motion.button
                key={d}
                whileTap={{ scale: 0.9 }}
                onClick={() => setOpenDay(d)}
                aria-label={`Day ${d}${done ? ", done" : isToday ? ", today" : locked ? ", locked" : past ? ", missed" : ""}`}
                className="grid aspect-square place-items-center rounded-full font-display text-[15px] font-semibold cursor-pointer"
                style={{
                  background: done ? t.accent : isToday ? t.soft : past ? "#F4EEE5" : "#fff",
                  color: done ? "#fff" : isToday ? t.ink : past ? "#8A8598" : "#5F5A6E",
                  boxShadow: isToday ? `inset 0 0 0 2px ${t.accent}` : done || past ? undefined : "inset 0 0 0 1.5px #E7E2DA",
                }}
              >
                {done ? <Check size={16} strokeWidth={3} /> : d}
              </motion.button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-ink-soft">
          <Legend c={t.accent} label="Done" />
          <Legend c="#F4EEE5" label="Missed" />
          <Legend c={t.soft} ring={t.accent} label="Today" />
          <Legend c="#fff" ring="#E7E2DA" label="Ahead" />
        </div>
      </section>

      <div className="mt-5 space-y-2">
        {!s && (
          <button onClick={join} className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[16px] font-bold text-white cursor-pointer" style={{ background: t.accent }}>
            <Play size={18} fill="#fff" /> Start today
          </button>
        )}
        {s?.finished && (
          <button onClick={() => { actions.leaveProgram(s.enrollment.id); join(); }} className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[16px] font-bold text-white cursor-pointer" style={{ background: t.accent }}>
            <RotateCcw size={18} /> Do it again
          </button>
        )}
        <div className="flex gap-2">
          {custom && (
            <Link href={`/programs/new/?id=${encodeURIComponent(program.id)}`} className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line bg-white py-3 text-sm font-bold">
              <PenLine size={16} /> Edit
            </Link>
          )}
          {s && (
            <button onClick={() => setConfirm("leave")} className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line bg-white py-3 text-sm font-bold text-ink-soft cursor-pointer">
              Leave program
            </button>
          )}
          {custom && (
            <button onClick={() => setConfirm("delete")} aria-label="Delete program" className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white text-blush-700 cursor-pointer">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      <Sheet open={openDay !== null} onClose={() => setOpenDay(null)} title={openDay ? `Day ${openDay}` : ""}>
        {openDay !== null && (
          <DayDetail
            day={openDay}
            task={program.tasks[openDay - 1]}
            date={s ? dateOfDay(s.enrollment, openDay) : null}
            state={!s ? (openDay === 1 ? "preview" : "locked") : s.doneDays.has(openDay) ? "done" : !s.finished && openDay === s.day ? "today" : openDay < s.day ? "missed" : "locked"}
            accent={t.accent}
            soft={t.soft}
            onMark={() => { mark(openDay); }}
            onUndo={() => s && actions.toggleCheck(s.enrollment.id, openDay, today)}
            canUndo={Boolean(s && openDay === s.day)}
          />
        )}
      </Sheet>

      <ConfirmSheet
        open={confirm === "leave"}
        onClose={() => setConfirm(null)}
        onConfirm={() => { if (s) actions.leaveProgram(s.enrollment.id); }}
        title="Leave this program?"
        message="It'll disappear from Today. You can start it again from Explore any time."
        confirmLabel="Leave"
      />
      <ConfirmSheet
        open={confirm === "delete"}
        onClose={() => setConfirm(null)}
        onConfirm={() => { actions.deleteProgram(program.id); router.replace("/explore/"); }}
        title="Delete this program?"
        message="Its tasks and your progress in it will be removed. This can't be undone."
      />
    </div>
  );
}

function Legend({ c, ring, label }: { c: string; ring?: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-3 w-3 rounded-full" style={{ background: c, boxShadow: ring ? `inset 0 0 0 1.5px ${ring}` : undefined }} />
      {label}
    </span>
  );
}

function DayDetail({ day, task, date, state, accent, soft, onMark, onUndo, canUndo }: {
  day: number; task: string; date: string | null; state: "preview" | "locked" | "done" | "today" | "missed";
  accent: string; soft: string; onMark: () => void; onUndo: () => void; canUndo: boolean;
}) {
  if (state === "locked") {
    return (
      <div className="flex flex-col items-center pb-4 text-center">
        <Pip size={84} mood="sleepy" scarf={accent} />
        <p className="mt-3 flex items-center gap-1.5 font-bold"><Lock size={15} /> Still a surprise</p>
        <p className="mt-1 text-sm text-ink-soft">{date ? `Day ${day} opens on ${prettyDate(date, { weekday: "long", month: "short", day: "numeric" })}.` : "Start the program to unlock one day at a time."}</p>
      </div>
    );
  }
  return (
    <div className="pb-4">
      {date && <p className="text-sm font-bold text-ink-soft">{prettyDate(date, { weekday: "long", month: "long", day: "numeric" })}</p>}
      <div className="mt-3 rounded-2xl p-5" style={{ background: soft }}>
        <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">{state === "preview" ? "Your first task" : "The task"}</p>
        <p className="mt-1 font-display text-[24px] leading-[30px]">{task}</p>
      </div>
      {state === "today" && (
        <Button className="mt-4 w-full" style={{ background: accent }} icon={Check} onClick={onMark}>Mark done</Button>
      )}
      {state === "done" && (
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-sage-100 px-4 py-3 font-bold text-sage-700">
          <span className="inline-flex items-center gap-2"><Check size={18} strokeWidth={3} /> Done</span>
          {canUndo && <button onClick={onUndo} className="text-sm underline cursor-pointer">Undo</button>}
        </div>
      )}
      {state === "missed" && <p className="mt-4 text-sm text-ink-soft">You skipped this one, and that&apos;s okay. Tomorrow is a fresh card.</p>}
    </div>
  );
}
