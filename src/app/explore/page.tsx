"use client";

import Link from "next/link";
import { Check, ChevronRight, PenLine, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { LIBRARY, TINTS } from "@/lib/programs";
import { habitIcon } from "@/lib/meta";
import type { Program } from "@/lib/types";
import { Pip } from "@/components/Pip";

export default function ExplorePage() {
  const { data } = useStore();
  const joined = new Set(data.enrollments.filter((e) => e.status === "active").map((e) => e.programId));

  return (
    <div className="mx-auto max-w-xl">
      <header className="mb-5">
        <h1 className="text-[34px] leading-10">Explore</h1>
        <p className="mt-1 text-ink-soft">Every program hides one task a day under a scratch card.</p>
      </header>

      <Link href="/programs/new/" className="relative mb-7 flex items-center gap-3 overflow-hidden rounded-3xl bg-[#FBF1D6] p-4 pr-3 transition active:scale-[0.99]">
        <Pip size={64} mood="think" scarf="#B58A1E" bob={false} className="-my-2 shrink-0" />
        <span className="flex-1">
          <span className="block text-[17px] font-bold">Make your own program</span>
          <span className="block text-sm text-[#7A5B0C]">Pick a length and write a task for each day.</span>
        </span>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#7A5B0C]"><Plus size={20} strokeWidth={2.4} /></span>
      </Link>

      {data.programs.length > 0 && (
        <section className="mb-7">
          <h2 className="font-heading mb-3 text-[17px]">Made by you</h2>
          <div className="space-y-3">
            {data.programs.map((p) => <ProgramRow key={p.id} p={p} joined={joined.has(p.id)} custom />)}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-heading mb-3 text-[17px]">Programs</h2>
        <div className="space-y-3">
          {LIBRARY.map((p) => <ProgramRow key={p.id} p={p} joined={joined.has(p.id)} />)}
        </div>
      </section>
    </div>
  );
}

function ProgramRow({ p, joined, custom }: { p: Program; joined: boolean; custom?: boolean }) {
  const t = TINTS[p.tint];
  const Icon = habitIcon(p.icon);
  return (
    <Link href={`/program/?id=${encodeURIComponent(p.id)}`} className="flex items-center gap-3 rounded-3xl bg-white p-3.5 shadow-soft transition active:scale-[0.99]">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl" style={{ background: t.soft, color: t.accent }}>
        <Icon size={24} strokeWidth={1.9} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-bold">{p.title}</span>
        <span className="block text-[13px] font-bold" style={{ color: t.ink }}>{p.tasks.length} days{custom && " · yours"}</span>
        <span className="line-clamp-1 block text-[13px] text-ink-soft">{p.description || "Your own day-by-day program."}</span>
      </span>
      {joined ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2.5 py-1 text-xs font-bold text-sage-700"><Check size={12} strokeWidth={3} />Joined</span>
      ) : custom ? (
        <PenLine size={16} className="text-ink-faint" />
      ) : (
        <ChevronRight size={18} className="text-ink-faint" />
      )}
    </Link>
  );
}
