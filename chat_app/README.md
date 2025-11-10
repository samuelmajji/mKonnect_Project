# 🧠 SalesConnect — AI-Powered Sales Analytics Assistant

SalesConnect is an **AI-driven sales analytics dashboard** built with **React**, **Node.js**, and **LLM integration (OpenAI / Hugging Face / Gemini)**.  
It allows users to **chat naturally** about their sales data — asking things like:

> 💬 "What were our best-selling items yesterday?"  
> 💬 "Show me the sales trend for last week."  
> 💬 "How much revenue did we make today?"

Under the hood, SalesConnect automatically routes queries through a **multi-turn AI pipeline**:

1. Detects intent →
2. Runs appropriate helper functions (like `getBestSellingItems`, `getSalesTrend`) on local data →
3. Sends computed results to an LLM →
4. Returns a natural, conversational insight to the user.

---

## 🚀 Features

✅ **Natural Language Queries** — Ask any question about your sales, revenue, or product trends.  
✅ **AI Routing System** — The LLM dynamically decides which helper function to run.  
✅ **Data Privacy First** — Only summary statistics are sent to the LLM, not raw customer data.  
✅ **Multi-turn Conversations** — The chat remembers previous context for follow-up questions.  
✅ **Custom Helper Functions** — Modular functions to compute real analytics from your data.  
✅ **Responsive Chat UI** — Clean interface built with React + Lucide icons.  
✅ **Backend Proxy Server** — Secure Node.js server handling API requests and keys.

---

## 🧩 Architecture Overview

┌────────────────────────────────────────────────────────────┐
│ User Query │
└────────────────────────────────────────────────────────────┘
│
▼
┌──────────────────────────┐
│ React Chat Interface │
└──────────────────────────┘
│
▼
┌──────────────────────────┐
│ Intent Detection (LLM) │
│ → chooses helper fn │
└──────────────────────────┘
│
▼
┌──────────────────────────┐
│ Local Helper Functions │
│ (calculate trends, etc.) │
└──────────────────────────┘
│
▼
┌──────────────────────────┐
│ LLM Summary Generation │
│ (friendly response) │
└──────────────────────────┘
│
▼
┌──────────────────────────┐
│ Chat Response to User │
└──────────────────────────┘

---

## 🧠 Helper Functions (Core Analytics)

| Function                | Description                                    |
| ----------------------- | ---------------------------------------------- |
| `getBestSellingItems`   | Finds top-selling items for a given date range |
| `getSalesTrend`         | Calculates daily sales totals for past N days  |
| `getDailyRevenue`       | Returns total revenue for a given date         |
| `getAverageOrderValue`  | Calculates average order value for a month     |
| `getTotalRevenue`       | Computes total revenue between two dates       |
| `getTopRevenueDays`     | Lists highest revenue days                     |
| `getLowPerformingItems` | Identifies slow-selling items                  |
| `getMonthlyRevenue`     | Returns revenue for each month in a year       |

All helper functions are defined in:
src/utils/helperfunctions.js

---

## 🧩 Project Structure

MKONNECT_ASSIGNMENT
	•	chat_app
        •	public
        •	src
            •	api
            •	assets
            •	components
            •	pages
            •	styles
            •	utils
        •	.env
        •	App.css
        •	App.jsx
        •	index.css
        •	main.jsx
        •	.gitignore
        •	eslint.config.js
        •	image.png
        •	index.html
        •	package-lock.json
        •	package.json
        •	postcss.config.js
        •	README.md
        •	tailwind.config.js
        •	vite.config.js
	•	server
        •	node_modules
        •	.env
        •	.gitignore
        •	gemini_test.js
        •	package-lock.json
        •	package.json
        •	server.js
    •	.env.example

## ⚙️ Tech Stack

**Frontend:**

- React 18 + Vite
- Lucide React Icons
- Modular components (Header, Messages, QuickQuestions)

**Backend:**

- Node.js + Express + CORS
- Environment config via dotenv
- Gemini

**AI:**

- Google Gemini

---

🧠 Example Interaction

User:

“Show me top 3 products by revenue?”

Assistant (under the hood): 1. LLM decides → use getTopProductsByRevenue(salesData, 3) 2. Helper function runs locally → returns a sorted list of products with revenue totals. 3. LLM rephrases results clearly.

Response:

Top 3 Products by Revenue
• Custom Item: $670.80 revenue
• Diesel: $300.42 revenue
• Gas: $105.00 revenue

💡 Insight: “Custom Item” is the clear revenue leader — investigate what’s driving its success to replicate or further optimize its performance.

⸻

User:

“How many orders did we get in the last 7 days?”

Assistant (under the hood): 1. LLM decides → use getOrderCount(salesData, 7) 2. Helper function runs locally → returns order count data (only found for November 10, 2025). 3. LLM rephrases the response in a user-friendly way.

Response:

Order Count on November 10, 2025
• Orders received: 489

💡 Insight: The current dataset includes order data for only a single day. To calculate the full 7-day total, additional daily order counts or aggregate data would be needed.

## 🧰 Environment Variables

Create a `.env` file in `/server` with:

PORT=5000
HF_TOKEN=hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_BACKEND_URL=http://localhost:5000
VITE_API_END=https://sandbox.mkonnekt.net/ch-portal/api/v1/orders/recent

---

## 🚀 How to Run Locally

### 1️⃣ Clone & Install

```bash
git clone https://github.com/yourusername/SalesConnect.git
cd SalesConnect
npm install

2️⃣ Run Backend
cd server
npm install
node server.js

3️⃣ Run Frontend
cd ..
npm run dev




**🧠 Design Decisions**

1.	Modular Architecture
The project follows a clean separation of concerns — the frontend (React) handles UI and analytics visualization, while the backend (Express) manages API communication with the Gemini AI model.
2.	Hybrid Intelligence Approach
Combined rule-based local analytics (using helper functions) with LLM-based reasoning for natural language understanding and response generation.
3.	Client-Side Data Processing
All numerical analytics (totals, trends, top items, etc.) are computed locally for faster performance and data privacy. Only summaries and queries are sent to the LLM.
4.	Two-Step LLM Flow
1️⃣ Router Step: LLM selects the correct helper function based on the user’s query.
2️⃣ Response Step: LLM converts the function’s output into a clear, bullet-pointed explanation with an actionable insight.
5.	Simplified Data Structure
Each sales order is standardized into a minimal JSON format containing only essential fields like date, total, items, employee, and state for efficient computation.



Current Issues
	1.	Helper functions are not defined properly, leading to inconsistent or incorrect behavior.
	2.	The LLM often struggles to identify the appropriate helper function for a given query and fails to provide the correct arguments required for execution.

Improvements
	1.	Enhance the prompts to guide the LLM more effectively and ensure accurate intent recognition.
	2.	Redefine and structure the helper functions clearly, with well-specified inputs and outputs, to support better LLM decision-making and


```
