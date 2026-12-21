const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function generateProductDraft(prompt) {
  const token =
    localStorage.getItem("token") || localStorage.getItem("accessToken");

  const response = await fetch(`${API_URL}/ai/draft-product`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ prompt }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(
      Array.isArray(data?.message)
        ? data.message[0]
        : data?.message || "Gagal membuat draf dari AI."
    );
    err.response = { data };
    throw err;
  }

  return data;
}