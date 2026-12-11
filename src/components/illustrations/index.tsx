/* Hand-made pastel illustrations for Bloom. Pure SVG, no assets needed. */
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

/** Bloomie — a little sprout friend who cheers you on. */
export function Bloomie({ size = 96, mood = "happy", ...p }: P & { mood?: "happy" | "proud" | "sleepy" | "wave" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" {...p}>
      {/* leaves */}
      <path d="M60 30c-3-12-14-20-27-18 1 13 12 22 27 18Z" fill="#B9E2CC" stroke="#7FBF9F" strokeWidth="2" />
      <path d="M61 30c4-13 16-20 29-17-2 13-14 21-29 17Z" fill="#CDEBDA" stroke="#7FBF9F" strokeWidth="2" />
      <path d="M60 31v10" stroke="#7FBF9F" strokeWidth="3" strokeLinecap="round" />
      {/* body */}
      <ellipse cx="60" cy="74" rx="36" ry="34" fill="#FBEDF3" stroke="#E9B6CC" strokeWidth="2.5" />
      {/* cheeks */}
      <ellipse cx="40" cy="82" rx="7" ry="4.5" fill="#F7C4D8" />
      <ellipse cx="80" cy="82" rx="7" ry="4.5" fill="#F7C4D8" />
      {/* eyes */}
      {mood === "sleepy" ? (
        <>
          <path d="M43 72c3 3 7 3 10 0" stroke="#373447" strokeWidth="3" strokeLinecap="round" />
          <path d="M67 72c3 3 7 3 10 0" stroke="#373447" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : mood === "proud" ? (
        <>
          <path d="M43 74c3-4 7-4 10 0" stroke="#373447" strokeWidth="3" strokeLinecap="round" />
          <path d="M67 74c3-4 7-4 10 0" stroke="#373447" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="48" cy="72" rx="4" ry="5" fill="#373447" />
          <ellipse cx="72" cy="72" rx="4" ry="5" fill="#373447" />
          <circle cx="49.5" cy="70" r="1.4" fill="#fff" />
          <circle cx="73.5" cy="70" r="1.4" fill="#fff" />
        </>
      )}
      {/* mouth */}
      <path d="M54 84c3 4 9 4 12 0" stroke="#373447" strokeWidth="2.6" strokeLinecap="round" />
      {mood === "wave" && (
        <path d="M95 62c6-4 9-10 8-16" stroke="#E9B6CC" strokeWidth="5" strokeLinecap="round" />
      )}
      {/* little feet */}
      <ellipse cx="46" cy="107" rx="8" ry="4" fill="#F2C9DA" />
      <ellipse cx="74" cy="107" rx="8" ry="4" fill="#F2C9DA" />
    </svg>
  );
}

export function Cloud({ size = 80, ...p }: P) {
  return (
    <svg width={size} height={size * 0.55} viewBox="0 0 100 55" fill="none" {...p}>
      <path
        d="M22 50c-10 0-17-7-17-15 0-9 8-15 17-14 2-10 11-17 22-17 10 0 18 6 21 14 2-1 5-2 8-2 10 0 18 8 18 17 0 10-8 17-17 17H22Z"
        fill="#fff" stroke="#E7E1F6" strokeWidth="2"
      />
    </svg>
  );
}

export function Star({ size = 20, color = "#FFE08A", ...p }: P & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...p}>
      <path
        d="M12 2.5c.6 0 1 .4 1.2.9l1.8 4.4 4.7.4c1.1.1 1.5 1.4.7 2.1l-3.6 3.1 1.1 4.6c.3 1.1-.9 1.9-1.8 1.3L12 16.8l-4.1 2.5c-.9.6-2.1-.2-1.8-1.3l1.1-4.6-3.6-3.1c-.8-.7-.4-2 .7-2.1l4.7-.4 1.8-4.4c.2-.5.6-.9 1.2-.9Z"
        fill={color} stroke="#E9C45A" strokeWidth="1.2" strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sparkle({ size = 16, color = "#A99BD8", ...p }: P & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
      <path d="M12 0c1 6 6 11 12 12-6 1-11 6-12 12-1-6-6-11-12-12C6 11 11 6 12 0Z" fill={color} />
    </svg>
  );
}

