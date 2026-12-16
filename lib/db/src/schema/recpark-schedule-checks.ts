import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { index, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export type RecparkDocument = { id: number; label: string; url: string };
export type RecparkStatus = "current" | "new_schedule_posted" | "schedule_changed" | "check_failed";

export const recparkScheduleChecksTable = pgTable(
  "recpark_schedule_checks",
  {
    id: serial("id").primaryKey(),
    poolId: text("pool_id").notNull(),
    status: text("status").$type<RecparkStatus>().notNull(),
    checkedAt: timestamp("checked_at", { withTimezone: true }).notNull(),
    lastSuccessAt: timestamp("last_success_at", { withTimezone: true }),
    lastSuccessStatus: text("last_success_status").$type<RecparkStatus>(),
    newDocuments: jsonb("new_documents").$type<RecparkDocument[]>().notNull().default([]),
    closureSentence: text("closure_sentence"),
    hashes: jsonb("hashes").$type<Record<string, string>>().notNull().default({}),
    error: text("error"),
  },
  (table) => ({ poolCheckedIndex: index("recpark_schedule_checks_pool_checked_idx").on(table.poolId, table.checkedAt) }),
);

export const insertRecparkScheduleCheckSchema = createInsertSchema(recparkScheduleChecksTable);
export type InsertRecparkScheduleCheck = z.infer<typeof insertRecparkScheduleCheckSchema>;
export type RecparkScheduleCheck = typeof recparkScheduleChecksTable.$inferSelect;
