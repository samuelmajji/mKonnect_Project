const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export async function queryLLM(prompt, maxTokens = 300) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/query-llm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, maxTokens }),
    });

    if (!response.ok) throw new Error("Failed to fetch LLM response");

    const data = await response.json();
    return data[0]?.generated_text || "⚠️ No response generated.";
  } catch (error) {
    console.error("❌ Error querying LLM:", error.message);
    return "An error occurred while generating text.";
  }
}