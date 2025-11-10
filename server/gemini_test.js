// gemini_test.js
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const GEMINI_API_KEY = process.env.HF_API;
if (!GEMINI_API_KEY) {
  console.error("❌ No API key found in .env");
  process.exit(1);
}

console.log("✅ Loaded API key prefix:", GEMINI_API_KEY.slice(0, 10));

const prompt = "Explain AI in one sentence, like I'm 10.";

(async () => {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    console.log("📩 Status:", res.status);
    const data = await res.json();
    console.log("📤 Response:", JSON.stringify(data, null, 2));

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response text";
    console.log("\n💬 Gemini says:", reply);
  } catch (err) {
    console.error("💥 Error:", err.message);
  }
})();
