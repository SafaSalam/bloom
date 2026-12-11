"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, ListChecks, Target, ChartNoAxesColumn, User, NotebookPen, Flower2, RotateCcw } from "lucide-react";
import { useStore } from "@/lib/store";
import { BloomLogo, Bloomie } from "./illustrations";
import { Onboarding } from "./Onboarding";
import { AuthScreen } from "./AuthScreen";
import { Button, cn } from "./ui";
import { Toasts } from "./Toasts";
import { QUOTES, hashString } from "@/lib/meta";

export const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/habits", label: "My Habits", short: "Habits", icon: ListChecks },
  { href: "/goals", label: "My Goals", short: "Goals", icon: Target },
  { href: "/progress", label: "Progress", icon: ChartNoAxesColumn },
  { href: "/profile", label: "Profile", icon: User },
];

function normalize(p: string | null) {
  if (!p) return "/";
  return p.length > 1 ? p.replace(/\/$/, "") : p;
}

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-cream">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-4">
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}>
          <Bloomie size={110} />
        </motion.div>
        <p className="font-display text-lg text-ink-soft">Watering your garden…</p>
      </motion.div>
    </div>
  );
}

function ErrorScreen() {
  const { error, auth, cloudAvailable } = useStore();
  return (
    <div className="grid min-h-dvh place-items-center bg-cream p-6 text-center">
      <div className="max-w-sm">
        <Bloomie size={110} mood="sleepy" className="mx-auto" />
        <h1 className="mt-4 text-2xl font-semibold">We couldn&apos;t reach your garden</h1>
        <p className="mt-2 text-ink-soft">That&apos;s okay — it happens. Check your connection and try again.</p>
        {error && <p className="mt-3 rounded-2xl bg-pink-soft px-4 py-2 text-xs text-[#9c3d66]">{error}</p>}
        <div className="mt-6 flex flex-col gap-2">
          <Button icon={RotateCcw} onClick={auth.retry}>Try again</Button>
          {cloudAvailable && <Button variant="ghost" onClick={auth.useThisDeviceOnly}>Use Bloom offline on this device</Button>}
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { status, data, today } = useStore();
  const pathname = normalize(usePathname());

  if (status === "loading") return <Splash />;
  if (status === "auth") return <><AuthScreen /><Toasts /></>;
  if (status === "error") return <ErrorScreen />;
  if (!data.profile?.onboarded) return <><Onboarding /><Toasts /></>;

  const quote = QUOTES[hashString(today) % QUOTES.length];

  return (
    <div className="min-h-dvh">
      {/* Desktop / tablet sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-cream/80 px-5 py-7 backdrop-blur md:flex">
        <Link href="/" className="mb-9 flex items-center gap-2.5 px-2">
          <BloomLogo size={38} />
          <span className="font-display text-2xl font-semibold">Bloom</span>
        </Link>
        <nav className="flex flex-col gap-1" aria-label="Main">
          {NAV.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "relative flex items-center gap-3 rounded-2xl px-4 py-3 font-bold transition",
                  active ? "text-ink" : "text-ink-soft hover:bg-lavender-soft hover:text-ink",
                )}
              >
                {active && <motion.span layoutId="side-active" className="absolute inset-0 rounded-2xl bg-lavender" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <n.icon size={20} strokeWidth={2.3} className="relative" />
                <span className="relative">{n.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 flex flex-col gap-1 border-t border-line pt-5">
          <Link href="/checkin" className={cn("flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-bold transition hover:bg-pink-soft", pathname.startsWith("/checkin") ? "bg-pink text-ink" : "text-ink-soft")}>
            <NotebookPen size={18} /> Daily check-in
          </Link>
          {data.profile.gardenEnabled && (
            <Link href="/garden" className={cn("flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-bold transition hover:bg-mint-soft", pathname.startsWith("/garden") ? "bg-mint text-ink" : "text-ink-soft")}>
              <Flower2 size={18} /> My garden
            </Link>
          )}
        </div>
        <div className="mt-auto rounded-[22px] bg-butter-soft p-4">
          <Bloomie size={54} mood="wave" />
          <p className="mt-2 font-display text-[15px] leading-snug">&ldquo;{quote}&rdquo;</p>
        </div>
      </aside>

      <main className="md:pl-[248px]">
        <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="safe-top mx-auto w-full max-w-5xl px-5 pt-6 pb-32 sm:px-8 md:pt-10 md:pb-16"
          >
            {children}
        </motion.div>
      </main>

      {/* Mobile bottom navigation */}
      <nav aria-label="Main" className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/90 backdrop-blur-md md:hidden">
        <ul className="mx-auto flex max-w-lg items-stretch justify-around px-2 pt-1.5 pb-1.5">
          {NAV.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
            return (
              <li key={n.href} className="flex-1">
                <Link href={n.href} className="relative flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-bold" aria-current={active ? "page" : undefined}>
                  <span className="relative grid h-8 w-14 place-items-center">
                    {active && <motion.span layoutId="tab-active" className="absolute inset-0 rounded-full bg-lavender" transition={{ type: "spring", stiffness: 450, damping: 32 }} />}
                    <n.icon size={20} strokeWidth={active ? 2.5 : 2.1} className={cn("relative", active ? "text-ink" : "text-ink-faint")} />
                  </span>
                  <span className={active ? "text-ink" : "text-ink-faint"}>{n.short ?? n.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Toasts />
    </div>
  );
}
