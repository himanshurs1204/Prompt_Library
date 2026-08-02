const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const request = async (url, options = {}) => {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

export const api = {
  getPrompts: () => request("/prompts"),
  createPrompt: (payload) =>
    request("/prompts", { method: "POST", body: JSON.stringify(payload) }),
  updatePrompt: (id, payload) =>
    request(`/prompts/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  togglePrompt: (id, field) =>
    request(`/prompts/${id}/toggle`, {
      method: "PATCH",
      body: JSON.stringify({ field }),
    }),
  reorderPrompts: (updates) =>
    request("/prompts/reorder", {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
  deletePrompt: (id) => request(`/prompts/${id}`, { method: "DELETE" }),
};
