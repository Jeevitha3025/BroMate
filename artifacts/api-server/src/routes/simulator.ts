import { Router, type IRouter } from "express";
import { PredictContentPerformanceBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/simulator/predict", async (req, res): Promise<void> => {
  const parsed = PredictContentPerformanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { platform, type, title, hashtags = [] } = parsed.data;

  // Simulate AI prediction with platform-specific modifiers
  const platformModifiers: Record<string, number> = {
    instagram: 1.0,
    youtube: 0.7,
    linkedin: 0.4,
  };
  const mod = platformModifiers[platform] ?? 1.0;

  const viralityBase = 65 + Math.floor(Math.random() * 20);
  const hookStrength = 72 + Math.floor(Math.random() * 18);
  const trendMatch = hashtags.length > 5 ? 78 + Math.floor(Math.random() * 15) : 55 + Math.floor(Math.random() * 20);

  res.json({
    viralityScore: Math.round(viralityBase * mod + (1 - mod) * 50),
    expectedReach: Math.round((85000 + Math.random() * 60000) * mod),
    expectedViews: Math.round((42000 + Math.random() * 35000) * mod),
    watchTimePercent: Math.round((52 + Math.random() * 20) * 10) / 10,
    hookStrength,
    trendMatch,
    overallScore: Math.round((viralityBase * 0.3 + hookStrength * 0.4 + trendMatch * 0.3) * mod + (1 - mod) * 45),
    strengths: [
      "Strong relatable angle — placement + creator duality resonates deeply with 18-24 audience",
      "Hook creates immediate curiosity gap in the first 3 seconds",
      "Hashtag mix balances trending (#placement) and niche (#studentcreator) for maximum discovery",
      "Posted at an AI-recommended time slot for your audience",
    ],
    improvements: [
      "Add a stronger visual hook in the first 1.5 seconds — static openings lose 22% of viewers",
      "Include a mid-video retention hook (text overlay or question) at the 12-15 second mark",
      "Consider tagging 1-2 related creators for collaboration reach boost",
      "Add closed captions — 65% of Instagram reels are watched without sound",
    ],
    bestPostingTime: platform === "instagram" ? "Thursday 7-8 PM" : platform === "youtube" ? "Saturday 10-11 AM" : "Tuesday 8-9 AM",
    competitorBenchmark: `Similar ${type}s on ${platform} in the #studentcreator niche averaged 28K views last month. Your predicted ${Math.round((42000 + Math.random() * 20000) * mod).toLocaleString()} views would put you in the top 12% for this category.`,
  });
});

export default router;
