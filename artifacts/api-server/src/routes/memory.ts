import { Router, type IRouter } from "express";
import { db, memoryItemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateMemoryItemBody,
  DeleteMemoryItemParams,
  GetMemoryItemsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeMemory(m: typeof memoryItemsTable.$inferSelect) {
  let tags: string[] = [];
  try { tags = JSON.parse(m.tags); } catch {}
  return {
    ...m,
    tags,
    platform: m.platform ?? null,
    lastUsedAt: m.lastUsedAt?.toISOString() ?? null,
    performanceNote: m.performanceNote ?? null,
  };
}

router.get("/memory", async (req, res): Promise<void> => {
  const parsed = GetMemoryItemsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let items = await db.select().from(memoryItemsTable)
    .orderBy(memoryItemsTable.createdAt);

  const { type, query } = parsed.data;
  if (type) items = items.filter(m => m.type === type);
  if (query) {
    const q = query.toLowerCase();
    items = items.filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.content.toLowerCase().includes(q) ||
      m.tags.toLowerCase().includes(q)
    );
  }

  res.json(items.map(serializeMemory));
});

router.post("/memory", async (req, res): Promise<void> => {
  const parsed = CreateMemoryItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { tags, platform, ...rest } = parsed.data;
  const [item] = await db.insert(memoryItemsTable).values({
    ...rest,
    tags: JSON.stringify(tags ?? []),
    platform: platform as "instagram" | "youtube" | "linkedin" | undefined,
  }).returning();

  res.status(201).json(serializeMemory(item));
});

router.delete("/memory/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteMemoryItemParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.delete(memoryItemsTable)
    .where(eq(memoryItemsTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Memory item not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
