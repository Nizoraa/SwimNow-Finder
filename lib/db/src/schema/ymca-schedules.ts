import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import {
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const ymcaScheduleStateTable = pgTable("ymca_schedule_state", {
  source: text("source").primaryKey(),
  weekStart: date("week_start", { mode: "string" }),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
  lastAttemptAt: timestamp("last_attempt_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  lastError: text("last_error"),
  sourceUrl: text("source_url").notNull(),
  sessionCount: integer("session_count").notNull().default(0),
});

export const ymcaScheduleSessionsTable = pgTable(
  "ymca_schedule_sessions",
  {
    id: text("id").primaryKey(),
    source: text("source").notNull(),
    weekStart: date("week_start", { mode: "string" }).notNull(),
    branchName: text("branch_name").notNull(),
    activityName: text("activity_name").notNull(),
    roomName: text("room_name").notNull(),
    day: text("day").notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
  },
  (table) => ({
    weekDayIndex: index("ymca_schedule_sessions_week_day_idx").on(
      table.weekStart,
      table.day,
    ),
  }),
);

export const insertYmcaScheduleStateSchema = createInsertSchema(
  ymcaScheduleStateTable,
);
export const insertYmcaScheduleSessionSchema = createInsertSchema(
  ymcaScheduleSessionsTable,
);

export type InsertYmcaScheduleState = z.infer<
  typeof insertYmcaScheduleStateSchema
>;
export type InsertYmcaScheduleSession = z.infer<
  typeof insertYmcaScheduleSessionSchema
>;
export type YmcaScheduleState = typeof ymcaScheduleStateTable.$inferSelect;
export type YmcaScheduleSession = typeof ymcaScheduleSessionsTable.$inferSelect;
