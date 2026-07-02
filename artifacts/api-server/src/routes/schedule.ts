import { Router, type IRouter } from "express";
import { db, scheduledPostsTable } from "@workspace/db";
import { SchedulePostBody } from "@workspace/api-zod";
const router: IRouter = Router();

router.get("/schedule/posts", async (req, res): Promise<void> => {
  const from = typeof req.query.from === "string" ? req.query.from : undefined;
  const to = typeof req.query.to === "string" ? req.query.to : undefined;

  let posts = await db.select().from(scheduledPostsTable)
    .orderBy(scheduledPostsTable.scheduledAt);

  if (from) posts = posts.filter(p => p.scheduledAt >= new Date(from));
  if (to) posts = posts.filter(p => p.scheduledAt <= new Date(to));

  res.json(posts.map(p => ({
    ...p,
    scheduledAt: p.scheduledAt.toISOString(),
    createdAt: p.createdAt.toISOString(),
  })));
});

router.post("/schedule/posts", async (req, res): Promise<void> => {
  const parsed = SchedulePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [post] = await db.insert(scheduledPostsTable).values({
    contentId: parsed.data.contentId,
    contentTitle: `Content #${parsed.data.contentId}`,
    platform: "instagram",
    scheduledAt: new Date(parsed.data.scheduledAt),
    autoPublish: parsed.data.autoPublish ?? false,
    aiRecommended: false,
  }).returning();

  res.status(201).json({
    ...post,
    scheduledAt: post.scheduledAt.toISOString(),
    createdAt: post.createdAt.toISOString(),
  });
});

router.get("/schedule/recommendations", async (_req, res): Promise<void> => {
  const recommendations = [
    { dayOfWeek: "Tuesday", timeSlot: "7:00 PM", platform: "instagram", score: 94, reason: "Peak student scroll time. Low academic load. Your audience is most active.", academicConflict: false },
    { dayOfWeek: "Thursday", timeSlot: "8:00 PM", platform: "instagram", score: 88, reason: "High engagement window. No major exams this Thursday.", academicConflict: false },
    { dayOfWeek: "Saturday", timeSlot: "11:00 AM", platform: "youtube", score: 82, reason: "Weekend morning views spike. YouTube algorithm favors weekend uploads.", academicConflict: false },
    { dayOfWeek: "Wednesday", timeSlot: "12:00 PM", platform: "linkedin", score: 79, reason: "Mid-week professional peak. LinkedIn engagement highest at lunch hour.", academicConflict: false },
    { dayOfWeek: "Monday", timeSlot: "7:00 PM", platform: "instagram", score: 61, reason: "Decent reach, but you have an assignment due Tuesday. Consider your prep time.", academicConflict: true },
    { dayOfWeek: "Friday", timeSlot: "9:00 PM", platform: "instagram", score: 55, reason: "DSA viva on Friday. High academic conflict — not recommended this week.", academicConflict: true },
  ];

  res.json(recommendations);
});

export default router;
