import { Router, type IRouter } from "express";
import { db, academicEventsTable } from "@workspace/db";
import { gte, lte, and, eq } from "drizzle-orm";
import { CreateAcademicEventBody } from "@workspace/api-zod";
const router: IRouter = Router();

const VALID_EVENT_TYPES = ["class", "exam", "assignment", "internship", "club", "other"] as const;
type ValidEventType = typeof VALID_EVENT_TYPES[number];

router.get("/academic/events", async (req, res): Promise<void> => {
  const rawType = typeof req.query.type === "string" ? req.query.type : undefined;
  const from = typeof req.query.from === "string" ? req.query.from : undefined;
  const to = typeof req.query.to === "string" ? req.query.to : undefined;
  const type = rawType && (VALID_EVENT_TYPES as readonly string[]).includes(rawType)
    ? (rawType as ValidEventType) : undefined;

  let events = await db.select().from(academicEventsTable)
    .orderBy(academicEventsTable.date);

  if (type) events = events.filter(e => e.type === type);
  if (from) events = events.filter(e => e.date >= from);
  if (to) events = events.filter(e => e.date <= to);

  res.json(events.map(e => ({
    ...e,
    startTime: e.startTime ?? null,
    endTime: e.endTime ?? null,
    location: e.location ?? null,
    notes: e.notes ?? null,
  })));
});

router.post("/academic/events", async (req, res): Promise<void> => {
  const parsed = CreateAcademicEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { date, ...restData } = parsed.data;
  const dateStr = date instanceof Date ? date.toISOString().split("T")[0] : String(date);
  const [event] = await db.insert(academicEventsTable)
    .values({ ...restData, date: dateStr })
    .returning();

  res.status(201).json({
    ...event,
    startTime: event.startTime ?? null,
    endTime: event.endTime ?? null,
    location: event.location ?? null,
    notes: event.notes ?? null,
  });
});

router.get("/academic/busy-weeks", async (_req, res): Promise<void> => {
  const today = new Date();
  const busyWeeks = Array.from({ length: 6 }, (_, i) => {
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() + i * 7 - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const loads = ["light", "moderate", "heavy", "critical", "moderate", "light"] as const;
    const loadScores = [20, 45, 70, 90, 50, 25];
    const load = loads[i];
    const score = loadScores[i];

    const reasonsSets = [
      ["2 assignments due", "Regular classes"],
      ["Mid-semester exams start", "3 assignments due", "Club event"],
      ["DSA exam", "OS viva", "Internship interview", "Project submission"],
      ["End-semester exams week", "4 papers back to back", "No free slots"],
      ["2 exams", "Assignment submission", "NCC camp"],
      ["No exams", "Light week", "Good for content creation"],
    ];

    const suggestions = [
      "Good week to create 2-3 reels. Schedule shoots on Wednesday evening.",
      "Pre-record content this weekend. Batch 3 reels before exams hit.",
      "Avoid long editing sessions. Reuse existing templates to stay consistent.",
      "Do NOT schedule any new shoots. Focus on auto-publishing pre-made content.",
      "Can batch 1-2 reels mid-week. Avoid Monday and Thursday.",
      "Perfect week for a content sprint. Aim for 4-5 pieces.",
    ];

    return {
      weekStart: weekStart.toISOString().split("T")[0],
      weekEnd: weekEnd.toISOString().split("T")[0],
      loadLevel: load,
      loadScore: score,
      reasons: reasonsSets[i],
      aiSuggestion: suggestions[i],
    };
  });

  res.json(busyWeeks);
});

export default router;
