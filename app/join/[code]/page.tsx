import { Card } from "@/components/ui/card";
import { AuthForm } from "@/components/auth-form";
import { JoinEventForm } from "@/components/event-forms";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await getCurrentUser();
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <div className="mb-6 text-center">
        <p className="mb-2 inline-flex rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-amber-300">
          {code.toUpperCase()}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">You&apos;re invited to Secret Santa!</h1>
        <p className="mt-1.5 text-sm text-muted">
          {user
            ? `Joining as ${user.fullName}. Enter the party to add your wish list.`
            : "Join Santa's Workshop or sign in to enter this Secret Santa party."}
        </p>
      </div>
      <Card>
        {user ? <JoinEventForm initialCode={code.toUpperCase()} /> : <AuthForm next={`/join/${code}`} />}
      </Card>
    </main>
  );
}
