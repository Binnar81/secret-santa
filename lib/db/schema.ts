import {
  boolean,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: id(),
  fullName: text("full_name").notNull(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

export const events = pgTable("events", {
  id: id(),
  name: text("name").notNull(),
  inviteCode: text("invite_code").notNull().unique(),
  budget: text("budget"),
  status: text("status", { enum: ["open", "drawn"] })
    .notNull()
    .default("open"),
  drawnAt: timestamp("drawn_at", { withTimezone: true }),
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id),
  createdAt: createdAt(),
});

export const eventMembers = pgTable(
  "event_members",
  {
    id: id(),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    canManageEvent: boolean("can_manage_event").notNull().default(false),
    isDrawParticipant: boolean("is_draw_participant").notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("member_event_user_uq").on(t.eventId, t.userId)],
);

export const wishlists = pgTable("wishlists", {
  memberId: text("member_id")
    .primaryKey()
    .references(() => eventMembers.id, { onDelete: "cascade" }),
  url1: text("url1").notNull(),
  url2: text("url2").notNull(),
  url3: text("url3").notNull(),
  updatedAt: createdAt(),
});

export const assignments = pgTable(
  "assignments",
  {
    id: id(),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    giverMemberId: text("giver_member_id")
      .notNull()
      .references(() => eventMembers.id, { onDelete: "cascade" }),
    recipientMemberId: text("recipient_member_id")
      .notNull()
      .references(() => eventMembers.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("assign_event_giver_uq").on(t.eventId, t.giverMemberId),
    uniqueIndex("assign_event_recipient_uq").on(t.eventId, t.recipientMemberId),
  ],
);
