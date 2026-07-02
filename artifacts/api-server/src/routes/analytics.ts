import { Router, type IRouter } from "express";
import { GetContentAnalyticsParams, GetGrowthChartQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analytics/overview", async (_req, res): Promise<void> => {
  res.json({
    totalFollowers: 128400,
    totalViews: 2340000,
    totalLikes: 164000,
    avgEngagement: 5.8,
    bestPerformingPlatform: "instagram",
    contentPublishedThisMonth: 11,
    viewsThisWeek: 48200,
    followersGainedThisMonth: 3800,
    platformBreakdown: [
      { platform: "instagram", followers: 84200, views: 1820000, engagement: 6.8, growth: 12.4 },
      { platform: "youtube", followers: 31600, views: 412000, engagement: 4.2, growth: 8.1 },
      { platform: "linkedin", followers: 12600, views: 108000, engagement: 3.1, growth: 5.6 },
    ],
    aiCoachInsight: "Your Instagram reels are crushing it — the placement content series drove a 12.4% follower spike this month. Your hook strength has improved significantly: average watch-through rate is now 68% vs 42% six weeks ago. Thursday 8PM uploads consistently outperform your other slots by 31%. Your LinkedIn engagement is growing slowly — consider cross-posting your career reels as native LinkedIn videos for 3-4x the reach.",
  });
});

router.get("/analytics/content/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetContentAnalyticsParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const retentionCurve = [
    { second: 0, retentionPercent: 100 },
    { second: 3, retentionPercent: 88 },
    { second: 6, retentionPercent: 74 },
    { second: 9, retentionPercent: 68 },
    { second: 12, retentionPercent: 71 },
    { second: 15, retentionPercent: 65 },
    { second: 18, retentionPercent: 58 },
    { second: 21, retentionPercent: 52 },
    { second: 24, retentionPercent: 61 },
    { second: 27, retentionPercent: 48 },
    { second: 30, retentionPercent: 42 },
  ];

  res.json({
    contentId: params.data.id,
    title: "POV: Getting placed at 14 LPA while running a creator page",
    views: 127400,
    likes: 8200,
    comments: 342,
    shares: 1100,
    watchTimePercent: 68.4,
    hookStrength: 88,
    retentionCurve,
    aiExplanation: "This reel's exceptional performance was driven by three factors: (1) A relatable hook that created immediate curiosity — the tension between 'creator vs engineer' is universally felt by your audience. (2) The freeze-frame moment at the offer letter reveal (12-second mark) caused a retention spike — viewers rewatched that moment. (3) You posted at 7PM Thursday which matched peak activity for 18-24 year olds in Tier 1 cities.",
    aiImprovements: [
      "The 18-22 second segment had the steepest drop — add a pattern interrupt (sound effect or text pop) to re-engage",
      "Replies in comments were 78% placement-related — your next video should directly address 'How I prepared' for algorithm continuity",
      "Caption was too long for mobile — front-load the most important hook in the first line",
      "Add a chapter marker or mid-roll CTA to improve average view duration",
    ],
    suggestedNextContent: [
      "How I managed 127K views + DSA rounds simultaneously — behind the scenes",
      "My actual screen time during placement season (it's not what you think)",
      "Rating college content creators by how they handle exam season (roast format)",
      "The editing setup that got me from 2K to 84K followers — full room tour",
    ],
  });
});

router.get("/analytics/growth-chart", async (req, res): Promise<void> => {
  const parsed = GetGrowthChartQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { period = "30d", platform = "all" } = parsed.data;

  const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
  const multipliers: Record<string, number> = { instagram: 1, youtube: 0.28, linkedin: 0.09, all: 1.37 };
  const mult = multipliers[platform ?? "all"] ?? 1;

  const dataPoints = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const base = 3500 + i * 80;
    const spike = (i === Math.floor(days * 0.6) || i === Math.floor(days * 0.8)) ? 8000 : 0;
    return {
      date: d.toISOString().split("T")[0],
      value: Math.floor((base + spike + Math.random() * 2000) * mult),
      label: null,
    };
  });

  res.json(dataPoints);
});

export default router;
