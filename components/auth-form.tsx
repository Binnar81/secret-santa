"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/client";
import { sfx } from "@/lib/sfx";

export function AuthForm({ next = "/dashboard" }: { next?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [f, setF] = useState({ fullName: "", username: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    sfx.click();
    setBusy(true);
    setErr("");
    try {
      await api(`/api/auth/${mode}`, { body: f });
      router.push(next);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="relative grid grid-cols-2 rounded-xl border border-white/[0.08] bg-zinc-950/90 p-1 text-xs font-medium">
        {(["register", "login"] as const).map((m) => {
          const active = mode === m;
          return (
            <button
              type="button"
              key={m}
              onClick={() => {
                sfx.click();
                setMode(m);
              }}
              className={`relative z-10 cursor-pointer rounded-lg py-2 transition-colors ${
                active ? "text-zinc-50" : "text-muted hover:text-zinc-200"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="authTab"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-lg bg-zinc-800/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                />
              )}
              {m === "register" ? "Join the Fun" : "Sign In"}
            </button>
          );
        })}
      </div>

      {mode === "register" && (
        <div>
          <Label htmlFor="fn" className="text-xs text-zinc-300">Your name</Label>
          <Input
            id="fn"
            required
            value={f.fullName}
            onChange={(e) => setF({ ...f, fullName: e.target.value })}
            placeholder="How friends know you in the draw"
          />
        </div>
      )}
      <div>
        <Label htmlFor="un" className="text-xs text-zinc-300">Username</Label>
        <Input
          id="un"
          required
          autoComplete="username"
          value={f.username}
          onChange={(e) => setF({ ...f, username: e.target.value })}
          placeholder="santa_elf"
        />
      </div>
      <div>
        <Label htmlFor="pw" className="text-xs text-zinc-300">Password</Label>
        <Input
          id="pw"
          type="password"
          required
          minLength={mode === "register" ? 8 : 1}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
          placeholder="••••••••"
        />
      </div>
      {err && <p role="alert" className="text-xs font-medium text-rose-400">{err}</p>}
      <Button className="w-full py-2.5" disabled={busy}>
        {busy ? "Entering workshop…" : mode === "register" ? "Enter Santa's Workshop" : "Sign in to Workshop"}
      </Button>
    </form>
  );
}
