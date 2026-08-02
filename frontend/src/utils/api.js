const getApiBase = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, "");
  }

  const host = window.location.hostname;
  const protocol = window.location.protocol;

  return `${protocol}//${host}:5000/api`;
};

const API_BASE = getApiBase();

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
