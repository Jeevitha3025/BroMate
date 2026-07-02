import { pgTable, serial, integer, boolean, timestamp, pgEnum, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const scheduleStatusEnum = pgEnum("schedule_status", ["scheduled", "published", "failed", "cancelled"]);
export const schedulePlatformEnum = pgEnum("schedule_platform", ["instagram", "youtube", "linkedin"]);

export const scheduledPostsTable = pgTable("scheduled_posts", {
  id: serial("id").primaryKey(),
  contentId: integer("content_id").notNull(),
  contentTitle: text("content_title").notNull(),
  platform: schedulePlatformEnum("platform").notNull(),
  scheduledAt: timestamp("scheduled_at").notNull(),
  status: scheduleStatusEnum("status").notNull().default("scheduled"),
  autoPublish: boolean("auto_publish").notNull().default(false),
  aiRecommended: boolean("ai_recommended").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertScheduledPostSchema = createInsertSchema(scheduledPostsTable).omit({ id: true, createdAt: true });
export type InsertScheduledPost = z.infer<typeof insertScheduledPostSchema>;
export type ScheduledPost = typeof scheduledPostsTable.$inferSelect;
