"use client";

import { motion, useReducedMotion } from "framer-motion";

export type PipMood = "happy" | "wave" | "cheer" | "sleepy" | "think";

const BODY = "#34304F";
const BELLY = "#FFF9F0";
const BEAK = "#F4A35C";
const CHEEK = "#F6B7C8";

/**
 * Pip, Waddle's penguin buddy. Round, a little sleepy-eyed, wears a scarf
 * in the brand lilac (or a program's tint).
 */
export function Pip({ size = 96, mood = "happy", scarf = "#8C7CD6", className = "", bob = true }: { size?: number; mood?: PipMood; scarf?: string; className?: string; bob?: boolean }) {
  const reduce = useReducedMotion();
  const closed = mood === "cheer" || mood === "sleepy";
  const leftUp = mood === "cheer";
  const rightUp = mood === "cheer" || mood === "wave";

  return (
    <motion.svg
      width={size}
      height={size * 1.08}
      viewBox="0 0 120 130"
      className={className}
      aria-hidden
      animate={bob && !reduce ? { y: [0, -3, 0] } : undefined}
      transition={{ duration: mood === "sleepy" ? 3.2 : 2.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* shadow */}
      <ellipse cx="60" cy="125" rx="30" ry="4" fill="#26222F" opacity="0.08" />
      {/* feet */}
      <ellipse cx="46" cy="121" rx="11" ry="5.5" fill={BEAK} />
      <ellipse cx="74" cy="121" rx="11" ry="5.5" fill={BEAK} />
      {/* flippers */}
      <motion.ellipse
        cx="18" cy="78" rx="9" ry="22" fill={BODY}
        style={{ originX: "24px", originY: "62px" }}
        animate={{ rotate: leftUp ? 140 : 18 }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
      />
      <motion.ellipse
        cx="102" cy="78" rx="9" ry="22" fill={BODY}
        style={{ originX: "96px", originY: "62px" }}
        animate={rightUp && !reduce ? { rotate: mood === "wave" ? [-130, -150, -130] : -140 } : { rotate: rightUp ? -140 : -18 }}
        transition={mood === "wave" ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" } : { type: "spring", stiffness: 200, damping: 14 }}
      />
      {/* body */}
      <ellipse cx="60" cy="70" rx="44" ry="52" fill={BODY} />
      {/* tuft */}
      <path d="M57 19 Q60 9 66 14 Q61 15 62 20 Z" fill={BODY} />
      {/* belly */}
      <ellipse cx="60" cy="84" rx="31" ry="36" fill={BELLY} />
      {/* face mask */}
      <circle cx="47" cy="52" r="17" fill={BELLY} />
      <circle cx="73" cy="52" r="17" fill={BELLY} />
      <ellipse cx="60" cy="63" rx="26" ry="15" fill={BELLY} />
      {/* eyes */}
      {closed ? (
        <g stroke={BODY} strokeWidth="3" strokeLinecap="round" fill="none">
          {mood === "cheer" ? (
            <>
              <path d="M42 54 Q47 48 52 54" />
              <path d="M68 54 Q73 48 78 54" />
            </>
          ) : (
            <>
              <path d="M42 53 Q47 57 52 53" />
              <path d="M68 53 Q73 57 78 53" />
            </>
          )}
        </g>
      ) : (
        <g>
          <ellipse cx="47" cy="53" rx="4.4" ry="5" fill={BODY} />
          <ellipse cx="73" cy="53" rx="4.4" ry="5" fill={BODY} />
          <circle cx="48.6" cy="51.2" r="1.6" fill="#fff" />
          <circle cx="74.6" cy="51.2" r="1.6" fill="#fff" />
        </g>
      )}
      {/* cheeks */}
      <ellipse cx="37" cy="63" rx="5.5" ry="3.4" fill={CHEEK} opacity="0.85" />
      <ellipse cx="83" cy="63" rx="5.5" ry="3.4" fill={CHEEK} opacity="0.85" />
      {/* beak */}
      <path d="M53.5 61 Q60 57 66.5 61 Q62 68 60 68 Q58 68 53.5 61 Z" fill={BEAK} />
      {/* scarf */}
      <path d="M24 82 Q60 94 96 82 L97 91 Q60 104 23 91 Z" fill={scarf} />
      <path d="M74 92 L84 116 L74 114 L68 94 Z" fill={scarf} />
      <path d="M30 88 Q60 98 90 88" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" fill="none" strokeDasharray="3 5" />
      {/* extras */}
      {mood === "sleepy" && (
        <g fill={BODY} opacity="0.5" fontFamily="var(--font-sans)" fontWeight="800">
          <text x="92" y="22" fontSize="13">z</text>
          <text x="102" y="12" fontSize="9">z</text>
        </g>
      )}
      {mood === "think" && <circle cx="101" cy="22" r="4" fill={scarf} opacity="0.6" />}
      {mood === "cheer" && (
        <g fill="#F4C64E">
          <path d="M14 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
          <path d="M104 30 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" />
        </g>
      )}
    </motion.svg>
  );
}

/** A little speech bubble that sits next to Pip. */
export function PipSays({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl bg-white px-4 py-2.5 text-[15px] font-semibold leading-snug text-ink shadow-soft ${className}`}>
      <span className="absolute -left-1.5 top-5 h-3 w-3 rotate-45 bg-white" />
      <span className="relative">{children}</span>
    </div>
  );
}
