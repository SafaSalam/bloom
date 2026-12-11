"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Star as StarIcon, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { celebrateTap } from "@/lib/haptics";
import { CheckCircle, cn } from "./ui";

export const MAX_PRIORITIES = 3;

export function Priorities({ date }: { date: string }) {
  const { data, actions, toast } = useStore();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const list = data.priorities.filter((p) => p.date === date).sort((a, b) => a.position - b.position);
  const full = list.length >= MAX_PRIORITIES;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return setError("Write a small, clear task.");
    if (t.length > 140) return setError("Keep it short and sweet (under 140 characters).");
    if (full) return setError("Three is plenty for one day 💛");
    actions.addPriority(t, date);
    setText("");
    setError(null);
  };

  return (
    <div className="rounded-[22px] bg-white p-5 shadow-soft">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-butter"><StarIcon size={16} className="text-[#b8891a]" /></span>
          Today&apos;s priorities
        </h2>
        <span className="text-xs font-bold text-ink-faint">{list.length}/{MAX_PRIORITIES}</span>
      </div>
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {list.map((p, i) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="group flex items-center gap-3 rounded-2xl bg-cream px-3 py-2.5"
            >
              <CheckCircle
                size={28}
                checked={p.done}
                color="#F2CF6B"
                label={p.done ? `Mark “${p.title}” as not done` : `Complete “${p.title}”`}
                onClick={() => {
                  const nowDone = actions.updatePriority(p.id, { done: !p.done });
                  if (nowDone) {
                    void celebrateTap();
                    if (list.filter((x) => x.done).length + 1 === list.length) toast("All priorities done. What a day!", "⭐");
                  }
                }}
              />
              <span className={cn("flex-1 text-[15px] font-semibold transition", p.done && "text-ink-faint line-through decoration-2")}>
                <span className="mr-1.5 text-ink-faint">{i + 1}.</span>{p.title}
              </span>
              <button aria-label={`Remove “${p.title}”`} onClick={() => actions.deletePriority(p.id)} className="grid h-8 w-8 place-items-center rounded-full text-ink-faint opacity-60 transition hover:bg-pink-soft hover:text-ink group-hover:opacity-100 cursor-pointer">
                <X size={15} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!full ? (
        <form onSubmit={add} className="mt-2">
          <div className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-line px-3 py-1.5 focus-within:border-plum">
            <Plus size={18} className="text-ink-faint" />
            <input
              value={text}
              onChange={(e) => { setText(e.target.value); setError(null); }}
              placeholder={list.length === 0 ? "e.g. Apply to two freelance projects" : "Add another priority"}
              className="h-9 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-faint"
              aria-label="New priority"
              maxLength={160}
            />
            {text.trim() && <button type="submit" className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-cream cursor-pointer">Add</button>}
          </div>
          {error && <p role="alert" className="mt-1.5 text-xs font-semibold text-[#c25584]">{error}</p>}
        </form>
      ) : (
        <p className="mt-3 text-center text-xs font-semibold text-ink-faint">Three priorities is the sweet spot. Focus is a superpower ✨</p>
      )}
    </div>
  );
}
