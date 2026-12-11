"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Smartphone } from "lucide-react";
import { useStore } from "@/lib/store";
import { Bloomie, Cloud, Flower, Sparkle } from "./illustrations";
import { Button, Field, Input, cn } from "./ui";

export function AuthScreen() {
  const { auth } = useStore();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");
    if (password.length < 6) return setError("Your password needs at least 6 characters.");
    if (mode === "signup" && !name.trim()) return setError("Tell us your first name 🌸");
    setBusy(true);
    try {
      if (mode === "signin") await auth.signIn(email, password);
      else {
        const res = await auth.signUp(email, password, name.trim());
        if (res.needsConfirmation) setNotice("Almost there! Check your inbox to confirm your email, then sign in.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden bg-cream px-5 py-10">
      <Cloud size={140} className="absolute -left-8 top-10" />
      <Cloud size={100} className="absolute -right-4 top-32" />
      <Sparkle size={16} color="#FFE08A" className="absolute left-1/3 top-16" />
      <div className="absolute bottom-0 left-0 right-0 flex justify-around opacity-80">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Flower key={i} size={26 + (i % 3) * 6} variant={i} hue={i + 1} />)}
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <Bloomie size={100} mood="wave" />
          <h1 className="mt-3 text-3xl font-semibold">Welcome to Bloom</h1>
          <p className="mt-1 text-ink-soft">Small steps, little by little.</p>
        </div>

        <div className="rounded-[26px] bg-white p-6 shadow-lift">
          <div className="mb-5 grid grid-cols-2 rounded-full bg-lavender-soft p-1">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError(null); setNotice(null); }}
                className={cn("rounded-full py-2 text-sm font-bold transition cursor-pointer", mode === m ? "bg-white text-ink shadow-soft" : "text-ink-soft")}
              >
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-4" noValidate>
            {mode === "signup" && (
              <Field label="First name" htmlFor="au-name">
                <Input id="au-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={40} />
              </Field>
            )}
            <Field label="Email" htmlFor="au-email">
              <Input id="au-email" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </Field>
            <Field label="Password" htmlFor="au-pw">
              <Input id="au-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} />
            </Field>
            {error && <p role="alert" className="rounded-2xl bg-pink-soft px-4 py-2.5 text-sm font-semibold text-[#9c3d66]">{error}</p>}
            {notice && <p className="rounded-2xl bg-mint-soft px-4 py-2.5 text-sm font-semibold text-[#2f6b4f]">{notice}</p>}
            <Button type="submit" className="w-full" size="lg" loading={busy}>
              {mode === "signin" ? "Sign in" : "Create my garden"}
            </Button>
          </form>
        </div>

        <button onClick={auth.useThisDeviceOnly} className="mx-auto mt-5 flex items-center gap-2 text-sm font-bold text-ink-soft hover:text-ink cursor-pointer">
          <Smartphone size={16} /> Just use Bloom on this device
        </button>
      </motion.div>
    </div>
  );
}
