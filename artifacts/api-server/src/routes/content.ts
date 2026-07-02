import { Router, type IRouter } from "express";
import { db, contentTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateContentBody,
  UpdateContentBody,
  UpdateContentParams,
  DeleteContentParams,
  GetContentItemParams,
  GetContentQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeContent(c: typeof contentTable.$inferSelect) {
  let hashtags: string[] = [];
  try { hashtags = JSON.parse(c.hashtags); } catch {}
  return {
    ...c,
    hashtags,
    thumbnailUrl: c.thumbnailUrl ?? null,
    script: c.script ?? null,
    hook: c.hook ?? null,
    captions: c.captions ?? null,
    scheduledAt: c.scheduledAt?.toISOString() ?? null,
    publishedAt: c.publishedAt?.toISOString() ?? null,
    views: c.views ?? null,
    likes: c.likes ?? null,
    comments: c.comments ?? null,
    shares: c.shares ?? null,
  };
}

router.get("/content", async (req, res): Promise<void> => {
  const parsed = GetContentQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let items = await db.select().from(contentTable).orderBy(contentTable.createdAt);
  const { platform, status, type } = parsed.data;
  if (platform && platform !== "all") items = items.filter(c => c.platform === platform);
  if (status) items = items.filter(c => c.status === status);
  if (type) items = items.filter(c => c.type === type);

  res.json(items.map(serializeContent));
});

router.post("/content", async (req, res): Promise<void> => {
  const parsed = CreateContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { hashtags, scheduledAt, ...rest } = parsed.data;
  const [item] = await db.insert(contentTable).values({
    ...rest,
    hashtags: JSON.stringify(hashtags ?? []),
    scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
  }).returning();

  res.status(201).json(serializeContent(item));
});

router.get("/content/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetContentItemParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.select().from(contentTable)
    .where(eq(contentTable.id, params.data.id));

  if (!item) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  res.json(serializeContent(item));
});

router.patch("/content/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateContentParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { hashtags, scheduledAt, ...rest } = parsed.data;
  const updateData: Record<string, unknown> = { ...rest };
  if (hashtags !== undefined) updateData.hashtags = JSON.stringify(hashtags);
  if (scheduledAt !== undefined) updateData.scheduledAt = scheduledAt ? new Date(scheduledAt) : null;

  const [item] = await db.update(contentTable)
    .set(updateData)
    .where(eq(contentTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  res.json(serializeContent(item));
});

router.delete("/content/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteContentParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.delete(contentTable)
    .where(eq(contentTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
