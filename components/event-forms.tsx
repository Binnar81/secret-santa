"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/client";
import { sfx } from "@/lib/sfx";

export function CreateEventForm({ onSuccess }: { onSuccess?: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    sfx.click();
    setBusy(true);
    setErr("");
    try {
      const { event } = await api<{ event: { id: string } }>("/api/events", {
        body: { name, budget: budget || undefined },
      });
      onSuccess?.();
      router.push(`/events/${event.id}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="en" className="text-xs text-zinc-300">Party name</Label>
        <Input
          id="en"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Office Secret Santa 2026"
          autoFocus
        />
      </div>
      <div>
        <Label htmlFor="eb" className="text-xs text-zinc-300">Gift budget (optional)</Label>
        <Input
          id="eb"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          placeholder="₹1,000 or $25"
        />
      </div>
      {err && <p role="alert" className="text-xs font-medium text-rose-400">{err}</p>}
      <Button className="w-full py-2.5" disabled={busy}>
        {busy ? "Setting up party…" : "Create Santa Party"}
      </Button>
    </form>
  );
}

export function JoinEventForm({ initialCode = "", onSuccess }: { initialCode?: string; onSuccess?: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    sfx.click();
    setBusy(true);
    setErr("");
    try {
      const { event } = await api<{ event: { id: string } }>("/api/events/join", {
        body: { code },
      });
      onSuccess?.();
      router.push(`/events/${event.id}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="ic" className="text-xs text-zinc-300">Party invite code</Label>
        <Input
          id="ic"
          required
          className="text-center font-mono text-lg font-semibold uppercase tracking-[0.22em]"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="DEMO2026"
          autoFocus
        />
      </div>
      {err && <p role="alert" className="text-xs font-medium text-rose-400">{err}</p>}
      <Button variant="green" className="w-full py-2.5" disabled={busy}>
        {busy ? "Entering party…" : "Enter Santa Party"}
      </Button>
    </form>
  );
}
