"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { cn } from "./ui";

export function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-8" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            onClick={() => dismissToast(t.id)}
            className={cn(
              "pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-full px-5 py-3 text-sm font-bold shadow-lift cursor-pointer",
              t.tone === "error" ? "bg-pink text-blush-700" : "bg-white text-ink ring-2 ring-lilac-200",
            )}
          >
            {t.emoji && <span className="text-base">{t.emoji}</span>}
            {t.message}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
