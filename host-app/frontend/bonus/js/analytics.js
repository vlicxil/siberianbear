import { localDateKey } from "./date.js";

// Локальный журнал демо-событий. Нужен, чтобы на защите показать
// вовлечённость (открытия, claim rate, серия) без реального бэкенда.
const ANALYTICS_KEY = "siberian-bear-analytics-v1";
const MAX_EVENTS = 500;

function loadEvents() {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn("Не удалось прочитать метрики:", error);
    return [];
  }
}

function saveEvents(events) {
  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(events.slice(-MAX_EVENTS)));
  } catch (error) {
    console.warn("Не удалось сохранить метрики:", error);
  }
}

export function track(event, payload = {}) {
  const events = loadEvents();
  events.push({
    event,
    payload,
    date: localDateKey(),
    at: new Date().toISOString()
  });
  saveEvents(events);
}

export function getMetrics(state) {
  const events = loadEvents();
  const count = name => events.filter(item => item.event === name).length;
  const openDays = new Set(events.filter(item => item.event === "page_open").map(item => item.date));
  const claimDays = new Set(events.filter(item => item.event === "daily_claim").map(item => item.date));
  const claimRate = openDays.size ? Math.round((claimDays.size / openDays.size) * 100) : 0;

  return {
    opens: count("page_open"),
    activeDays: openDays.size,
    claimDays: claimDays.size,
    claimRate,
    currentStreak: state.streak,
    maxStreak: state.maxStreak ?? state.streak,
    gamePlays: count("game_play"),
    rouletteSpins: count("roulette_spin"),
    redemptions: count("redeem"),
    promoOpens: count("promo_open"),
    streakRewards: count("streak_reward")
  };
}

export function resetMetrics() {
  try {
    localStorage.removeItem(ANALYTICS_KEY);
  } catch (error) {
    console.warn("Не удалось сбросить метрики:", error);
  }
}
