//////////////////////////////
// ✅ 1. Best-Selling Items
//////////////////////////////
export function getBestSellingItems(data, startDate, endDate) {
  console.log(
    "🔹 [getBestSellingItems] Called with range:",
    startDate,
    "→",
    endDate
  );
  // ✅ Fix: Compute effective range if not provided (use all locked orders)
  let effectiveStart =
    startDate == "yeasterday"
      ? new Date(new Date().setDate(new Date().getDate() - 1))
          .toISOString()
          .slice(0, 10)
      : startDate;
  let effectiveEnd =
    endDate == "yeasterday"
      ? new Date(new Date().setDate(new Date().getDate() - 2))
          .toISOString()
          .slice(0, 10)
      : endDate;
  const validOrders = data.filter((o) => o.state === "locked");
  if (validOrders.length === 0) return [];
  if (!effectiveStart || !effectiveEnd) {
    const dates = validOrders
      .map((o) => o.date)
      .sort((a, b) => a.localeCompare(b));
    effectiveStart = dates[0];
    effectiveEnd = dates[dates.length - 1];
  }
  const counts = {};
  validOrders.forEach((order) => {
    if (order.date >= effectiveStart && order.date <= effectiveEnd) {
      order.items.forEach((item) => {
        const qty = item.quantity || 1; // ✅ Fix: Use quantity for accurate count
        counts[item.name] = (counts[item.name] || 0) + qty;
      });
    }
  });
  const result = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([item, count]) => ({ item, count }));
  console.log("✅ [getBestSellingItems] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 2. Sales Trend (daily totals)
//////////////////////////////
export function getSalesTrend(data, days = 7) {
  console.log("🔹 [getSalesTrend] Called with days:", days);
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - days);
  const totals = {};
  data.forEach((order) => {
    const d = new Date(order.date);
    if (d >= start && order.state === "locked") {
      const dateStr = order.date;
      totals[dateStr] = (totals[dateStr] || 0) + order.total;
    }
  });
  const result = Object.entries(totals)
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .map(([date, total]) => ({ date, total }));
  console.log("✅ [getSalesTrend] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 3. Daily Revenue
//////////////////////////////
export function getDailyRevenue(data, date) {
  console.log("🔹 [getDailyRevenue] Called for date:", date);
  // ✅ Fix: Default to today if no date provided
  if (date === "today" || !date) {
    date = new Date().toISOString().slice(0, 10);
  }
  if(date === "yeasterday"){
    date = new Date(new Date().setDate(new Date().getDate() - 1))
          .toISOString()
          .slice(0, 10)
  }
  const effectiveDate = date || new Date().toISOString().slice(0, 10);
  const revenue = data
    .filter((order) => order.date === effectiveDate && order.state === "locked")
    .reduce((sum, o) => sum + o.total, 0);
  const result = { date: effectiveDate, revenue };
  console.log("✅ [getDailyRevenue] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 4. Average Order Value (by month)
//////////////////////////////
export function getAverageOrderValue(data, month, year) {
  console.log("🔹 [getAverageOrderValue] Called for:", { month, year });
  // ✅ Fix: Default to current month/year if not provided
  const effectiveMonth = month || new Date().getMonth() + 1;
  const effectiveYear = year || new Date().getFullYear();
  const filtered = data.filter((order) => {
    const d = new Date(order.date);
    return (
      d.getMonth() + 1 === effectiveMonth &&
      d.getFullYear() === effectiveYear &&
      order.state === "locked"
    );
  });
  const total = filtered.reduce((sum, o) => sum + o.total, 0);
  const result = {
    month: effectiveMonth,
    year: effectiveYear,
    avgOrderValue: filtered.length ? total / filtered.length : 0,
  };
  console.log("✅ [getAverageOrderValue] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 5. Total Revenue (range)
//////////////////////////////
export function getTotalRevenue(data, startDate, endDate) {
  console.log(
    "🔹 [getTotalRevenue] Called with range:",
    startDate,
    "→",
    endDate
  );
  // ✅ Fix: Compute effective range if not provided (use all locked orders)

  let effectiveStart =
    startDate == "yeasterday"
      ? new Date(new Date().setDate(new Date().getDate() - 1))
          .toISOString()
          .slice(0, 10)
      : startDate;
  let effectiveEnd = endDate;
  const validOrders = data.filter((o) => o.state === "locked");
  if (validOrders.length === 0)
    return { startDate: null, endDate: null, totalRevenue: 0 };
  if (!effectiveStart || !effectiveEnd) {
    const dates = validOrders
      .map((o) => o.date)
      .sort((a, b) => a.localeCompare(b));
    effectiveStart = dates[0];
    effectiveEnd = dates[dates.length - 1];
  }
  const total = validOrders
    .filter(
      (order) => order.date >= effectiveStart && order.date <= effectiveEnd
    )
    .reduce((sum, o) => sum + o.total, 0);
  const result = {
    startDate: effectiveStart,
    endDate: effectiveEnd,
    totalRevenue: total,
  };
  console.log("✅ [getTotalRevenue] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 6. Top Revenue Days
//////////////////////////////
export function getTopRevenueDays(data, topN = 3) {
  console.log("🔹 [getTopRevenueDays] Called with topN:", topN);
  const totals = {};
  data.forEach((o) => {
    if (o.state === "locked") {
      totals[o.date] = (totals[o.date] || 0) + o.total;
    }
  });
  const result = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([date, total]) => ({ date, total }));
  console.log("✅ [getTopRevenueDays] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 7. Daily Order Count
//////////////////////////////
export function getDailyOrderCount(data, days = 7) {
  console.log("🔹 [getDailyOrderCount] Called with days:", days);
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - days);
  const counts = {};
  data.forEach((order) => {
    const d = new Date(order.date);
    if (d >= start && order.state === "locked") {
      counts[order.date] = (counts[order.date] || 0) + 1;
    }
  });
  const result = Object.entries(counts)
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .map(([date, count]) => ({ date, count }));
  console.log("✅ [getDailyOrderCount] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 8. Low-Performing Items
//////////////////////////////
export function getLowPerformingItems(data, startDate, endDate, threshold = 1) {
  console.log(
    "🔹 [getLowPerformingItems] Called with range:",
    startDate,
    "→",
    endDate,
    "threshold:",
    threshold
  );
  // ✅ Fix: Compute effective range if not provided (use all locked orders)
  let effectiveStart = startDate;
  let effectiveEnd = endDate;
  const validOrders = data.filter((o) => o.state === "locked");
  if (validOrders.length === 0) return [];
  if (!effectiveStart || !effectiveEnd) {
    const dates = validOrders
      .map((o) => o.date)
      .sort((a, b) => a.localeCompare(b));
    effectiveStart = dates[0];
    effectiveEnd = dates[dates.length - 1];
  }
  const counts = {};
  validOrders.forEach((order) => {
    if (order.date >= effectiveStart && order.date <= effectiveEnd) {
      order.items.forEach((item) => {
        const qty = item.quantity || 1; // ✅ Fix: Use quantity for accurate count
        counts[item.name] = (counts[item.name] || 0) + qty;
      });
    }
  });
  const result = Object.entries(counts)
    .filter(([_, count]) => count <= threshold)
    .map(([item, count]) => ({ item, count }));
  console.log("✅ [getLowPerformingItems] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 9. Highest Revenue Items
//////////////////////////////
export function getTopRevenueItems(data, topN = 5) {
  console.log("🔹 [getTopRevenueItems] Called with topN:", topN);
  console.log(data.slice(0, 1));
  const totals = {};
  data.forEach((order) => {
    if (order.state === "locked" && Array.isArray(order.items)) {
      order.items.forEach((item) => {
        if (typeof item.price === "number" && item.price > 0 && item.name) {
          const qty = item.quantity || 1; // ✅ Fix: Multiply by quantity for accurate revenue
          totals[item.name] = (totals[item.name] || 0) + item.price * qty;
        }
      });
    }
  });
  const result = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([item, revenue]) => ({ item, revenue }));
  console.log("✅ [getTopRevenueItems] Result:", result);
  return result;
}

//////////////////////////////
// ✅ 10. Monthly Revenue Summary
//////////////////////////////
export function getMonthlyRevenue(data, year) {
  console.log("🔹 [getMonthlyRevenue] Called for year:", year);
  // ✅ Fix: Default to current year if not provided
  const effectiveYear = year || new Date().getFullYear();
  const months = Array(12).fill(0);
  data.forEach((order) => {
    const d = new Date(order.date);
    if (d.getFullYear() === effectiveYear && order.state === "locked") {
      months[d.getMonth()] += order.total;
    }
  });
  const result = months.map((total, idx) => ({
    month: idx + 1,
    revenue: total,
  }));
  console.log("✅ [getMonthlyRevenue] Result:", result);
  return result;
}

//////////////////////////////
// 🆕 11. Top Customers (by revenue)
//////////////////////////////
export function getTopCustomers(data, topN = 5) {
  console.log("🔹 [getTopCustomers] Called with topN:", topN);
  const totals = {};
  data.forEach((order) => {
    if (order.state === "locked" && order.customerId) {
      totals[order.customerId] = (totals[order.customerId] || 0) + order.total;
    }
  });
  const result = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([customerId, totalSpent]) => ({ customerId, totalSpent }));
  console.log("✅ [getTopCustomers] Result:", result);
  return result;
}

//////////////////////////////
// 🆕 12. Top Employees (by total sales)
//////////////////////////////
export function getTopEmployees(data, topN = 5) {
  console.log("🔹 [getTopEmployees] Called with topN:", topN);
  const totals = {};
  data.forEach((order) => {
    if (order.state === "locked" && order.employeeId) {
      totals[order.employeeId] = (totals[order.employeeId] || 0) + order.total;
    }
  });
  const result = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([employeeId, totalSales]) => ({ employeeId, totalSales }));
  console.log("✅ [getTopEmployees] Result:", result);
  return result;
}

//////////////////////////////
// 🆕 13. Product Profitability
//////////////////////////////
export function getMostProfitableProducts(data, topN = 5) {
  console.log("🔹 [getMostProfitableProducts] Called with topN:", topN);
  const profitMap = {};
  data.forEach((order) => {
    if (order.state === "locked") {
      order.items.forEach((item) => {
        const qty = item.quantity || 1; // ✅ Fix: Multiply by quantity
        const unitCost = item.cost || 0; // Note: cost may not be in data; defaults to 0
        const unitProfit = item.price - unitCost;
        const profit = unitProfit * qty;
        profitMap[item.name] = (profitMap[item.name] || 0) + profit;
      });
    }
  });
  const result = Object.entries(profitMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([item, profit]) => ({ item, profit }));
  console.log("✅ [getMostProfitableProducts] Result:", result);
  return result;
}
