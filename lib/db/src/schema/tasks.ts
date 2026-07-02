import { pgTable, serial, text, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const taskTypeEnum = pgEnum("task_type", ["record", "edit", "script", "caption", "upload", "research", "collab", "other"]);
export const taskStatusEnum = pgEnum("task_status", ["pending", "in_progress", "done", "skipped"]);
export const taskPriorityEnum = pgEnum("task_priority", ["high", "medium", "low"]);
export const platformEnum = pgEnum("platform", ["instagram", "youtube", "linkedin"]);

export const tasksTable = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  type: taskTypeEnum("type").notNull().default("other"),
  status: taskStatusEnum("status").notNull().default("pending"),
  priority: taskPriorityEnum("priority").notNull().default("medium"),
  platform: platformEnum("platform"),
  dueDate: text("due_date"),
  estimatedMinutes: integer("estimated_minutes"),
  contentId: integer("content_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTaskSchema = createInsertSchema(tasksTable).omit({ id: true, createdAt: true });
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasksTable.$inferSelect;
