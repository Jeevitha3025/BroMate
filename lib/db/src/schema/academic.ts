import { pgTable, serial, text, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const academicEventTypeEnum = pgEnum("academic_event_type", ["class", "exam", "assignment", "internship", "club", "other"]);

export const academicEventsTable = pgTable("academic_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: academicEventTypeEnum("type").notNull().default("other"),
  date: text("date").notNull(),
  startTime: text("start_time"),
  endTime: text("end_time"),
  location: text("location"),
  notes: text("notes"),
  isHighPriority: boolean("is_high_priority").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAcademicEventSchema = createInsertSchema(academicEventsTable).omit({ id: true, createdAt: true });
export type InsertAcademicEvent = z.infer<typeof insertAcademicEventSchema>;
export type AcademicEvent = typeof academicEventsTable.$inferSelect;
