import { redirect } from "next/navigation";
import { Gift, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { AuthForm } from "@/components/auth-form";
import { HeroStage3D } from "@/components/hero-stage-3d";
import { Reveal } from "@/components/reveal";
import { TiltCard } from "@/components/tilt-card";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-6 py-8">
      {/* Top Bar */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-[0_0_20px_rgba(225,29,72,0.45)]">
            <Gift className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-zinc-100">Secret Santa</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-muted backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Secret Draw · No Peeking
        </span>
      </header>

      {/* Main Stage */}
      <main className="my-auto grid items-center gap-12 py-10 lg:grid-cols-[1.15fr_0.85fr]">
        <Reveal className="space-y-6 text-center lg:text-left">
          <div className="space-y-3">
            <h1 className="text-4xl font-semibold tracking-[-0.035em] text-zinc-50 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              Draw names.{" "}
              <span className="bg-gradient-to-r from-rose-400 via-amber-200 to-emerald-300 bg-clip-text text-transparent">
                Keep the magic secret.
              </span>
            </h1>
            <p className="mx-auto max-w-lg text-base leading-relaxed text-muted lg:mx-0">
              Host a Secret Santa party in seconds, share your party code, and unwrap who you&apos;re gifting privately — even the host cannot peek.
            </p>
          </div>
          <HeroStage3D />
        </Reveal>

        <Reveal delay={0.08}>
          <TiltCard maxTilt={3.5} className="mx-auto w-full max-w-md border-white/[0.1]">
            <div className="mb-5">
              <h2 className="text-lg font-semibold tracking-tight text-zinc-100">Enter Santa&apos;s Workshop</h2>
              <p className="text-xs text-muted">Join a friend&apos;s gift draw or host your own Secret Santa party.</p>
            </div>
            <AuthForm />
          </TiltCard>
        </Reveal>
      </main>

      <footer className="text-center text-xs text-zinc-600 lg:text-left">
        Secret Santa gift draw · Party invite codes · No emails required
      </footer>
    </div>
  );
}
