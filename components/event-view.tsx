"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Gift,
  Pencil,
  RefreshCw,
  Shuffle,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GiftReveal } from "@/components/gift-reveal";
import { DrawSequence, GameLoader } from "@/components/game-loader";
import { SfxToggle } from "@/components/sfx-toggle";
import { WishlistFields } from "@/components/wishlist-fields";
import { api } from "@/lib/client";
import { sfx } from "@/lib/sfx";

type EventData = {
  event: { id: string; name: string; budget: string | null; status: "open" | "drawn"; inviteCode?: string };
  me: { canManageEvent: boolean; wishlist: string[] };
  members: { fullName: string; isOrganizer: boolean; hasWishlist: boolean }[];
};
type Assignment = { drawn: boolean; recipient?: { fullName: string; wishlistUrls: string[] } };

const AVATAR_RING = [
  "from-rose-500 to-rose-600 ring-rose-400/30",
  "from-emerald-400 to-emerald-600 ring-emerald-400/30",
  "from-amber-400 to-amber-500 ring-amber-400/30",
  "from-sky-400 to-indigo-500 ring-sky-400/30",
  "from-violet-400 to-purple-600 ring-violet-400/30",
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function EventView({ eventId }: { eventId: string }) {
  const [data, setData] = useState<EventData | null>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [urls, setUrls] = useState(["", "", ""]);
  const [editingWishlist, setEditingWishlist] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [confirmDraw, setConfirmDraw] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setRefreshing(true);
        const d = await api<EventData>(`/api/events/${eventId}`);
        setData(d);
        setUrls((prev) => (prev.some(Boolean) ? prev : d.me.wishlist));
        if (d.event.status === "drawn") {
          setAssignment(await api<Assignment>(`/api/assignments/me?eventId=${eventId}`));
        }
      } catch (e) {
        setErr((e as Error).message);
      } finally {
        setRefreshing(false);
      }
    },
    [eventId],
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!data || data.event.status !== "open") return;
    const id = setInterval(() => load(true), 8000);
    return () => clearInterval(id);
  }, [data, load]);

  async function saveWishlist(e: React.FormEvent) {
    e.preventDefault();
    sfx.click();
    setErr("");
    setMsg("");
    try {
      await api(`/api/events/${eventId}/wishlist`, { method: "PUT", body: { urls } });
      setMsg("Wish list saved");
      setEditingWishlist(false);
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  async function runDraw() {
    sfx.click();
    setDrawing(true);
    setConfirmDraw(false);
    setErr("");
    const ticker = setInterval(() => sfx.shuffleTick(Math.floor(Math.random() * 5)), 160);
    try {
      await Promise.all([
        api(`/api/events/${eventId}/draw`, { method: "POST", body: {} }),
        new Promise((r) => setTimeout(r, 1500)),
      ]);
      sfx.reveal();
      await load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      clearInterval(ticker);
      setDrawing(false);
    }
  }

  if (!data) {
    if (err) {
      return (
        <main className="mx-auto max-w-5xl px-6 py-12">
          <Card className="py-12 text-center text-rose-400">{err}</Card>
        </main>
      );
    }
    return <GameLoader label="Opening Santa party…" skeleton />;
  }

  const { event, me, members } = data;
  const hasMyWishlist = me.wishlist.every(Boolean);
  const joinUrl =
    event.inviteCode && typeof window !== "undefined"
      ? `${window.location.origin}/join/${event.inviteCode}`
      : "";
  const minPlayers = 3;
  const readyCount = members.filter((m) => m.hasWishlist).length;
  const targetCount = Math.max(members.length, minPlayers);
  const progressPct = Math.min(100, Math.round((readyCount / targetCount) * 100));
  const ready = members.every((m) => m.hasWishlist) && members.length >= minPlayers;
  const emptySlots = Math.max(0, minPlayers - members.length);

  const currentStep = event.status === "drawn" ? 3 : hasMyWishlist ? 2 : 1;
  const showWishlistForm = event.status === "open" && (!hasMyWishlist || editingWishlist);

  return (
    <main className="relative z-10 mx-auto max-w-5xl px-6 py-8">
      {/* Top Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <Link
          href="/dashboard"
          onClick={() => sfx.click()}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Workshop
        </Link>
        <div className="flex items-center gap-2">
          {event.status === "open" && (
            <Button
              variant="ghost"
              onClick={() => {
                sfx.click();
                load();
              }}
              disabled={refreshing}
              className="px-3 py-1.5 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh
            </Button>
          )}
          <SfxToggle />
        </div>
      </div>

      {/* Party Title + 3-Step Flow */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                event.status === "drawn"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {event.status === "drawn" ? "Names Drawn!" : "Gathering Wish Lists"}
            </span>
            {event.budget && (
              <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                Budget: {event.budget}
              </span>
            )}
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-4xl">
            {event.name}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-zinc-900/60 p-1 text-xs font-medium backdrop-blur-md">
          {[
            { step: 1, label: "1. Join Party" },
            { step: 2, label: "2. Wish List" },
            { step: 3, label: "3. Unwrap" },
          ].map((s) => {
            const done = currentStep > s.step || (s.step === 3 && event.status === "drawn");
            const active = currentStep === s.step && !done;
            return (
              <span
                key={s.step}
                className={`rounded-full px-3 py-1 transition ${
                  done
                    ? "bg-emerald-500/15 text-emerald-300"
                    : active
                      ? "bg-white/10 text-zinc-50"
                      : "text-muted"
                }`}
              >
                {s.label}
              </span>
            );
          })}
        </div>
      </div>

      {err && (
        <p role="alert" className="mb-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300">
          {err}
        </p>
      )}

      {/* Draw Animation */}
      <AnimatePresence>
        {drawing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="mb-6"
          >
            <DrawSequence names={members.map((m) => m.fullName)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unwrap Match */}
      {!drawing && assignment?.drawn && assignment.recipient && (
        <div className="mb-6">
          <GiftReveal
            eventId={event.id}
            recipientName={assignment.recipient.fullName}
            wishlistUrls={assignment.recipient.wishlistUrls}
          />
        </div>
      )}

      <div className={`grid gap-6 ${me.canManageEvent && event.status === "open" ? "lg:grid-cols-[1fr_340px]" : ""}`}>
        {/* Main Column: Wish List + Gift Givers */}
        <div className="space-y-6">
          {event.status === "open" && (
            <Card className={showWishlistForm ? "border-emerald-500/25" : ""}>
              {showWishlistForm ? (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                        <Gift className="h-4 w-4 text-emerald-400" />
                        {hasMyWishlist ? "Edit your wish list" : "Add your 3 wish list picks"}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted">
                        Your Secret Santa will see these once names are drawn.
                      </p>
                    </div>
                    {hasMyWishlist && (
                      <button
                        type="button"
                        onClick={() => setEditingWishlist(false)}
                        className="cursor-pointer text-xs font-medium text-muted hover:text-zinc-100"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <form onSubmit={saveWishlist} className="space-y-4">
                    <WishlistFields urls={urls} onChange={setUrls} />
                    {msg && <p className="text-xs font-medium text-emerald-400">{msg}</p>}
                    <Button variant="green">Save wish list</Button>
                  </form>
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-100">Wish list ready</p>
                      <p className="text-xs text-muted">
                        {me.canManageEvent
                          ? "Invite at least 3 friends, then draw names from Santa's hat."
                          : "Waiting for the host to draw names from Santa's hat."}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      sfx.click();
                      setEditingWishlist(true);
                    }}
                    className="text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit picks
                  </Button>
                </div>
              )}
            </Card>
          )}

          {/* Gift Givers Roster */}
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                <Users className="h-4 w-4 text-zinc-400" /> Gift Givers ({members.length})
              </h2>
              <span className="text-xs text-muted">Needs at least 3</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {members.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-zinc-950/60 px-4 py-3 transition hover:border-white/[0.14]"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-semibold text-white ring-2 ${
                        AVATAR_RING[i % AVATAR_RING.length]
                      }`}
                    >
                      {initials(m.fullName)}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-zinc-100">{m.fullName}</p>
                      {m.isOrganizer ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300">
                          <Crown className="h-3 w-3" /> Host
                        </span>
                      ) : (
                        <span className="text-[11px] text-muted">Gift Giver</span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      m.hasWishlist
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-white/10 bg-white/[0.04] text-muted"
                    }`}
                  >
                    {m.hasWishlist ? "Ready" : "Adding Picks"}
                  </span>
                </motion.div>
              ))}

              {Array.from({ length: emptySlots }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="flex items-center gap-3 rounded-2xl border border-dashed border-white/10 bg-zinc-950/25 px-4 py-3 text-muted"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-dashed border-white/15">
                    <UserPlus className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">Waiting for friend</p>
                    <p className="text-[11px]">Share party code</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Side Column: Santa's Hat */}
        {me.canManageEvent && event.status === "open" && !drawing && (
          <div>
            <Card className="border-white/[0.1]">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                  <Crown className="h-4 w-4 text-amber-400" /> Santa&apos;s Hat
                </h2>
                <span className="font-mono text-xs text-emerald-400">
                  {readyCount}/{targetCount} ready
                </span>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-950 ring-1 ring-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.45 }}
                />
              </div>

              <div className="mt-4 rounded-2xl border border-white/[0.08] bg-zinc-950/70 p-4 text-center">
                <p className="text-[11px] font-medium text-muted">Party code</p>
                <code className="mt-1 block font-mono text-2xl font-semibold tracking-[0.22em] text-amber-300">
                  {event.inviteCode}
                </code>
                <Button
                  variant="outline"
                  onClick={async () => {
                    sfx.click();
                    await navigator.clipboard.writeText(joinUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="mt-3 w-full text-xs"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied invite link" : "Copy invite link"}
                </Button>
              </div>

              <div className="mt-4 border-t border-white/[0.08] pt-4">
                {!confirmDraw ? (
                  <Button
                    onClick={() => {
                      sfx.click();
                      setConfirmDraw(true);
                    }}
                    disabled={!ready}
                    className="w-full py-2.5"
                  >
                    <Shuffle className="h-4 w-4" /> Draw Names
                  </Button>
                ) : (
                  <div className="space-y-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5">
                    <p className="text-xs font-medium text-zinc-100">
                      Ready to draw names from the hat? Everyone&apos;s wish list will lock and matches stay secret.
                    </p>
                    <div className="flex gap-2">
                      <Button onClick={runDraw} className="flex-1 text-xs">Draw Now</Button>
                      <Button variant="outline" onClick={() => { sfx.click(); setConfirmDraw(false); }} className="text-xs">Cancel</Button>
                    </div>
                  </div>
                )}
                {!ready && (
                  <p className="mt-2.5 text-xs text-muted">
                    Needs at least 3 friends with wish lists ready.
                  </p>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
