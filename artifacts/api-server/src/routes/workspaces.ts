import { Router, type IRouter } from "express";
import { GetWorkspaceStatsParams } from "@workspace/api-zod";

const router: IRouter = Router();

const WORKSPACE_DATA = {
  instagram: {
    platform: "instagram",
    handle: "@arjun.creates",
    followers: 84200,
    totalViews: 1820000,
    totalContent: 67,
    draftsCount: 5,
    scheduledCount: 3,
    publishedCount: 59,
    avgEngagementRate: 6.8,
    lastPostDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  },
  youtube: {
    platform: "youtube",
    handle: "@ArjunCreates",
    followers: 31600,
    totalViews: 412000,
    totalContent: 24,
    draftsCount: 2,
    scheduledCount: 1,
    publishedCount: 21,
    avgEngagementRate: 4.2,
    lastPostDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  },
  linkedin: {
    platform: "linkedin",
    handle: "Arjun Mehta",
    followers: 12600,
    totalViews: 108000,
    totalContent: 18,
    draftsCount: 3,
    scheduledCount: 2,
    publishedCount: 13,
    avgEngagementRate: 3.1,
    lastPostDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  },
};

router.get("/workspaces", async (_req, res): Promise<void> => {
  res.json(Object.values(WORKSPACE_DATA));
});

router.get("/workspaces/:platform/stats", async (req, res): Promise<void> => {
  const rawPlatform = Array.isArray(req.params.platform) ? req.params.platform[0] : req.params.platform;
  const params = GetWorkspaceStatsParams.safeParse({ platform: rawPlatform });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { platform } = params.data;

  const weeklyViews = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const multipliers = { instagram: 1, youtube: 0.3, linkedin: 0.1 };
    return {
      date: d.toISOString().split("T")[0],
      value: Math.floor((Math.random() * 15000 + 5000) * (multipliers[platform] ?? 1)),
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
    };
  });

  const topContent = [
    {
      id: 1,
      title: "POV: Getting placed at 14 LPA while running a creator page",
      type: "reel" as const,
      platform,
      status: "published" as const,
      hashtags: ["#placement", "#studentcreator"],
      views: 127400,
      likes: 8200,
      comments: 342,
      shares: 1100,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnailUrl: null,
      script: null,
      hook: null,
      captions: null,
      scheduledAt: null,
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      title: "Day in my life — Internship + Content Creation",
      type: "reel" as const,
      platform,
      status: "published" as const,
      hashtags: ["#internship", "#dayinmylife"],
      views: 84300,
      likes: 5600,
      comments: 218,
      shares: 780,
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnailUrl: null,
      script: null,
      hook: null,
      captions: null,
      scheduledAt: null,
      publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const bestTimesByPlatform = {
    instagram: ["Tuesday 7PM", "Thursday 8PM", "Saturday 11AM", "Sunday 6PM"],
    youtube: ["Saturday 10AM", "Sunday 3PM", "Wednesday 6PM"],
    linkedin: ["Tuesday 8AM", "Wednesday 12PM", "Thursday 9AM"],
  };

  res.json({
    platform,
    weeklyViews,
    topContent,
    bestPostingTimes: bestTimesByPlatform[platform],
    audienceInsights: {
      ageGroup: "18-24 years (72%)",
      topLocations: ["Mumbai", "Bangalore", "Delhi", "Hyderabad", "Pune"],
      activeHours: ["7PM-10PM", "12PM-2PM", "8AM-9AM"],
      genderSplit: { male: 58, female: 38, other: 4 },
    },
  });
});

export default router;
