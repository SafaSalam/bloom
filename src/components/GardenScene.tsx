"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { GardenProgress } from "@/lib/types";
import { hashString } from "@/lib/meta";
import { Bloomie, Cloud, Decoration, Flower, Plant, Sparkle } from "./illustrations";
import { cn } from "./ui";

/** Fixed, pleasant spots for each decoration (percent of the scene) */
const DECOR_SLOTS: Record<string, { x: number; y: number; s: number; sky?: boolean }> = {
  sun: { x: 82, y: 6, s: 64, sky: true },
  rainbow: { x: 8, y: 4, s: 80, sky: true },
  butterfly: { x: 58, y: 22, s: 34, sky: true },
  "watering-can": { x: 6, y: 70, s: 46 },
  lantern: { x: 88, y: 56, s: 48 },
  birdhouse: { x: 72, y: 40, s: 60 },
  bench: { x: 40, y: 66, s: 62 },
  pond: { x: 20, y: 74, s: 74 },
};

export function GardenScene({ garden, compact = false, className }: { garden: GardenProgress; compact?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const maxFlowers = compact ? 16 : 48;
  const maxPlants = compact ? 4 : 12;
  const flowers = Math.min(garden.flowers, maxFlowers);
  const plants = Math.min(garden.plants, maxPlants);

  // deterministic positions on the ground band
  const spot = (i: number, salt: string, top: number, height: number) => {
    const h = hashString(salt + i);
    return { x: 4 + (h % 88), y: top + ((h >> 8) % height) };
  };

  return (
    <div className={cn("relative overflow-hidden rounded-[22px] bg-[#EEF0FB]", compact ? "h-44" : "h-[420px] sm:h-[480px]", className)}>
      {/* sky */}
      <motion.div className="absolute left-[6%] top-[8%]" animate={reduce ? undefined : { x: [0, 18, 0] }} transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}>
        <Cloud size={compact ? 70 : 120} />
      </motion.div>
      <motion.div className="absolute right-[18%] top-[16%]" animate={reduce ? undefined : { x: [0, -14, 0] }} transition={{ repeat: Infinity, duration: 22, ease: "easeInOut" }}>
        <Cloud size={compact ? 50 : 90} />
      </motion.div>
      <Sparkle size={12} color="#FFE08A" className="absolute left-[40%] top-[10%]" />
      <Sparkle size={9} className="absolute left-[70%] top-[30%]" />

      {/* ground */}
      <div className="absolute inset-x-[-10%] bottom-0 h-[58%] rounded-t-[50%] bg-[#D8EEE3]" />
      <div className="absolute inset-x-[-5%] bottom-0 h-[44%] rounded-t-[45%] bg-[#CBE7D8]" />

      {/* decorations */}
      {garden.decorations.map((k) => {
        const s = DECOR_SLOTS[k];
        if (!s) return null;
        if (compact && !s.sky && k !== "bench" && k !== "pond") return null;
        const size = compact ? s.s * 0.6 : s.s;
        return (
          <motion.div
            key={k}
            className="absolute"
            style={{ left: `${s.x}%`, top: `${s.y + (s.sky ? 0 : compact ? 6 : 0)}%` }}
            initial={{ scale: 0 }}
            animate={k === "butterfly" && !reduce ? { scale: 1, y: [0, -8, 0], x: [0, 10, 0] } : { scale: 1 }}
            transition={k === "butterfly" ? { repeat: Infinity, duration: 5 } : { type: "spring", stiffness: 200, damping: 14 }}
          >
            <Decoration kind={k} size={size} />
          </motion.div>
        );
      })}

      {/* plants (behind flowers) */}
      {Array.from({ length: plants }).map((_, i) => {
        const p = spot(i, "plant", compact ? 52 : 46, compact ? 18 : 22);
        return (
          <motion.div key={`p${i}`} className="absolute" style={{ left: `${p.x}%`, top: `${p.y}%` }} initial={{ scale: 0, y: 10 }} animate={{ scale: 1, y: 0 }} transition={{ delay: i * 0.03, type: "spring", stiffness: 180, damping: 14 }}>
            <Plant size={compact ? 40 : 62} variant={hashString("pv" + i)} />
          </motion.div>
        );
      })}

      {/* flowers */}
      {Array.from({ length: flowers }).map((_, i) => {
        const p = spot(i, "flower", compact ? 62 : 58, compact ? 24 : 30);
        const h = hashString("fv" + i);
        return (
          <motion.div
            key={`f${i}`}
            className="absolute origin-bottom"
            style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: Math.round(p.y) }}
            initial={{ scale: 0 }}
            animate={reduce ? { scale: 1 } : { scale: 1, rotate: [0, 3, -3, 0] }}
            transition={{ scale: { delay: Math.min(i * 0.02, 0.6), type: "spring", stiffness: 260, damping: 15 }, rotate: { repeat: Infinity, duration: 4 + (h % 3), delay: (h % 10) / 5 } }}
          >
            <Flower size={compact ? 18 : 24 + (h % 3) * 4} variant={h} hue={h >> 3} />
          </motion.div>
        );
      })}

      {/* the little gardener */}
      <div className="absolute bottom-3 right-4" style={{ zIndex: 200 }}>
        <Bloomie size={compact ? 52 : 84} mood={garden.flowers > 0 ? "happy" : "sleepy"} />
      </div>

      {garden.flowers === 0 && (
        <p className="absolute inset-x-0 top-1/2 text-center font-display text-ink-soft">Your first flower is one habit away 🌱</p>
      )}
    </div>
  );
}
