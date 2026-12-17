import { z } from "zod";
import { db, schema } from "@/lib/db";
import { fail, generateInviteCode, getUserEvents, handleError, isHttpUrl, json, requireUser } from "@/lib/api";

const wishlistTuple = z
  .tuple([z.string().trim(), z.string().trim(), z.string().trim()])
  .refine((u) => u.every(isHttpUrl), "Provide three valid http(s) wishlist URLs");

const body = z.object({
  name: z.string().trim().min(2, "Event name is required").max(80),
  budget: z.string().trim().max(40).optional(),
  urls: wishlistTuple.optional(),
});

/** My events (events I am a member of). */
export async function GET() {
  const user = await requireUser();
  if (!user) return fail("Unauthorized", 401);
  const events = await getUserEvents(user.id);
  return json({ events });
}

/** Create an event. The organizer is auto-registered as a draw participant and can submit their wishlist in the lobby. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (!user) return fail("Unauthorized", 401);
    const { name, budget, urls } = body.parse(await req.json());
    const eventId = crypto.randomUUID();
    const memberId = crypto.randomUUID();
    const inviteCode = generateInviteCode();

    await db.transaction(async (tx) => {
      await tx.insert(schema.events).values({ id: eventId, name, budget: budget || null, inviteCode, createdBy: user.id });
      await tx.insert(schema.eventMembers).values({ id: memberId, eventId, userId: user.id, canManageEvent: true, isDrawParticipant: true });
      if (urls) {
        await tx.insert(schema.wishlists).values({ memberId, url1: urls[0], url2: urls[1], url3: urls[2] });
      }
    });
    return json({ event: { id: eventId, inviteCode } }, 201);
  } catch (e) {
    return handleError(e);
  }
}
