"use client";

import Link from "next/link";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { useStore } from "@/lib/store";
import { DECORATIONS, gardenLevel, gardenStats } from "@/lib/garden";
import { GardenScene } from "@/components/GardenScene";
import { Decoration, Flower, Plant } from "@/components/illustrations";
import { EmptyState, PageHeader, ProgressBar, cn } from "@/components/ui";

export default function GardenPage() {
  const { data, actions } = useStore();
  const g = data.garden;
  const unseen = g ? g.decorations.filter((k) => !g.seen.includes(k)) : [];

  useEffect(() => {
    if (unseen.length) {
      const t = setTimeout(() => actions.markGardenSeen(unseen), 2500);
      return () => clearTimeout(t);
    }
  }, [unseen.join(), actions]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data.profile?.gardenEnabled) {
    return (
      <div>
        <PageHeader title="Consistency garden" />
        <EmptyState title="The garden is resting" message="You turned the garden off. You can switch it back on any time in Profile." action={<Link href="/profile" className="font-bold text-plum-deep underline">Go to Profile</Link>} />
      </div>
    );
  }
  if (!g) return null;

  const level = gardenLevel(g);
  const s = gardenStats(data);

  return (
    <div>
      <PageHeader title="Your consistency garden" subtitle="Every habit you complete plants a flower. Nothing here ever wilts." />

      <GardenScene garden={g} />

      <div className="mt-5 rounded-[22px] bg-white p-5 shadow-soft">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-display text-xl font-medium">{level.name}</p>
          {level.nextName && <p className="text-sm font-semibold text-ink-soft">Next: {level.nextName}</p>}
        </div>
        <ProgressBar value={level.progress} color="bg-[#8FCFB0]" className="mt-3 bg-mint-soft" />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-[22px] bg-pink-soft p-4">
          <Flower size={30} hue={0} />
          <div><p className="font-display text-2xl font-semibold leading-none">{g.flowers}</p><p className="text-sm text-ink-soft">flowers · 1 per habit done</p></div>
        </div>
        <div className="flex items-center gap-3 rounded-[22px] bg-mint-soft p-4">
          <Plant size={44} />
          <div><p className="font-display text-2xl font-semibold leading-none">{g.plants}</p><p className="text-sm text-ink-soft">plants · good weeks ({s.goodWeeks}) + milestones ({s.milestonesDone})</p></div>
        </div>
        <div className="flex items-center gap-3 rounded-[22px] bg-butter-soft p-4">
          <Decoration kind="butterfly" size={40} />
          <div><p className="font-display text-2xl font-semibold leading-none">{g.decorations.length}/{DECORATIONS.length}</p><p className="text-sm text-ink-soft">treasures found</p></div>
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold">Garden treasures</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {DECORATIONS.map((d, i) => {
          const has = g.decorations.includes(d.key);
          const isNew = unseen.includes(d.key);
          return (
            <motion.div
              key={d.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={cn("relative flex flex-col items-center rounded-[22px] p-4 text-center", has ? "bg-white shadow-soft" : "border-2 border-dashed border-line")}
            >
              {isNew && <span className="absolute right-2 top-2 rounded-full bg-pink px-2 py-0.5 text-[10px] font-extrabold">NEW</span>}
              <div className={cn(!has && "opacity-30 grayscale")}><Decoration kind={d.key} size={52} /></div>
              <p className="mt-2 text-sm font-bold">{d.label}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-soft">{!has && <Lock size={10} />}{d.hint}</p>
            </motion.div>
          );
        })}
      </div>
      <p className="mt-8 text-center text-sm text-ink-faint">Missing a day never takes anything away. Your garden only grows. 🌷</p>
    </div>
  );
}
