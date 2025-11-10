// 📊 salesHelpers.js
// Utility functions to analyze sales data locally
// Each function takes an array of sales objects like:
// [
//   { orderId: "ORD1", date: "2025-11-08", total: 250, items: ["Shampoo", "Soap"], state: "locked" },
//   ...
// ]

// ✅ 1. Best-selling items in a date range
export function getBestSellingItems(data, startDate, endDate) {
  const counts = {};
  data.forEach(order => {
    if (order.date >= startDate && order.date <= endDate) {
      order.items.forEach(item => counts[item] = (counts[item] || 0) + 1);
    }
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return sorted.slice(0, 5).map(([item, count]) => ({ item, count }));
}

// ✅ 2. Sales trend (daily total for N days)
export function getSalesTrend(data, days = 7) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - days);

  const totals = {};
  data.forEach(order => {
    const d = new Date(order.date);
    if (d >= start) {
      const dateStr = order.date;
      totals[dateStr] = (totals[dateStr] || 0) + order.total;
    }
  });

  return Object.entries(totals)
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .map(([date, total]) => ({ date, total }));
}

// ✅ 3. Daily revenue for a specific date
export function getDailyRevenue(data, date) {
  const total = data
    .filter(order => order.date === date)
    .reduce((sum, o) => sum + o.total, 0);
  return { date, revenue: total };
}

// ✅ 4. Average order value for a specific month
export function getAverageOrderValue(data, month, year) {
  const filtered = data.filter(order => {
    const d = new Date(order.date);
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });
  const total = filtered.reduce((sum, o) => sum + o.total, 0);
  return {
    month,
    year,
    avgOrderValue: filtered.length ? total / filtered.length : 0
  };
}

// ✅ 5. Total revenue between two dates
export function getTotalRevenue(data, startDate, endDate) {
  const total = data
    .filter(order => order.date >= startDate && order.date <= endDate)
    .reduce((sum, o) => sum + o.total, 0);
  return { startDate, endDate, totalRevenue: total };
}

// ✅ 6. Top revenue days
export function getTopRevenueDays(data, topN = 3) {
  const totals = {};
  data.forEach(o => totals[o.date] = (totals[o.date] || 0) + o.total);
  return Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([date, total]) => ({ date, total }));
}

// ✅ 7. Order count by day
export function getDailyOrderCount(data, days = 7) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - days);

  const counts = {};
  data.forEach(order => {
    const d = new Date(order.date);
    if (d >= start) {
      counts[order.date] = (counts[order.date] || 0) + 1;
    }
  });

  return Object.entries(counts)
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .map(([date, count]) => ({ date, count }));
}

// ✅ 8. Identify slow-selling or zero-sale items
export function getLowPerformingItems(data, startDate, endDate, threshold = 1) {
  const counts = {};
  data.forEach(order => {
    if (order.date >= startDate && order.date <= endDate) {
      order.items.forEach(item => counts[item] = (counts[item] || 0) + 1);
    }
  });
  return Object.entries(counts)
    .filter(([_, count]) => count <= threshold)
    .map(([item, count]) => ({ item, count }));
}

// ✅ 9. Highest revenue items
export function getTopRevenueItems(data) {
  const totals = {};
  data.forEach(order => {
    order.items.forEach(item => {
      totals[item] = (totals[item] || 0) + (order.total / order.items.length);
    });
  });
  return Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([item, revenue]) => ({ item, revenue }));
}

// ✅ 10. Monthly revenue summary
export function getMonthlyRevenue(data, year) {
  const months = Array(12).fill(0);
  data.forEach(order => {
    const d = new Date(order.date);
    if (d.getFullYear() === year) {
      months[d.getMonth()] += order.total;
    }
  });
  return months.map((total, idx) => ({
    month: idx + 1,
    revenue: total
  }));
}