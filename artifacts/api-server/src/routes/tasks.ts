import { Router, type IRouter } from "express";
import { db, tasksTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  CreateTaskBody,
  UpdateTaskBody,
  UpdateTaskParams,
  DeleteTaskParams,
} from "@workspace/api-zod";
const router: IRouter = Router();

const VALID_STATUSES = ["pending", "in_progress", "done", "skipped"] as const;
type TaskStatusVal = typeof VALID_STATUSES[number];

router.get("/tasks", async (req, res): Promise<void> => {
  const rawStatus = typeof req.query.status === "string" ? req.query.status : undefined;
  const date = typeof req.query.date === "string" ? req.query.date : undefined;
  const status = rawStatus && (VALID_STATUSES as readonly string[]).includes(rawStatus)
    ? (rawStatus as TaskStatusVal) : undefined;

  let tasks = await db.select().from(tasksTable).orderBy(tasksTable.createdAt);

  if (status) tasks = tasks.filter(t => t.status === status);
  if (date) tasks = tasks.filter(t => t.dueDate === date);

  res.json(tasks.map(t => ({
    ...t,
    description: t.description ?? null,
    platform: t.platform ?? null,
    dueDate: t.dueDate ?? null,
    estimatedMinutes: t.estimatedMinutes ?? null,
    contentId: t.contentId ?? null,
  })));
});

router.post("/tasks", async (req, res): Promise<void> => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { platform, dueDate, ...rest } = parsed.data;
  const [task] = await db.insert(tasksTable).values({
    ...rest,
    platform: platform as "instagram" | "youtube" | "linkedin" | undefined,
    dueDate: dueDate instanceof Date ? dueDate.toISOString().split("T")[0] : (dueDate ?? undefined),
  }).returning();

  res.status(201).json({
    ...task,
    description: task.description ?? null,
    platform: task.platform ?? null,
    dueDate: task.dueDate ?? null,
    estimatedMinutes: task.estimatedMinutes ?? null,
    contentId: task.contentId ?? null,
  });
});

router.patch("/tasks/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateTaskParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { dueDate, ...updateRest } = parsed.data;
  const updateData = {
    ...updateRest,
    ...(dueDate !== undefined ? { dueDate: dueDate instanceof Date ? dueDate.toISOString().split("T")[0] : dueDate } : {}),
  };

  const [task] = await db.update(tasksTable)
    .set(updateData)
    .where(eq(tasksTable.id, params.data.id))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json({
    ...task,
    description: task.description ?? null,
    platform: task.platform ?? null,
    dueDate: task.dueDate ?? null,
    estimatedMinutes: task.estimatedMinutes ?? null,
    contentId: task.contentId ?? null,
  });
});

router.delete("/tasks/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteTaskParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db.delete(tasksTable)
    .where(eq(tasksTable.id, params.data.id))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