const PETALS = ["#F7C4D8", "#DCD6F7", "#FFE08A", "#F9B9A7", "#C9B8F0", "#FFD1E3"];

/** A small flower. variant picks the petal style, hue the colour. */
export function Flower({ size = 32, variant = 0, hue = 0, ...p }: P & { variant?: number; hue?: number }) {
  const petal = PETALS[hue % PETALS.length];
  const v = variant % 3;
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 40 60" fill="none" {...p}>
      <path d="M20 58V26" stroke="#8CC9A8" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 46c-6 0-10-4-11-9 6 0 10 3 11 9Z" fill="#B9E2CC" />
      <path d="M20 40c5-1 9-4 10-9-6 0-9 3-10 9Z" fill="#CDEBDA" />
      {v === 0 && (
        <g>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="20" cy="12" rx="6" ry="8.5" fill={petal} transform={`rotate(${r} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="5" fill="#FFE9A8" stroke="#F2CF6B" strokeWidth="1" />
        </g>
      )}
      {v === 1 && (
        <g>
          <path d="M11 14c0 9 4 14 9 14s9-5 9-14l-4.5 4L20 10l-4.5 8L11 14Z" fill={petal} stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
        </g>
      )}
      {v === 2 && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
            <ellipse key={r} cx="20" cy="13" rx="3.2" ry="7" fill="#fff" stroke={petal} strokeWidth="1.2" transform={`rotate(${r} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="4.5" fill="#FFE08A" />
        </g>
      )}
    </svg>
  );
}

/** Bigger plants that grow from good weeks & milestones. */
export function Plant({ size = 60, variant = 0, ...p }: P & { variant?: number }) {
  const v = variant % 4;
  if (v === 0)
    return (
      <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
        <path d="M18 42h24l-3 15H21l-3-15Z" fill="#F7DCE8" stroke="#E9B6CC" strokeWidth="1.5" />
        <rect x="16" y="39" width="28" height="5" rx="2.5" fill="#F2C9DA" />
        <path d="M30 39V18" stroke="#7FBF9F" strokeWidth="2.5" />
        <path d="M30 28c-8-1-13-7-13-14 8 1 13 6 13 14Z" fill="#B9E2CC" stroke="#7FBF9F" strokeWidth="1.2" />
        <path d="M30 23c7-1 12-6 12-13-7 1-12 5-12 13Z" fill="#CDEBDA" stroke="#7FBF9F" strokeWidth="1.2" />
        <path d="M30 35c6 0 10-4 11-9-6 0-10 3-11 9Z" fill="#B9E2CC" stroke="#7FBF9F" strokeWidth="1.2" />
      </svg>
    );
  if (v === 1)
    return (
      <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
        <ellipse cx="30" cy="40" rx="22" ry="16" fill="#CDEBDA" stroke="#8CC9A8" strokeWidth="1.5" />
        <ellipse cx="20" cy="33" rx="11" ry="10" fill="#B9E2CC" />
        <ellipse cx="38" cy="30" rx="12" ry="11" fill="#C4E6D3" />
        {[[18, 34], [32, 28], [42, 38], [26, 44], [36, 46]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.6" fill={["#F7C4D8", "#FFE08A", "#DCD6F7"][i % 3]} />
        ))}
      </svg>
    );
  if (v === 2)
    return (
      <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
        <path d="M30 58V22" stroke="#8CC9A8" strokeWidth="3" strokeLinecap="round" />
        <path d="M30 44c-8 0-12-5-13-11 8 0 12 5 13 11Z" fill="#B9E2CC" />
        <path d="M30 38c7 0 11-5 12-11-7 0-11 4-12 11Z" fill="#CDEBDA" />
        {Array.from({ length: 12 }).map((_, i) => (
          <ellipse key={i} cx="30" cy="8" rx="3.5" ry="7" fill="#FFE08A" stroke="#F2CF6B" strokeWidth=".8" transform={`rotate(${i * 30} 30 16)`} />
        ))}
        <circle cx="30" cy="16" r="6" fill="#C9A26B" />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
      <rect x="27" y="34" width="6" height="24" rx="3" fill="#D9B99B" />
      <circle cx="30" cy="24" r="17" fill="#CDEBDA" stroke="#8CC9A8" strokeWidth="1.5" />
      <circle cx="21" cy="20" r="2.6" fill="#F7C4D8" />
      <circle cx="35" cy="16" r="2.6" fill="#F7C4D8" />
      <circle cx="38" cy="28" r="2.6" fill="#F7C4D8" />
      <circle cx="26" cy="30" r="2.6" fill="#F7C4D8" />
    </svg>
  );
}

