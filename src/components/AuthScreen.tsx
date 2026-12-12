"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Smartphone } from "lucide-react";
import { useStore } from "@/lib/store";
import { BloomLogo } from "./illustrations";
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

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <BloomLogo size={72} />
          <h1 className="mt-3 text-3xl font-semibold">Welcome to Bloom</h1>
          <p className="mt-1 text-ink-soft">Small steps, little by little.</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-lift">
          <div className="mb-5 grid grid-cols-2 rounded-full bg-sunken p-1">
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
            {error && <p role="alert" className="rounded-2xl bg-blush-100 px-4 py-2.5 text-sm font-semibold text-blush-700">{error}</p>}
            {notice && <p className="rounded-2xl bg-sage-100 px-4 py-2.5 text-sm font-semibold text-sage-700">{notice}</p>}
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
