"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Crown, Gift, KeyRound, Plus, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CreateEventForm, JoinEventForm } from "@/components/event-forms";
import { LogoutButton } from "@/components/logout-button";
import { SfxToggle } from "@/components/sfx-toggle";
import { TiltCard } from "@/components/tilt-card";
import { sfx } from "@/lib/sfx";

type EventItem = {
  id: string;
  name: string;
  status: "open" | "drawn";
  canManageEvent: boolean;
};

export function DashboardHub({
  firstName,
  events,
}: {
  firstName: string;
  events: EventItem[];
}) {
  const [modal, setModal] = useState<"create" | "join" | null>(null);
  const drawnCount = events.filter((e) => e.status === "drawn").length;

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      {/* Workshop Header */}
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-[0_0_20px_rgba(225,29,72,0.4)]">
            <Gift className="h-4 w-4" />
          </span>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
              Santa&apos;s Workshop · Hi, {firstName}
            </h1>
            <p className="text-xs text-muted">
              {events.length} Secret Santa {events.length === 1 ? "party" : "parties"}
              {drawnCount > 0 ? ` · ${drawnCount} gift ready to unwrap` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SfxToggle />
          <LogoutButton />
        </div>
      </header>

      {/* Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-zinc-200">Your Secret Santa Parties</h2>
          <p className="text-xs text-muted">Open a party to share your wish list or unwrap who you got.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            onClick={() => {
              sfx.click();
              setModal("join");
            }}
          >
            <KeyRound className="h-4 w-4 text-emerald-400" /> Join Party
          </Button>
          <Button
            onClick={() => {
              sfx.click();
              setModal("create");
            }}
          >
            <Plus className="h-4 w-4" /> Host Secret Santa
          </Button>
        </div>
      </div>

      {/* Parties Grid or Empty State */}
      {events.length === 0 ? (
        <Card className="border-dashed border-white/10 py-16 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-rose-400">
            <Gift className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-zinc-100">No Secret Santa parties yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
            Host a new Secret Santa gift draw for your friends, or join with a party code.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={() => { sfx.click(); setModal("create"); }}>
              <Plus className="h-4 w-4" /> Host Secret Santa
            </Button>
            <Button variant="outline" onClick={() => { sfx.click(); setModal("join"); }}>
              <KeyRound className="h-4 w-4 text-emerald-400" /> Join Party
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {events.map((e) => (
            <Link key={e.id} href={`/events/${e.id}`} onClick={() => sfx.click()}>
              <TiltCard maxTilt={4} className="group flex items-center justify-between transition hover:border-white/20">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        e.status === "drawn"
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      }`}
                    >
                      {e.status === "drawn" ? (
                        <>
                          <Sparkles className="h-3 w-3" /> Unwrap Your Gift
                        </>
                      ) : (
                        "Adding Wish Lists"
                      )}
                    </span>
                    {e.canManageEvent && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                        <Crown className="h-3 w-3" /> Host
                      </span>
                    )}
                  </div>
                  <p className="text-lg font-semibold tracking-tight text-zinc-100 transition group-hover:text-white">
                    {e.name}
                  </p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-zinc-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-200" />
              </TiltCard>
            </Link>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md"
            >
              <Card className="border-white/15 bg-zinc-900/95">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-100">
                      {modal === "create" ? "Host a Secret Santa" : "Join a Secret Santa"}
                    </h3>
                    <p className="text-xs text-muted">
                      {modal === "create"
                        ? "You'll get a party code to invite your friends."
                        : "Enter the 8-letter code shared by your party host."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    aria-label="Close"
                    className="cursor-pointer rounded-lg p-1.5 text-muted transition hover:bg-white/10 hover:text-zinc-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {modal === "create" ? (
                  <CreateEventForm onSuccess={() => setModal(null)} />
                ) : (
                  <JoinEventForm onSuccess={() => setModal(null)} />
                )}
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
