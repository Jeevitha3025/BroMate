import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { tasksTable, academicEventsTable, scheduledPostsTable } from "@workspace/db";
import { gte, and, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const today = new Date().toISOString().split("T")[0];
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());

  const todaysTasks = await db.select().from(tasksTable)
    .where(eq(tasksTable.dueDate, today))
    .limit(8);

  const upcomingEvents = await db.select().from(academicEventsTable)
    .where(gte(academicEventsTable.date, today))
    .limit(4);

  const scheduledToday = await db.select().from(scheduledPostsTable)
    .where(eq(scheduledPostsTable.status, "scheduled"))
    .limit(10);

  // Build 7-day calendar
  const weeklyCalendar = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + i);
    const dateStr = d.toISOString().split("T")[0];
    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    const loads = ["light", "medium", "heavy", "exam", "light", "medium", "light"];
    return {
      date: dateStr,
      dayName,
      taskCount: Math.floor(Math.random() * 4),
      eventCount: Math.floor(Math.random() * 3),
      scheduledPosts: Math.floor(Math.random() * 2),
      load: loads[i],
    };
  });

  const summary = {
    user: {
      id: "user_1",
      name: "Arjun Mehta",
      email: "arjun@college.edu",
      avatar: null,
      college: "BITS Pilani",
      year: "3rd Year",
      creatorHandle: "@arjun.creates",
      joinedAt: "2024-08-01T00:00:00Z",
    },
    todaysTasks: todaysTasks.map(t => ({
      ...t,
      dueDate: t.dueDate ?? null,
      estimatedMinutes: t.estimatedMinutes ?? null,
      contentId: t.contentId ?? null,
      description: t.description ?? null,
      platform: t.platform ?? null,
    })),
    upcomingEvents: upcomingEvents.map(e => ({
      ...e,
      startTime: e.startTime ?? null,
      endTime: e.endTime ?? null,
      location: e.location ?? null,
      notes: e.notes ?? null,
    })),
    productivityScore: 74,
    burnoutRisk: 38,
    scheduledPostsToday: scheduledToday.length,
    weeklyCalendar,
    aiRecommendations: [
      {
        id: 1,
        type: "batch_content",
        title: "Batch 3 Reels This Weekend",
        description: "Exams next week will be hectic. Record 3 reels this Sunday to keep your streak going.",
        priority: "high",
        actionLabel: "Plan Batch",
      },
      {
        id: 2,
        type: "trending_topic",
        title: "Placement Season is Trending",
        description: "Placement content is getting 3x normal reach this week. Create a 'Day in my life during placements' reel.",
        priority: "high",
        actionLabel: "Generate Script",
      },
      {
        id: 3,
        type: "reschedule",
        title: "Move Tuesday Upload to Thursday",
        description: "You have DSA exam on Wednesday. Posting Tuesday reduces prep time. Thursday 7PM is your best slot.",
        priority: "medium",
        actionLabel: "Reschedule",
      },
      {
        id: 4,
        type: "reuse_template",
        title: "Reuse Your Blue Template",
        description: "Your internship series blue template got 48k views. Reuse it for the new campus placement content.",
        priority: "low",
        actionLabel: "Open Template",
      },
    ],
    quickStats: {
      totalFollowers: 128400,
      totalViews: 2340000,
      contentThisWeek: 4,
      streakDays: 12,
    },
  };

  res.json(summary);
});

export default router;
