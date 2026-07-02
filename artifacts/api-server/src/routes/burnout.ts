import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/burnout/status", async (_req, res): Promise<void> => {
  const weeklyTrend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const values = [28, 32, 41, 38, 45, 40, 38];
    return {
      date: d.toISOString().split("T")[0],
      value: values[i],
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
    };
  });

  res.json({
    riskPercent: 38,
    riskLevel: "moderate",
    editingHoursThisWeek: 14.5,
    studyWorkloadScore: 62,
    postingFrequency: 4,
    upcomingDeadlinesCount: 3,
    factors: [
      { label: "Editing Hours", value: "14.5 hrs this week", severity: "medium" },
      { label: "Study Workload", value: "62/100 — Moderate", severity: "medium" },
      { label: "Posting Frequency", value: "4 posts/week", severity: "low" },
      { label: "Upcoming Deadlines", value: "3 deadlines in 7 days", severity: "high" },
    ],
    recommendations: [
      {
        action: "batch_content",
        title: "Batch Content This Sunday",
        description: "Record 3 reels in one 2-hour session this Sunday to cover next week's load without daily pressure.",
        urgency: "this_week",
      },
      {
        action: "reuse_template",
        title: "Reuse Your Top Templates",
        description: "Your placement series template already works. Use it for 2 more episodes instead of building from scratch.",
        urgency: "immediate",
      },
      {
        action: "take_break",
        title: "No Content Wednesday",
        description: "You have a DSA viva on Wednesday. Declare it a no-content day and focus on your exam. Your audience will wait.",
        urgency: "immediate",
      },
      {
        action: "shift_schedule",
        title: "Push Friday Upload to Saturday",
        description: "Moving Friday's scheduled post to Saturday afternoon reduces pressure and hits a higher-engagement slot.",
        urgency: "this_week",
      },
    ],
    weeklyTrend,
  });
});

export default router;
