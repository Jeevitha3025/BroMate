import { Router, type IRouter } from "express";
import { GenerateReelBody, EditPromptBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/prompts/generate", async (req, res): Promise<void> => {
  const parsed = GenerateReelBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { prompt, platform, tone } = parsed.data;

  // AI-simulated reel generation with rich dummy output
  const result = {
    prompt,
    hook: `POV: You just got placed at ${platform === "linkedin" ? "a top MNC" : "your dream company"} and your college seniors still think you wasted time on reels`,
    script: `SCENE 1 (0-3s): Close-up of laptop screen showing offer letter notification. Shaky hands. Heart rate rising.\n\nSCENE 2 (3-8s): Cut to hostel room. Messy desk with books, ring light, and camera setup. The duality.\n\nSCENE 3 (8-15s): Montage of late-night editing sessions vs early morning exam prep. Split screen.\n\nSCENE 4 (15-22s): Phone notification — 14.2 LPA package. Freeze frame. Text overlay: "They said choose one."\n\nSCENE 5 (22-28s): Creator setup in dorm. Viral reel playing on phone. Stats: 127K views.\n\nSCENE 6 (28-30s): Both laptop and camera on desk. Smiling. Text: "Why not both?" + BroMato logo.`,
    storyboard: [
      { sceneNumber: 1, duration: 3, description: "Extreme close-up: laptop screen showing placement offer letter. Subject's shaking hands in frame.", cameraAngle: "Extreme Close-Up", transition: "Hard Cut", voiceover: null },
      { sceneNumber: 2, duration: 5, description: "Wide shot of hostel room. Messy study desk on left, ring light and camera setup on right. Subject sits center.", cameraAngle: "Wide Shot", transition: "Whip Pan", voiceover: "They said you can't do both." },
      { sceneNumber: 3, duration: 7, description: "Split screen: left side shows 2AM editing session, right side shows 5AM exam prep. Quick cuts.", cameraAngle: "Split Screen / Medium", transition: "Match Cut", voiceover: "Editing at 2AM. Studying at 5AM. Every single day." },
      { sceneNumber: 4, duration: 7, description: "Phone screen notification: placement offer 14.2 LPA. Freeze frame effect with text overlay.", cameraAngle: "Over The Shoulder", transition: "Freeze Frame", voiceover: null },
      { sceneNumber: 5, duration: 6, description: "Screen recording of viral reel analytics: 127K views, 8.2K likes. Satisfying scroll.", cameraAngle: "Screen Capture", transition: "Slide", voiceover: "127 thousand people watched. While I was in the library." },
      { sceneNumber: 6, duration: 2, description: "Final frame: both laptop and camera on desk. Subject smiling confidently at camera.", cameraAngle: "Medium Close-Up", transition: "Fade", voiceover: "Why choose?" },
    ],
    captions: `The grind never looked this good 🎬📚\n\nThey told me to pick between creator and engineer.\nI chose engineer by day, creator by night.\n14.2 LPA + 127K views later — I have zero regrets.\n\nDrop a comment if you're doing the same thing 👇`,
    hashtags: ["#placementseason", "#studentcreator", "#engineerbynight", "#campuslife", "#reelsviral", "#bromato", "#contentcreator", "#bits", "#iit", "#placement2025"],
    cta: "Follow for daily content on balancing college, content creation, and career. New reel every Tuesday and Friday.",
    visualSuggestions: [
      "Use warm amber/golden tones for study scenes, cooler blue tones for editing scenes — contrast tells the story",
      "Add text overlays in a bold, clean sans-serif. No more than 6 words per frame",
      "Use the trending 'freeze frame + text pop' effect on the offer letter reveal",
      "B-roll: keyboard typing close-up, phone notifications, coffee cup, ring light reflection in glasses",
      "Background music: something that builds — start ambient, peaks at the offer reveal",
      "Add subtle film grain overlay for an authentic 'real story' feel",
    ],
    estimatedDurationSeconds: 30,
  };

  res.json(result);
});

router.post("/prompts/edit", async (req, res): Promise<void> => {
  const parsed = EditPromptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { originalContent, editInstruction, contentType } = parsed.data;

  const instructionMap: Record<string, string> = {
    "shorten": "Condensed to the most impactful lines. Removed filler words and redundant sentences.",
    "add subtitles": "Added subtitle markers at each scene transition. Burns-in text for key emotional beats.",
    "replace background": "Background color and setting descriptions updated. New visual context added.",
    "make transitions faster": "Cut transition durations by 40%. Added quick-cut markers between scenes.",
    "generate b-roll": "Added B-roll shot descriptions at key narrative beats. 6 new supplementary shots included.",
    "change tone": "Adjusted language to be more conversational and relatable. Removed formal phrasing.",
  };

  const instruction = editInstruction.toLowerCase();
  let changeKey = "shorten";
  for (const key of Object.keys(instructionMap)) {
    if (instruction.includes(key)) { changeKey = key; break; }
  }

  const edited = originalContent.length > 200
    ? originalContent.slice(0, Math.floor(originalContent.length * 0.65)) + "\n\n[AI-optimized: remaining content condensed for pacing]"
    : originalContent + "\n\n[AI-enhanced: additional detail and flow improvements applied]";

  res.json({
    original: originalContent,
    edited,
    changesSummary: instructionMap[changeKey] ?? `Applied: "${editInstruction}". Content restructured for maximum impact.`,
    suggestions: [
      "Consider adding a B-roll shot at the 8-second mark to maintain visual interest",
      "The hook could be even stronger with a question format — draws viewer curiosity",
      "Add a pattern interrupt (sound, visual cut) at the 15-second mark to re-engage scrollers",
    ],
  });
});

export default router;
