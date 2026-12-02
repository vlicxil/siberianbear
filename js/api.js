// API-адаптер. Сейчас включён demo-режим.
// Когда Backend будет готов, добавьте адрес API и замените demo-реализации запросами fetch.
const DEMO_MODE = true;
const API_BASE_URL = "";

export const api = {
  async getProfile() {
    if (DEMO_MODE) return { id: "demo-user", name: "Артем", avatar: "А" };
    const response = await fetch(`${API_BASE_URL}/profile`);
    if (!response.ok) throw new Error("Не удалось загрузить профиль");
    return response.json();
  },

  async submitReward(payload) {
    if (DEMO_MODE) return { ok: true, ...payload };
    const response = await fetch(`${API_BASE_URL}/rewards/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error("Сервер не подтвердил награду");
    return response.json();
  }
};
