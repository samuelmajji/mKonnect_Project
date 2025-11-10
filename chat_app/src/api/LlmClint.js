const BACKEND_URL = "http://localhost:3000";

export async function queryLLM(prompt, maxTokens = 100) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/query-llm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, maxTokens }),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch LLM response: ${response.status}`);
    }

    const data = await response.json();
    return data.generated_text || "⚠️ No response generated.";
  } catch (error) {
    console.error("❌ Error querying LLM:", error.message);
    return "An error occurred while generating text.";
  }
}
