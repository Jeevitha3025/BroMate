import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contentTypeEnum = pgEnum("content_type", ["reel", "post", "video", "article", "story"]);
export const contentStatusEnum = pgEnum("content_status", ["draft", "scheduled", "published", "archived"]);
export const contentPlatformEnum = pgEnum("content_platform", ["instagram", "youtube", "linkedin"]);

export const contentTable = pgTable("content", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: contentTypeEnum("type").notNull().default("reel"),
  platform: contentPlatformEnum("platform").notNull().default("instagram"),
  status: contentStatusEnum("status").notNull().default("draft"),
  thumbnailUrl: text("thumbnail_url"),
  script: text("script"),
  hook: text("hook"),
  captions: text("captions"),
  hashtags: text("hashtags").notNull().default("[]"),
  scheduledAt: timestamp("scheduled_at"),
  publishedAt: timestamp("published_at"),
  views: integer("views"),
  likes: integer("likes"),
  comments: integer("comments"),
  shares: integer("shares"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertContentSchema = createInsertSchema(contentTable).omit({ id: true, createdAt: true });
export type InsertContent = z.infer<typeof insertContentSchema>;
export type Content = typeof contentTable.$inferSelect;