/** Decorations unlocked by consistency. */
export function Decoration({ kind, size = 56, ...p }: P & { kind: string }) {
  switch (kind) {
    case "watering-can":
      return (
        <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
          <path d="M14 24h26v24a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V24Z" fill="#DCD6F7" stroke="#A99BD8" strokeWidth="1.5" />
          <path d="M40 30l14-10" stroke="#A99BD8" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 24c0-8 14-8 14 0" stroke="#A99BD8" strokeWidth="3" fill="none" />
          <circle cx="56" cy="22" r="1.5" fill="#9ED3F2" /><circle cx="57" cy="27" r="1.5" fill="#9ED3F2" />
        </svg>
      );
    case "butterfly":
      return (
        <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
          <path d="M30 30C22 14 8 16 10 28c1 8 12 8 20 2Z" fill="#F7C4D8" stroke="#E9A6C4" strokeWidth="1.2" />
          <path d="M30 30c8-16 22-14 20-2-1 8-12 8-20 2Z" fill="#DCD6F7" stroke="#B9AEE6" strokeWidth="1.2" />
          <path d="M30 30c-6 4-12 12-8 16 3 2 7-6 8-16Z" fill="#FFE08A" />
          <path d="M30 30c6 4 12 12 8 16-3 2-7-6-8-16Z" fill="#FFE08A" />
          <rect x="28.5" y="22" width="3" height="20" rx="1.5" fill="#373447" />
          <path d="M30 22c-2-4-4-6-6-6M30 22c2-4 4-6 6-6" stroke="#373447" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "lantern":
      return (
        <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
          <path d="M30 4v8" stroke="#6F6A85" strokeWidth="2" />
          <rect x="20" y="12" width="20" height="5" rx="2" fill="#A99BD8" />
          <rect x="18" y="17" width="24" height="28" rx="8" fill="#FFF0C2" stroke="#F2CF6B" strokeWidth="1.5" />
          <ellipse cx="30" cy="31" rx="6" ry="8" fill="#FFE08A" />
          <rect x="22" y="45" width="16" height="5" rx="2" fill="#A99BD8" />
        </svg>
      );
    case "birdhouse":
      return (
        <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
          <rect x="28" y="38" width="4" height="20" fill="#D9B99B" />
          <path d="M14 22 30 8l16 14" fill="#F7C4D8" stroke="#E9A6C4" strokeWidth="2" strokeLinejoin="round" />
          <rect x="17" y="20" width="26" height="20" rx="3" fill="#FFF0C2" stroke="#F2CF6B" strokeWidth="1.5" />
          <circle cx="30" cy="29" r="4.5" fill="#6F6A85" />
          <circle cx="44" cy="14" r="4" fill="#9ED3F2" /><path d="M47 14l3 1-3 1" fill="#F2CF6B" /><circle cx="45" cy="13" r=".8" fill="#373447" />
        </svg>
      );
    case "bench":
      return (
        <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
          <rect x="8" y="22" width="44" height="6" rx="3" fill="#E8C9A8" />
          <rect x="8" y="31" width="44" height="6" rx="3" fill="#E8C9A8" />
          <rect x="6" y="38" width="48" height="5" rx="2.5" fill="#D9B99B" />
          <rect x="12" y="43" width="4" height="12" rx="2" fill="#A99BD8" />
          <rect x="44" y="43" width="4" height="12" rx="2" fill="#A99BD8" />
        </svg>
      );
    case "pond":
      return (
        <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
          <ellipse cx="30" cy="40" rx="26" ry="12" fill="#CFE9F7" stroke="#9ED3F2" strokeWidth="1.5" />
          <ellipse cx="22" cy="40" rx="6" ry="3" fill="#B9E2CC" />
          <circle cx="24" cy="38" r="2.5" fill="#F7C4D8" />
          <path d="M36 38c3-2 6-2 9 0" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "rainbow":
      return (
        <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
          {["#F7C4D8", "#FFE08A", "#CDEBDA", "#DCD6F7"].map((c, i) => (
            <path key={c} d={`M${6 + i * 5} 46a${24 - i * 5} ${24 - i * 5} 0 0 1 ${48 - i * 10} 0`} stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" />
          ))}
          <ellipse cx="8" cy="47" rx="7" ry="4" fill="#fff" /><ellipse cx="52" cy="47" rx="7" ry="4" fill="#fff" />
        </svg>
      );
    case "sun":
      return (
        <svg width={size} height={size} viewBox="0 0 60 60" fill="none" {...p}>
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x="28.5" y="3" width="3" height="9" rx="1.5" fill="#FFD66B" transform={`rotate(${i * 45} 30 30)`} />
          ))}
          <circle cx="30" cy="30" r="14" fill="#FFE08A" stroke="#F2CF6B" strokeWidth="1.5" />
          <circle cx="25" cy="29" r="1.6" fill="#373447" /><circle cx="35" cy="29" r="1.6" fill="#373447" />
          <path d="M26 34c2 2 6 2 8 0" stroke="#373447" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return <Sparkle size={size / 2} {...p} />;
  }
}

