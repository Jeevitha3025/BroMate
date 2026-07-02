import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const memoryItemTypeEnum = pgEnum("memory_item_type", ["template", "style", "caption", "hook", "transition", "color", "platform_pref", "performance"]);
export const memoryPlatformEnum = pgEnum("memory_platform", ["instagram", "youtube", "linkedin"]);

export const memoryItemsTable = pgTable("memory_items", {
  id: serial("id").primaryKey(),
  type: memoryItemTypeEnum("type").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  tags: text("tags").notNull().default("[]"),
  platform: memoryPlatformEnum("platform"),
  timesUsed: integer("times_used").notNull().default(0),
  lastUsedAt: timestamp("last_used_at"),
  performanceNote: text("performance_note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMemoryItemSchema = createInsertSchema(memoryItemsTable).omit({ id: true, createdAt: true });
export type InsertMemoryItem = z.infer<typeof insertMemoryItemSchema>;
export type MemoryItem = typeof memoryItemsTable.$inferSelect;
