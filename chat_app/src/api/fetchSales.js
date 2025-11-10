export async function fetchSales() {
  const apiUrl = "/api/orders/recent";

  try {
    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const simplified = response.json();
    return simplified;
  } catch (error) {
    console.error("❌ Error fetching sales data:", error);
    throw error; // rethrow so calling component can handle it
  }
}
