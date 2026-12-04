const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let res;
  try {
    res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Backend se connection nahi hua (${BASE_URL}). Backend start karke phir try karo.`,
        { cause: error },
      );
    }
    throw error;
  }

  const responseText = await res.text();
  let data = {};
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      if (!res.ok && res.status === 404) {
        throw new Error(
          `Backend route nahi mila: ${endpoint}. Backend ko latest code ke saath restart karo.`,
        );
      }
      if (!res.ok) {
        throw new Error(`Backend ne HTTP ${res.status} return kiya. Server logs check karo.`);
      }
      throw new Error(`Backend ka response samajh nahi aaya (HTTP ${res.status}).`);
    }
  }

  if (!res.ok) {
    const rowErrors = data.errors
      ?.map((item) => `Row ${item.row}: ${item.errors.join(", ")}`)
      .join("\n");
    const remaining = data.totalErrors > (data.errors?.length || 0)
      ? `\nAur ${data.totalErrors - data.errors.length} errors hain.`
      : "";
    const requestError = new Error(
      [data.message || "Request fail ho gayi", rowErrors, remaining]
        .filter(Boolean)
        .join("\n"),
    );
    requestError.status = res.status;
    requestError.data = data;
    throw requestError;
  }

  return data;
}