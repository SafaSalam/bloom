"use client";

import Link from "next/link";
import { ChevronRight, Flame, Flower2, NotebookPen, Trophy, User, CalendarCheck, CircleCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { showUpDays, showUpStreak } from "@/lib/stats";
import { enrollmentState, TINTS } from "@/lib/programs";
import { habitIcon } from "@/lib/meta";
import { Pip, PipSays } from "@/components/Pip";
import { DayDots } from "@/components/ProgramCard";

export default function ProgressPage() {
  const { data, today } = useStore();
  const states = data.enrollments
    .map((e) => enrollmentState(data, e, today))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .filter((s) => s.enrollment.status === "active" || s.doneDays.size > 0)
    .reverse();
  const finished = states.filter((s) => s.doneDays.size >= s.length).length;
  const streak = showUpStreak(data, today);
  const days = showUpDays(data).size;

  const tiles = [
    { icon: CircleCheck, label: "Tasks done", value: data.checks.length, bg: "#EFECFA", fg: "#4B3D96" },
    { icon: Flame, label: "Day streak", value: streak, bg: "#FDEBDF", fg: "#8E4322" },
    { icon: Trophy, label: "Programs finished", value: finished, bg: "#FBF1D6", fg: "#7A5B0C" },
    { icon: CalendarCheck, label: "Days showed up", value: days, bg: "#E4F0E8", fg: "#2F6248" },
  ];

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-4 text-[34px] leading-10">Progress</h1>

      <section className="mb-5 flex items-end gap-2 rounded-3xl bg-lilac-100 px-4 pt-4">
        <Pip size={80} mood={data.checks.length ? "cheer" : "happy"} className="-mb-1 shrink-0" />
        <div className="mb-5 flex-1">
          <PipSays>{data.checks.length ? `You've finished ${data.checks.length} task${data.checks.length === 1 ? "" : "s"} so far. Look at you go!` : "Your first finished card will show up here."}</PipSays>
        </div>
      </section>

      <div className="mb-7 grid grid-cols-2 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-3xl p-4" style={{ background: t.bg, color: t.fg }}>
            <t.icon size={20} strokeWidth={2.2} />
            <p className="mt-2 font-display text-[32px] leading-9 text-ink">{t.value}</p>
            <p className="text-[13px] font-bold">{t.label}</p>
          </div>
        ))}
      </div>

      {states.length > 0 && (
        <section className="mb-7">
          <h2 className="font-heading mb-3 text-[17px]">Your programs</h2>
          <div className="space-y-3">
            {states.map((s) => {
              const t = TINTS[s.program.tint];
              const Icon = habitIcon(s.program.icon);
              return (
                <Link key={s.enrollment.id} href={`/program/?id=${encodeURIComponent(s.program.id)}`} className="block rounded-3xl bg-white p-4 shadow-soft">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl" style={{ background: t.soft, color: t.accent }}><Icon size={18} /></span>
                    <span className="flex-1">
                      <span className="block font-bold">{s.program.title}</span>
                      <span className="block text-xs font-bold" style={{ color: t.ink }}>
                        {s.doneDays.size} of {s.length} done{s.enrollment.status === "left" ? " · left" : s.finished ? " · finished" : ` · day ${s.day}`}
                      </span>
                    </span>
                    <ChevronRight size={18} className="text-ink-faint" />
                  </div>
                  <div className="rounded-2xl p-2.5" style={{ background: t.soft }}>
                    <DayDots s={s} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="grid grid-cols-3 gap-3">
        {[
          { href: "/garden", label: "Garden", icon: Flower2, bg: "#E4F0E8", fg: "#2F6248" },
          { href: "/checkin", label: "Check-in", icon: NotebookPen, bg: "#FBF1D6", fg: "#7A5B0C" },
          { href: "/profile", label: "Profile", icon: User, bg: "#E4EEF8", fg: "#2D5784" },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="flex flex-col items-center gap-2 rounded-3xl py-4 text-sm font-bold transition active:scale-95" style={{ background: l.bg, color: l.fg }}>
            <l.icon size={22} />
            {l.label}
          </Link>
        ))}
      </section>
    </div>
  );
}
