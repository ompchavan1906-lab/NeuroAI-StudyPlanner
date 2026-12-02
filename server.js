require("dotenv").config();
const express = require("express");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(express.json({ limit: "20kb" }));
app.use("/api/", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many AI requests. Please wait 15 minutes and try again." }
}));

app.use(express.static(path.join(__dirname)));

app.post("/api/study-plan", async (req, res) => {
  const { subject, days, hours, level, goal, context = "" } = req.body || {};

  if (typeof subject !== "string" || !subject.trim() || subject.length > 120) {
    return res.status(400).json({ error: "Enter a subject or study goal (maximum 120 characters)." });
  }
  if (!Number.isInteger(Number(days)) || Number(days) < 1 || Number(days) > 90) {
    return res.status(400).json({ error: "Days must be between 1 and 90." });
  }
  if (!Number.isInteger(Number(hours)) || Number(hours) < 1 || Number(hours) > 12) {
    return res.status(400).json({ error: "Daily study hours must be between 1 and 12." });
  }
  if (typeof context !== "string" || context.length > 800) {
    return res.status(400).json({ error: "Context must be 800 characters or fewer." });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: "Gemini API key is missing. Add GEMINI_API_KEY to your local .env file, then restart the server." });
  }

  const prompt = `Create a realistic personalized study plan.
Subject / goal: ${subject.trim()}
Time available: ${Number(days)} days
Study time: ${Number(hours)} hours per day
Current level: ${String(level || "intermediate").slice(0, 30)}
Goal type: ${String(goal || "exam preparation").slice(0, 80)}
Weak areas / context: ${context.trim() || "Not provided"}
Total available study time: ${Number(days) * Number(hours)} hours.

Return a clear plan in Markdown with:
1. Brief strategy and assumptions (do not invent official exam weightage).
2. Day-by-day schedule grouped sensibly if the period is long.
3. Daily study blocks that fit the available hours, including short breaks.
4. Active recall and spaced revision.
5. Practice tasks and checkpoints.
6. Final revision advice.
Use beginner-friendly language, specific actions, and realistic workload. Avoid generic motivational filler.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.65, maxOutputTokens: 2500 }
        })
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Gemini API returned status", response.status);
      const message = response.status === 429
        ? "Gemini free-tier quota or rate limit reached. Wait and try again."
        : "Gemini API request failed. Check your API key and model settings.";
      return res.status(response.status === 429 ? 429 : 502).json({ error: message });
    }

    const plan = (data.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("\n")
      .trim();

    if (!plan) return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    return res.json({ plan });
  } catch (error) {
    console.error("Study plan request failed:", error.message);
    return res.status(500).json({ error: "Could not connect to Gemini. Check your internet connection and try again." });
  }
});

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NeuroAI running at http://localhost:${PORT}`);
});
