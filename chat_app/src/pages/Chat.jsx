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
      text: "Hello! I'm your sales analytics assistant. Ask me about your sales data, revenue, trends, or best-selling items.",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [salesData, setSalesData] = useState([]);

  // For debugging / dev: LLM raw responses
  const [llmResponse, setLlmResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  // Helper registry — map names to functions and give a short signature/description
  const helperRegistry = {
    getBestSellingItems: {
      fn: getBestSellingItems,
      signature: "getBestSellingItems(data, startDate, endDate) -> [{item, count}]",
      description: "Top items sold in a date range.",
    },
    getSalesTrend: {
      fn: getSalesTrend,
      signature: "getSalesTrend(data, days = 7) -> [{date, total}]",
      description: "Daily revenue totals for the last N days.",
    },
    getDailyRevenue: {
      fn: getDailyRevenue,
      signature: "getDailyRevenue(data, date) -> {date, revenue}",
      description: "Total revenue for a specific date.",
    },
    getAverageOrderValue: {
      fn: getAverageOrderValue,
      signature: "getAverageOrderValue(data, month, year) -> {month, year, avgOrderValue}",
      description: "Average order value for a month.",
    },
    getTotalRevenue: {
      fn: getTotalRevenue,
      signature: "getTotalRevenue(data, startDate, endDate) -> {startDate, endDate, totalRevenue}",
      description: "Total revenue for a date range.",
    },
    getTopRevenueDays: {
      fn: getTopRevenueDays,
      signature: "getTopRevenueDays(data, topN = 3) -> [{date, total}]",
      description: "Days with highest total revenue.",
    },
    getMonthlyRevenue: {
      fn: getMonthlyRevenue,
      signature: "getMonthlyRevenue(data, year) -> [{month, revenue}]",
      description: "Revenue per month for given year.",
    },
    getDailyOrderCount: {
      fn: getDailyOrderCount,
      signature: "getDailyOrderCount(data, days = 7) -> [{date, count}]",
      description: "Number of orders per day for last N days.",
    },
    getLowPerformingItems: {
      fn: getLowPerformingItems,
      signature: "getLowPerformingItems(data, startDate, endDate, threshold = 1) -> [{item, count}]",
      description: "Items with counts <= threshold in date range.",
    },
    getTopRevenueItems: {
      fn: getTopRevenueItems,
      signature: "getTopRevenueItems(data) -> [{item, revenue}]",
      description: "Items contributing most revenue (approx).",
    },
  };

  // Build a concise functions description string to send to LLM
  const functionsDescription = Object.entries(helperRegistry)
    .map(([name, info]) => `- ${name}: ${info.signature} — ${info.description}`)
    .join("\n");

  // convert messages to a textual conversation for prompt context
  const buildConversationText = (msgs) =>
    msgs
      .map((m) => (m.type === "user" ? `User: ${m.text}` : `Assistant: ${m.text}`))
      .join("\n");

  // main handler invoked when user sends input
  const handleSend = async () => {
    if (!input.trim() || loading) return;

    // 1) Add user message to UI immediately
    const userMessage = {
      type: "user",
      text: input,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    const currentMessages = [...messages, userMessage]; // snapshot for prompt building
    setInput("");

    setLoading(true);

    try {
      // ---------------------------
      // STEP A — Router prompt to LLM: ask LLM to choose which helper to call and with what args
      // ---------------------------

      const routerPrompt = [
        `You are a function-router for a sales analytics assistant.`,
        `Available helper functions (name, signature, description):`,
        functionsDescription,
        ``,
        `Conversation history:`,
        buildConversationText(currentMessages.slice(-8)), // last 8 turns for context
        ``,
        `User's latest question: "${userMessage.text}"`,
        ``,
        `Your task: decide which single helper function should be used to compute the correct answer.`,
        `Reply ONLY with a valid JSON object (no extra text) in this exact schema:`,
        `{"function":"<functionName>","args":{ <argName>: <value>, ... }}`,
        ``,
        `Rules:`,
        `- functionName must be one of the helper names listed above.`,
        `- args must be valid and minimal (dates as "YYYY-MM-DD", months as numbers, days as integers).`,
        `- If you cannot map the question to a function, return {"function":null,"args":{}}.`,
        ``,
        `Examples:`,
        `User: "What were our best-selling items yesterday?"`,
        `Router answer: {"function":"getBestSellingItems","args":{"startDate":"2025-11-08","endDate":"2025-11-08"}}`,
        ``,
        `Return the JSON now.`
      ].join("\n");

      // Send router prompt
      const routerRaw = await queryLLM(routerPrompt);
      setLlmResponse((prev) => ({ ...prev, routerRaw }));
      console.log("Router raw response:", routerRaw);

      // Try to extract JSON from routerRaw
      let routerJson = null;
      try {
        // some LLMs wrap JSON in text — try to locate first { ... }
        const firstBrace = routerRaw.indexOf("{");
        const lastBrace = routerRaw.lastIndexOf("}");
        if (firstBrace !== -1 && lastBrace !== -1) {
          const jsonText = routerRaw.slice(firstBrace, lastBrace + 1);
          routerJson = JSON.parse(jsonText);
        } else {
          // fallback: try direct parse (if it's pure JSON)
          routerJson = JSON.parse(routerRaw);
        }
      } catch (e) {
        console.error("Failed to parse router JSON:", e, "raw:", routerRaw);
      }

      // If routerJson indicates no function, ask LLM directly for final reply without helpers
      if (!routerJson || !routerJson.function) {
        // Ask LLM to answer directly using only conversation context
        const fallbackPrompt = [
          `You are a helpful sales analytics assistant. The user asked: "${userMessage.text}".`,
          `You don't have permission to run backend analytics for this question or no suitable helper was chosen.`,
          `Based on the conversation history:`,
          buildConversationText(currentMessages.slice(-8)),
          ``,
          `Answer the user's question to the best of your ability, but be explicit and say you could provide exact numbers if given access to the sales data.`,
        ].join("\n");

        const fallbackReply = await queryLLM(fallbackPrompt);
        // append bot message
        const botMessage = { type: "bot", text: fallbackReply, timestamp: new Date().toLocaleTimeString() };
        setMessages((prev) => [...prev, botMessage]);
        setLoading(false);
        return;
      }

      // ---------------------------
      // STEP A result: call helper locally
      // ---------------------------
      const { function: fnName, args } = routerJson;
      console.log("Router chose:", fnName, args);

      const helperEntry = helperRegistry[fnName];
      if (!helperEntry) {
        const botMessage = {
          type: "bot",
          text: `Sorry — I couldn't find the helper function "${fnName}".`,
          timestamp: new Date().toLocaleTimeString(),
        };
        setMessages((prev) => [...prev, botMessage]);
        setLoading(false);
        return;
      }

      // prepare arguments in a safe manner
      let helperOutput;
      try {
        // call functions based on name and args — keep flexible mapping for common arg names
        switch (fnName) {
          case "getBestSellingItems":
            helperOutput = helperEntry.fn(salesData, args.startDate, args.endDate);
            break;
          case "getSalesTrend":
            helperOutput = helperEntry.fn(salesData, args.days ?? 7);
            break;
          case "getDailyRevenue":
            helperOutput = helperEntry.fn(salesData, args.date);
            break;
          case "getAverageOrderValue":
            helperOutput = helperEntry.fn(salesData, args.month, args.year);
            break;
          case "getTotalRevenue":
            helperOutput = helperEntry.fn(salesData, args.startDate, args.endDate);
            break;
          case "getTopRevenueDays":
            helperOutput = helperEntry.fn(salesData, args.topN ?? 3);
            break;
          case "getMonthlyRevenue":
            helperOutput = helperEntry.fn(salesData, args.year);
            break;
          case "getDailyOrderCount":
            helperOutput = helperEntry.fn(salesData, args.days ?? 7);
            break;
          case "getLowPerformingItems":
            helperOutput = helperEntry.fn(salesData, args.startDate, args.endDate, args.threshold ?? 1);
            break;
          case "getTopRevenueItems":
            helperOutput = helperEntry.fn(salesData);
            break;
          default:
            helperOutput = { error: "Unhandled function" };
        }
      } catch (err) {
        console.error("Error calling helper:", err);
        helperOutput = { error: "Helper execution failed" };
      }

      console.log("Helper output:", helperOutput);

      // ---------------------------
      // STEP B — send helper output and conversation to LLM to generate final user-friendly response
      // ---------------------------
      const finalPrompt = [
        `You are a helpful sales analytics assistant that receives precise analytics results from internal helper functions.`,
        `Conversation history:`,
        buildConversationText(currentMessages.slice(-8)),
        ``,
        `User asked: "${userMessage.text}"`,
        ``,
        `You requested the helper: ${fnName} with args ${JSON.stringify(args)}.`,
        `Here is the helper output (raw JSON):`,
        JSON.stringify(helperOutput, null, 2),
        ``,
        `Write a concise, friendly, human-readable answer for the user (2-4 sentences).`,
        `Also include one short actionable insight if applicable.`,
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
      console.error("Error in multi-step flow:", err);
      const errMsg = { type: "bot", text: "Sorry — something went wrong when processing your request.", timestamp: new Date().toLocaleTimeString() };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
  };

  useEffect(() => {
    async function loadSales() {
      try {
        const data = await fetchSales();
        const simplified = data.orders
          .filter((order) => order.state === "locked")
          .map((order) => ({
            orderId: order.orderId,
            date: order.createdTime?.slice(0, 10),
            total: order.total ? order.total / 100 : 0,
            items: order.lineItems?.map((li) => li.name) || [],
            state: order.state,
          }));
        setSalesData(simplified);
      } catch (error) {
        console.error("Error fetching sales:", error);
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
                placeholder="Ask about sales, revenue, trends, or products..."
                className="input-field"
              />
              <button onClick={handleSend} className="send-btn" disabled={loading}>
                <Send className="send-icon" />
                {loading ? "Thinking..." : "Send"}
              </button>
            </div>
          </div>

          {/* Debug: show raw LLM outputs */}
          {llmResponse && (
            <div className="llm-response">
              <h3>LLM Debug (router & final)</h3>
              <pre style={{ maxHeight: 240, overflow: "auto" }}>{JSON.stringify(llmResponse, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}