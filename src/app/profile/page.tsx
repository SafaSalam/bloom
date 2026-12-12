"use client";

import Link from "next/link";
import { Pip } from "@/components/Pip";
import { useEffect, useState } from "react";
import { Bell, BellOff, ChevronRight, Cloud, CloudOff, Download, Flower2, LogOut, NotebookPen, RotateCcw, Smartphone } from "lucide-react";
import { useStore } from "@/lib/store";
import { reminderDriver } from "@/lib/reminders";

import { Button, ConfirmSheet, Field, Input, PageHeader, Toggle, cn } from "@/components/ui";

function Row({ icon: Icon, title, desc, children }: { icon: React.ElementType; title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3.5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-sunken"><Icon size={18} /></span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">{title}</p>
        {desc && <p className="text-sm text-ink-soft">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export default function ProfilePage() {
  const { data, actions, auth, mode, email, toast, cloudAvailable } = useStore();
  const p = data.profile!;
  const [name, setName] = useState(p.name);
  const [nameError, setNameError] = useState<string | null>(null);
  const [perm, setPerm] = useState<string>("unknown");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    reminderDriver().permission().then(setPerm).catch(() => setPerm("unsupported"));
  }, []);

  const saveBasics = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setNameError("Your name can't be empty.");
    actions.updateProfile({ name: name.trim() });
    setNameError(null);
    toast("Saved!", "💜");
  };


  const askPermission = async () => {
    const ok = await reminderDriver().request();
    setPerm(ok ? "granted" : "denied");
    toast(ok ? "Reminders are on! We'll nudge you gently." : "Notifications are blocked. You can allow them in your settings.", ok ? "🔔" : "🔕", ok ? "default" : "error");
  };

  const exportData = () => {
    const blob = new Blob([actions.exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bloom-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };


  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Profile" />

      <div className="mb-6 flex items-center gap-4 rounded-2xl bg-lilac-100 p-5">
        <Pip size={64} bob={false} />
        <div>
          <p className="font-display text-2xl font-semibold">{p.name}</p>
          <p className="text-sm text-ink/70">Growing since {new Date(p.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p>
        </div>
      </div>

      {/* quick links (handy on mobile) */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link href="/checkin" className="flex items-center gap-3 rounded-2xl bg-white p-4 font-bold shadow-soft transition hover:shadow-lift"><NotebookPen size={18} /> Reflections <ChevronRight size={16} className="ml-auto text-ink-faint" /></Link>
        <Link href="/garden" className="flex items-center gap-3 rounded-2xl bg-white p-4 font-bold shadow-soft transition hover:shadow-lift"><Flower2 size={18} /> My garden <ChevronRight size={16} className="ml-auto text-ink-faint" /></Link>
      </div>

      <section className="mb-6 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="mb-4 text-lg font-semibold">About you</h2>
        <form onSubmit={saveBasics} className="space-y-4" noValidate>
          <Field label="Name" htmlFor="pf-name" error={nameError}>
            <Input id="pf-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Button type="submit" size="sm" disabled={name === p.name}>Save</Button>
        </form>
      </section>

      <section className="mb-6 rounded-2xl bg-white px-5 py-2 shadow-soft">
        <h2 className="pt-3 text-lg font-semibold">Reminders</h2>
        <Row icon={p.remindersEnabled ? Bell : BellOff} title="Gentle reminders" desc="One nudge a day when your cards are ready.">
          <Toggle checked={p.remindersEnabled} onChange={(v) => actions.updateProfile({ remindersEnabled: v })} label="Reminders" />
        </Row>
        {p.remindersEnabled && perm !== "granted" && perm !== "unsupported" && (
          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-sunken p-3 text-sm">
            <p className="flex-1">{perm === "denied" ? "Notifications are blocked for Bloom. Allow them in your phone or browser settings." : "Allow notifications so Bloom can remind you."}</p>
            {perm !== "denied" && <Button size="sm" onClick={askPermission}>Allow</Button>}
          </div>
        )}
        {p.remindersEnabled && (
          <div className="mb-3 flex items-center gap-3 py-2 text-sm">
            <label htmlFor="rem-time" className="flex-1 font-semibold">Daily cards reminder</label>
            <input id="rem-time" type="time" value={p.dailyReminderTime || "09:00"} onChange={(e) => actions.updateProfile({ dailyReminderTime: e.target.value || "09:00" })} className="rounded-xl border border-line bg-white px-3 py-2" />
          </div>
        )}
      </section>

      <section className="mb-6 rounded-2xl bg-white px-5 py-2 shadow-soft">
        <h2 className="pt-3 text-lg font-semibold">Garden</h2>
        <Row icon={Flower2} title="Consistency garden" desc="Grow flowers and plants as you show up.">
          <Toggle checked={p.gardenEnabled} onChange={(v) => actions.updateProfile({ gardenEnabled: v })} label="Garden" />
        </Row>
      </section>

      <section className="mb-6 rounded-2xl bg-white px-5 py-2 shadow-soft">
        <h2 className="pt-3 text-lg font-semibold">Your data</h2>
        {mode === "cloud" ? (
          <Row icon={Cloud} title="Synced to your account" desc={email ?? undefined}>
            <Button size="sm" variant="ghost" icon={LogOut} onClick={() => void auth.signOut()}>Sign out</Button>
          </Row>
        ) : (
          <Row icon={cloudAvailable ? CloudOff : Smartphone} title="Saved on this device" desc={cloudAvailable ? "Sign in to back up and sync across devices." : "Everything stays private on this device."}>
            {cloudAvailable && <Button size="sm" variant="soft" icon={Cloud} onClick={() => void auth.goToCloud()}>Sign in</Button>}
          </Row>
        )}
        <Row icon={Download} title="Export a backup" desc="Download everything as a JSON file.">
          <Button size="sm" variant="white" onClick={exportData}>Export</Button>
        </Row>
        <Row icon={RotateCcw} title="Start over" desc="Clear your programs, progress and garden.">
          <Button size="sm" variant="danger" onClick={() => setConfirmReset(true)}>Reset</Button>
        </Row>
      </section>

      <p className={cn("pb-4 text-center text-sm text-ink-faint")}>Bloom · Small steps, little by little</p>

      <ConfirmSheet
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => void actions.resetEverything()}
        title="Start fresh?"
        message="This clears all your programs, progress, reflections and garden, then takes you back to the welcome screen. This can't be undone — maybe export a backup first?"
        confirmLabel="Yes, start fresh"
      />
    </div>
  );
}
