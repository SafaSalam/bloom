"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { celebrateTap } from "@/lib/haptics";

/**
 * A scratch-off card. A lilac foil covers the children; drag a finger
 * (or mouse) across it to scratch it away. Once about half is cleared the
 * foil fades and `onReveal` fires. Keyboard users can press the card's
 * "Reveal" button instead.
 */
export function ScratchCard({
  revealed,
  onReveal,
  foil = "#DCD6F7",
  label = "Scratch to reveal",
  accent = "#6A5ABD",
  labelColor = "#4B3D96",
  children,
  className = "",
}: {
  revealed: boolean;
  onReveal: () => void;
  foil?: string;
  label?: string;
  accent?: string;
  labelColor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const scratched = useRef(false);
  const size = useRef({ w: 0, h: 0 });
  const [cleared, setCleared] = useState(false);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = wrap.getBoundingClientRect();
    if (!width || !height) return;
    size.current = { w: Math.round(width), h: Math.round(height) };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    // the one brand foil: flat lilac with a fine white speckle
    ctx.fillStyle = foil;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const count = Math.round((width * height) / 420);
    const cx = width / 2;
    const cy = height / 2 - 12;
    for (let i = 0; i < count; i++) {
      const x = rnd() * width;
      const y = rnd() * height;
      const r = 0.6 + rnd() * 1.1;
      if (Math.hypot(x - cx, (y - cy - 10) * 1.4) < 62) continue; // keep the mark clear
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // the Bloom flower mark
    const small = height < 140;
    const k = small ? 0.8 : 1;
    ctx.fillStyle = accent;
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(ang) * 9 * k, cy + Math.sin(ang) * 9 * k, 7 * k, 9.5 * k, ang + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = foil;
    ctx.beginPath();
    ctx.arc(cx, cy, 5 * k, 0, Math.PI * 2);
    ctx.fill();
    // label
    ctx.fillStyle = labelColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 13px "Manrope Variable", system-ui, sans-serif`;
    ctx.fillText(label, cx, cy + 34 * k);
  }, [foil, label, accent, labelColor]);

  useEffect(() => {
    if (revealed) return;
    setCleared(false);
    scratched.current = false;
    paint();
    const wrap = wrapRef.current;
    if (!wrap) return;
    // Repaint only when the card really changes size — never mid-scratch.
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      if (w === size.current.w && h === size.current.h) return;
      if (!scratched.current) paint();
    });
    ro.observe(wrap);
    // repaint once the display font is ready so the label uses it
    document.fonts?.ready.then(() => !scratched.current && paint()).catch(() => {});
    return () => ro.disconnect();
  }, [revealed, paint]);

  const clearedRatio = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return 0;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++;
      if (data[i] < 40) clear++;
    }
    return total ? clear / total : 0;
  };

  const finish = () => {
    if (cleared) return;
    setCleared(true);
    void celebrateTap();
    setTimeout(onReveal, 280);
  };

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    scratched.current = true;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 34;
    ctx.beginPath();
    const from = last.current ?? { x, y };
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    last.current = { x, y };
    if (++moves.current % 6 === 0 && clearedRatio() > 0.45) finish();
  };

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      {children}
      <AnimatePresence>
        {!revealed && (
          <motion.div
            key="foil"
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: cleared ? 0 : 1, scale: cleared ? 1.04 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            <canvas
              ref={canvasRef}
              aria-hidden
              className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
              onPointerDown={(e) => {
                drawing.current = true;
                last.current = null;
                e.currentTarget.setPointerCapture(e.pointerId);
                scratch(e);
              }}
              onPointerMove={(e) => {
                // also start scratching when a pressed swipe slides onto the card
                if (!drawing.current && e.buttons & 1) {
                  drawing.current = true;
                  last.current = null;
                }
                if (drawing.current) scratch(e);
              }}
              onPointerUp={() => {
                drawing.current = false;
                last.current = null;
                if (clearedRatio() > 0.45) finish();
              }}
              onPointerCancel={() => (drawing.current = false)}
            />
            <button
              type="button"
              onClick={finish}
              className="sr-only focus:not-sr-only focus:absolute focus:bottom-2 focus:right-2 focus:rounded-full focus:bg-white focus:px-3 focus:py-1 focus:text-xs focus:font-bold"
            >
              Reveal
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
