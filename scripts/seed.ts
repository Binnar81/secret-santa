import "dotenv/config";
import bcrypt from "bcryptjs";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../lib/db/schema";

/** Dev-only demo data: organizer + 4 participants, password "password123". Refuses to run in production. */
async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Refusing to seed in production");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const isLocal = url.includes("localhost") || url.includes("127.0.0.1");
  const client = postgres(url, { prepare: false, ssl: isLocal ? false : "require" });
  const db = drizzle(client, { schema });

  const hash = await bcrypt.hash("password123", 10);
  const people = ["Asha Rao", "Ben Cole", "Chitra Iyer", "Dev Patel", "Esha Nair"];
  const eventId = crypto.randomUUID();
  const ids = people.map(() => crypto.randomUUID());
  await db.insert(schema.users).values(people.map((n, i) => ({ id: ids[i], fullName: n, username: n.split(" ")[0].toLowerCase(), passwordHash: hash })));
  await db.insert(schema.events).values({ id: eventId, name: "Demo Secret Santa", inviteCode: "DEMO2026", createdBy: ids[0] });
  const memberIds = ids.map(() => crypto.randomUUID());
  await db.insert(schema.eventMembers).values(ids.map((u, i) => ({ id: memberIds[i], eventId, userId: u, canManageEvent: i === 0, isDrawParticipant: true })));
  await db.insert(schema.wishlists).values(memberIds.map((m, i) => ({ memberId: m, url1: `https://example.com/${i}/a`, url2: `https://example.com/${i}/b`, url3: `https://example.com/${i}/c` })));
  await client.end();
  console.log("Seeded. Log in as asha / password123 (organizer). Invite code: DEMO2026");
}

main().catch((e) => { console.error(e); process.exit(1); });
