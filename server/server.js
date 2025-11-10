// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config(); // Load .env

const app = express();
app.use(cors());
app.use(express.json());

// POST route: Query Gemini
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is alive ✅" });
});

app.post("/api/query-llm", async (req, res) => {
  console.log("Received /api/query-llm request");
  const { prompt, maxTokens = 300 } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }
  const GEMINI_API_KEY = process.env.HF_API; // ← Your Gemini key in .env
  if (!GEMINI_API_KEY) {
    return res
      .status(500)
      .json({ error: "Gemini API key not found in .env (HF_API)" });
  }

  try {
    // ✅ Updated endpoint to match what worked in Postman
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topP: 0.95,
            topK: 64,
            maxOutputTokens: maxTokens,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error("Gemini API Error:", errText);
      return res.status(response.status).json({ error: errText });
    }

    const data = await response.json();
    console.log("Gemini Response:", JSON.stringify(data, null, 2));

    // ✅ Extract clean text output
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "No response text found";

    res.json({ generated_text: reply });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "Failed to query Gemini." });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🚀 Using Gemini 2.5 Flash`);
});
