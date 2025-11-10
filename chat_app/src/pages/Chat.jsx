import React, { useState, useEffect } from "react";
import "../styles/chat.css";
import {
  getBestSellingItems,
  getSalesTrend,
  getDailyRevenue,
  getAverageOrderValue,
  getTotalRevenue,
  getTopRevenueDays,
  getMonthlyRevenue,
  getDailyOrderCount,
  getLowPerformingItems,
  getTopRevenueItems,
  getTopCustomers,
  getTopEmployees,
  getMostProfitableProducts,
} from "../utils/helperfunctions.js";
import { Send } from "lucide-react";
import { fetchSales } from "../api/fetchSales";
import { queryLLM } from "../api/llmClint";
import Header from "../components/Header";
import Messages from "../components/MessageArea";
import QuickQuestions from "../components/QuickQuestion";

export default function SalesAnalytics() {
  const [messages, setMessages] = useState([
    {
      type: "bot",
      text: "Hello! I'm your sales analytics assistant. Ask me about your sales data, revenue, top products, or customer insights.",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [salesData, setSalesData] = useState([]);
  const [llmResponse, setLlmResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🧠 Helper function registry
  const helperRegistry = {
    getBestSellingItems: {
      fn: getBestSellingItems,
      signature:
        "getBestSellingItems(data, startDate, endDate) -> [{item, count}]",
      description: "Top-selling items within a given date range.",
    },
    getSalesTrend: {
      fn: getSalesTrend,
      signature: "getSalesTrend(data, days = 7) -> [{date, total}]",
      description: "Shows revenue trend for the past N days.",
    },
    getDailyRevenue: {
      fn: getDailyRevenue,
      signature: "getDailyRevenue(data, date) -> {date, revenue}",
      description: "Total revenue on a specific day.",
    },
    getAverageOrderValue: {
      fn: getAverageOrderValue,
      signature:
        "getAverageOrderValue(data, month, year) -> {month, year, avgOrderValue}",
      description: "Average order value for a month.",
    },
    getTotalRevenue: {
      fn: getTotalRevenue,
      signature:
        "getTotalRevenue(data, startDate, endDate) -> {startDate, endDate, totalRevenue}",
      description: "Total revenue between two dates.",
    },
    getTopRevenueDays: {
      fn: getTopRevenueDays,
      signature: "getTopRevenueDays(data, topN = 3) -> [{date, total}]",
      description: "Days with highest overall sales.",
    },
    getMonthlyRevenue: {
      fn: getMonthlyRevenue,
      signature: "getMonthlyRevenue(data, year) -> [{month, revenue}]",
      description: "Month-wise revenue summary for a given year.",
    },
    getDailyOrderCount: {
      fn: getDailyOrderCount,
      signature: "getDailyOrderCount(data, days = 7) -> [{date, count}]",
      description: "Number of orders per day for recent N days.",
    },
    getLowPerformingItems: {
      fn: getLowPerformingItems,
      signature:
        "getLowPerformingItems(data, startDate, endDate, threshold = 1) -> [{item, count}]",
      description: "Items with very few or no sales in a given period.",
    },
    getTopRevenueItems: {
      fn: getTopRevenueItems,
      signature: "getTopRevenueItems(data, topN = 5) -> [{item, revenue}]",
      description: "Products generating the highest total revenue.",
    },
    getTopCustomers: {
      fn: getTopCustomers,
      signature:
        "getTopCustomers(data, topN = 5) -> [{customerId, totalSpent}]",
      description: "Customers who spent the most money.",
    },
    getTopEmployees: {
      fn: getTopEmployees,
      signature:
        "getTopEmployees(data, topN = 5) -> [{employeeId, totalSales}]",
      description: "Employees with the highest total sales.",
    },
    getMostProfitableProducts: {
      fn: getMostProfitableProducts,
      signature:
        "getMostProfitableProducts(data, topN = 5) -> [{item, profit}]",
      description: "Products generating the most profit.",
    },
  };

  const functionsDescription = Object.entries(helperRegistry)
    .map(([name, info]) => `- ${name}: ${info.signature} — ${info.description}`)
    .join("\n");

  const buildConversationText = (msgs) =>
    msgs
      .map((m) =>
        m.type === "user" ? `User: ${m.text}` : `Assistant: ${m.text}`
      )
      .join("\n");

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMessage = {
      type: "user",
      text: input,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    const currentMessages = [...messages, userMessage];
    setInput("");
    setLoading(true);
    try {
      // 🧩 Step 1: Ask LLM which helper function to use
      const routerPrompt = [
        `You are a router for a sales analytics assistant. Remember that todays date is ${new Date()
          .toISOString()
          .slice(0, 10)}.`,
        `Based on the user's question and the conversation history, decide which helper function to call and with what arguments.`,
        ``,
        `Here are the available functions:`,
        functionsDescription,
        ``,
        `Conversation history:`,
        buildConversationText(currentMessages.slice(-8)),
        ``,
        `User's latest question: "${userMessage.text}"`,
        ``,
        `Reply with ONLY a JSON object in this exact schema:`,
        `{"function":"<functionName>","args":{<argName>:<value>}}`,
        `If you can't map the question to a function, respond {"function":null,"args":{}}.`,
        ``,
        `Examples:`,
        `User: "Show me top customers this month"`,
        `Answer: {"function":"getTopCustomers","args":{"topN":5}}`,
        `User: "Which items made the most revenue last week?"`,
        `Answer: {"function":"getTopRevenueItems","args":{}}`,
      ].join("\n");
      const routerRaw = await queryLLM(routerPrompt);
      setLlmResponse((prev) => ({ ...prev, routerRaw }));
      console.log("Router response:", routerRaw);
      // 🧩 Step 2: Parse JSON safely
      let routerJson = null;
      try {
        const firstBrace = routerRaw.indexOf("{");
        const lastBrace = routerRaw.lastIndexOf("}");
        if (firstBrace !== -1 && lastBrace !== -1)
          routerJson = JSON.parse(routerRaw.slice(firstBrace, lastBrace + 1));
        else routerJson = JSON.parse(routerRaw);
      } catch (err) {
        console.error("Failed to parse router JSON:", err);
      }
      // If router fails to find a helper function → fallback to direct LLM answer
      if (!routerJson || !routerJson.function) {
        console.warn(
          "⚠️ No matching helper function — falling back to direct LLM reply."
        );

        const fallbackPrompt = [
          `You are a helpful and intelligent sales analytics assistant.`,
          `The user asked: "${userMessage.text}".`,
          `You don't have a specific analytics helper function for this query.`,
          ``,
          `You still have access to structured sales data (sample below):`,
          JSON.stringify(salesData.slice(0, 5), null, 2),
          ``,
          `Write a clear, concise answer based on your understanding of the question.`,
          `If the question is general or conceptual, give a helpful explanation.`,
          `If the question requires data, describe what insights could be provided (without making up fake numbers).`,
          ``,
          `Format your response with:`,
          `• Bold title summarizing the response`,
          `• Bullet points for clarity`,
          `• End with one short 💡 Insight`,
        ].join("\n");

        const fallbackReply = await queryLLM(fallbackPrompt);
        console.log("Fallback LLM reply:", fallbackReply);

        const botMessage = {
          type: "bot",
          text: fallbackReply,
          timestamp: new Date().toLocaleTimeString(),
        };
        setMessages((prev) => [...prev, botMessage]);
        setLoading(false);
        return;
      }
      const { function: fnName, args } = routerJson;
      console.log("Router chose:", fnName, args);
      const helperEntry = helperRegistry[fnName];
      if (!helperEntry) {
        helperEntry = undefined;
        const botMessage = {
          type: "bot",
          text: `Sorry — I couldn’t find the helper function "${fnName}".`,
          timestamp: new Date().toLocaleTimeString(),
        };
        setMessages((prev) => [...prev, botMessage]);
        setLoading(false);
        return;
      }
      // 🧩 Step 3: Execute the chosen helper
      let helperOutput;
      try {
        helperOutput = helperEntry.fn(salesData, ...Object.values(args || {}));
      } catch (err) {
        console.error("Error calling helper:", err);
        helperOutput = { error: "Helper execution failed" };
      }
      console.log("Helper output:", helperOutput);
      // 🧩 Step 4: Ask LLM to format the final response
      const finalPrompt = [
        `You are a clear, friendly, and professional sales analytics assistant.`,
        `Your goal is to summarize the helper output as a short, well-structured report.`,
        ``,
        `=== Context ===`,
        `Conversation history:`,
        buildConversationText(currentMessages.slice(-8)),
        ``,
        `User asked: "${userMessage.text}"`,
        `Helper used: ${fnName}`,
        `Arguments: ${JSON.stringify(args, null, 2)}`,
        ``,
        `=== Helper Output ===`,
        JSON.stringify(helperOutput, null, 2),
        ``,
        `=== Output Formatting Rules ===`,
        `1. Use a **title** summarizing the main insight (in bold).`,
        `2. Present findings as **clear bullet points** (• or numbered).`,
        `3. Include concise metrics with labels — e.g., “• Total revenue: $12,340”.`,
        `4. End with a short section called "💡 Insight" — 1 actionable takeaway or suggestion.`,
        `5. Avoid long paragraphs or explanations.`,
        ``,
        `Example Format:
  **Top-Selling Products (Past Week)**
  • Product A – 120 units sold
  • Product B – 95 units sold
  • Product C – 80 units sold

  💡 Insight: Restock Product A soon — demand is consistently high.`,
        ``,
        `Now, generate the final answer following this structure exactly.`,
      ].join("\n");
      const finalRaw = await queryLLM(finalPrompt);
      setLlmResponse((prev) => ({ ...prev, finalRaw }));
      console.log("Final LLM raw:", finalRaw);
      const botMessage = {
        type: "bot",
        text: finalRaw,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error("Error in flow:", err);
      const errMsg = {
        type: "bot",
        text: "Sorry — something went wrong while processing your request.",
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => setInput(question);

  // 🧩 Load & preprocess sales data
  useEffect(() => {
    async function loadSales() {
      try {
        const data = await fetchSales();
        const simplified =
          data.orders
            .filter((o) => o.state === "locked")
            .map((o) => ({
              orderId: o.orderId,
              date: o.createdTime?.slice(0, 10),
              total: o.total ? o.total / 100 : 0,
              currency: o.currency || "USD",
              employeeId: o.employeeId || "Unknown",
              customerId: o.customerId || null,
              items:
                o.lineItems?.map((li) => ({
                  name: li.name,
                  price: li.price ? li.price / 100 : 0,
                  quantity: li.quantity || 1, // ✅ Added quantity support (defaults to 1 if missing)
                  itemCode: li.itemCode || null,
                })) || [],
              discountCount: o.discounts?.length || 0,
              state: o.state,
            })) || [];
        setSalesData(simplified); // ✅ Fixed: simplified.slice -> simplified (slice() is redundant here)
      } catch (err) {
        console.error("Error fetching sales:", err);
      }
    }
    loadSales();
  }, []);

  return (
    <div className="container">
      <Header />
      <div className="main-content">
        <div className="chat-container">
          <Messages messages={messages} loading={loading} />
          <QuickQuestions handleQuickQuestion={handleQuickQuestion} />
          <div className="input-area">
            <div className="input-flex">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask about sales, customers, or performance..."
                className="input-field"
              />
              <button
                onClick={handleSend}
                className="send-btn"
                disabled={loading}
              >
                <Send className="send-icon" />
                {loading ? "Thinking..." : "Send"}
              </button>
            </div>
          </div>
          {/* {llmResponse && (
            <div className="llm-response">
              <h3>🧩 LLM Debug (Router + Final)</h3>
              <pre style={{ maxHeight: 240, overflow: "auto" }}>
                {JSON.stringify(llmResponse, null, 2)}
              </pre>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
}