export function Sun({ size = 64, ...p }: P) {
  return <Decoration kind="sun" size={size} {...p} />;
}

export function Moon({ size = 48, ...p }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" {...p}>
      <path d="M32 6a18 18 0 1 0 10 28A16 16 0 0 1 32 6Z" fill="#FFF0C2" stroke="#F2CF6B" strokeWidth="1.5" />
      <circle cx="22" cy="26" r="1.6" fill="#373447" />
      <path d="M17 31c2 1.5 4 1.5 6 0" stroke="#373447" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Empty-state friendly scene: a pot with a tiny sprout */
export function Seedling({ size = 120, ...p }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" {...p}>
      <ellipse cx="60" cy="108" rx="40" ry="6" fill="#EFE9E0" />
      <path d="M36 70h48l-6 36H42l-6-36Z" fill="#F7DCE8" stroke="#E9B6CC" strokeWidth="2" />
      <rect x="32" y="64" width="56" height="10" rx="5" fill="#F2C9DA" />
      <path d="M60 64V44" stroke="#7FBF9F" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 50c-10 0-16-6-17-14 10 0 16 6 17 14Z" fill="#B9E2CC" stroke="#7FBF9F" strokeWidth="1.5" />
      <path d="M60 46c9-1 15-7 15-15-9 1-15 6-15 15Z" fill="#CDEBDA" stroke="#7FBF9F" strokeWidth="1.5" />
      <circle cx="52" cy="88" r="2.2" fill="#373447" /><circle cx="68" cy="88" r="2.2" fill="#373447" />
      <path d="M56 94c2 2 6 2 8 0" stroke="#373447" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="46" cy="93" rx="4" ry="2.4" fill="#F7C4D8" /><ellipse cx="74" cy="93" rx="4" ry="2.4" fill="#F7C4D8" />
      <Sparkle x="88" y="30" size={12} color="#FFE08A" />
      <Sparkle x="22" y="40" size={9} color="#A99BD8" />
    </svg>
  );
}

/** Logo mark */
export function BloomLogo({ size = 36, ...p }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" {...p}>
      <rect width="48" height="48" rx="14" fill="#DCD6F7" />
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="24" cy="15" rx="6" ry="8.5" fill="#FBEDF3" stroke="#E9B6CC" strokeWidth="1.2" transform={`rotate(${r} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="6" fill="#FFE08A" stroke="#F2CF6B" strokeWidth="1.2" />
    </svg>
  );
}
