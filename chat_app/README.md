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
│                        User Query                         │
└────────────────────────────────────────────────────────────┘
│
▼
┌──────────────────────────┐
│   React Chat Interface   │
└──────────────────────────┘
│
▼
┌──────────────────────────┐
│   Intent Detection (LLM) │
│   → chooses helper fn    │
└──────────────────────────┘
│
▼
┌──────────────────────────┐
│  Local Helper Functions  │
│ (calculate trends, etc.) │
└──────────────────────────┘
│
▼
┌──────────────────────────┐
│  LLM Summary Generation  │
│   (friendly response)    │
└──────────────────────────┘
│
▼
┌──────────────────────────┐
│  Chat Response to User   │
└──────────────────────────┘

---

## 🧠 Helper Functions (Core Analytics)

| Function | Description |
|-----------|--------------|
| `getBestSellingItems` | Finds top-selling items for a given date range |
| `getSalesTrend` | Calculates daily sales totals for past N days |
| `getDailyRevenue` | Returns total revenue for a given date |
| `getAverageOrderValue` | Calculates average order value for a month |
| `getTotalRevenue` | Computes total revenue between two dates |
| `getTopRevenueDays` | Lists highest revenue days |
| `getLowPerformingItems` | Identifies slow-selling items |
| `getMonthlyRevenue` | Returns revenue for each month in a year |

All helper functions are defined in:
src/utils/helperfunctions.js


---

## 🧩 Project Structure

SalesConnect/
│
├── server/
│   ├── server.js                # Express backend to route API calls
│   ├── .env                     # Environment variables (HF_TOKEN, PORT, etc.)
│
├── src/
│   ├── api/
│   │   ├── fetchSales.js        # Fetch recent orders
│   │   └── llmClient.js         # Handles LLM queries via backend
│   │
│   ├── utils/
│   │   └── helperfunctions.js   # Core analytics helper functions
│   │
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── MessageArea.jsx
│   │   └── QuickQuestion.jsx
│   │
│   ├── pages/
│   │   └── SalesAnalytics.jsx   # Main AI chat component
│   │
│   └── styles/
│       └── chat.css
│
├── package.json
├── README.md
└── .env

---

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

## 🧠 Example Interaction

**User:**  
> “Show me the sales trend for last week.”

**Assistant (under the hood):**
1. LLM decides → use `getSalesTrend(salesData, 7)`
2. Helper function runs locally → returns an array of totals.
3. LLM rephrases results beautifully.

**Response:**  
> “Your sales increased steadily over the past week, peaking on Thursday with ₹4,500 in total revenue.  
> It seems weekday performance is trending upward — consider boosting ad spend mid-week.”

---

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


