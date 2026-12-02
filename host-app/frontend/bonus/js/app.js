import { CONFIG } from "./config.js";
import { loadState, saveState } from "./storage.js";
import { claimDaily, claimStreakReward, playForestFind, redeemReward, spinRoulette } from "./game.js";
import { renderState, renderRewards, renderPromos, renderMetrics, pluralDays } from "./ui.js";
import { localDateKey } from "./date.js";
import { api } from "./api.js";
import { nativeBridge } from "./bridge.js";
import { track, resetMetrics } from "./analytics.js";
import { buildRoulette, spinTo, isSpinning } from "./roulette.js";

const state = loadState();
const today = () => localDateKey();
const toastElement = document.querySelector("#toast");
let toastTimer;

function notify(message) {
  toastElement.textContent = message;
  toastElement.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastElement.classList.remove("show"), 2400);
}

function persistAndRender() {
  saveState(state);
  renderState(state);
  renderMetrics(state);
}

// ---------- Навигация внутри страницы ----------
// Страница встраивается в приложение, поэтому нижней навигации нет.
// Кнопка «Назад» закрывает WebView через нативный bridge.
document.querySelector("#back-button").addEventListener("click", () => {
  if (!nativeBridge.requestClose()) {
    notify("В демо-режиме кнопка «Назад» возвращает в приложение");
  }
});

// ---------- Награды ----------
document.querySelector("#claim-button").addEventListener("click", async () => {
  const result = claimDaily(state, today());
  if (!result.ok) return notify(result.reason);
  track("daily_claim", { amount: result.amount });
  persistAndRender();
  notify(`Начислено +${result.amount} баллов`);
  nativeBridge.send("dailyRewardClaimed", { amount: result.amount, date: today() });
  try { await api.submitReward({ type: "daily", amount: result.amount, date: today() }); }
  catch (error) { console.error(error); notify("Награда сохранена в демо-режиме; сервер недоступен"); }
});

// Награды за непрерывную серию: 7 / 14 / 30 дней.
document.querySelector("#streak-rewards").addEventListener("click", async event => {
  const button = event.target.closest(".streak-claim");
  if (!button) return;
  const result = claimStreakReward(state);
  if (!result.ok) return notify(result.reason);
  track("streak_reward", { day: result.day, amount: result.amount });
  persistAndRender();
  notify(`Награда за ${result.day} ${pluralDays(result.day)}: +${result.amount} баллов`);
  nativeBridge.send("streakRewardClaimed", { day: result.day, amount: result.amount });
  try { await api.submitReward({ type: "streak", day: result.day, amount: result.amount, date: today() }); }
  catch (error) { console.error(error); notify("Награда сохранена в демо-режиме; сервер недоступен"); }
});

document.querySelectorAll(".find-card").forEach(card => {
  card.addEventListener("click", async () => {
    const result = playForestFind(state, today(), Number(card.dataset.index));
    if (!result.ok) return notify(result.reason);
    document.querySelectorAll(".find-card").forEach(item => {
      item.disabled = true;
      item.classList.add("revealed");
      item.querySelector("span").textContent = item === card ? "🎁" : "🐾";
    });
    document.querySelector("#game-result").textContent = `Ты нашёл ${result.amount} баллов!`;
    track("game_play", { amount: result.amount });
    persistAndRender();
    notify(`+${result.amount} баллов добавлено`);
    nativeBridge.send("miniGameCompleted", { amount: result.amount });
    try { await api.submitReward({ type: "game", amount: result.amount, date: today() }); }
    catch (error) { console.error(error); notify("Результат сохранён в демо-режиме; сервер недоступен"); }
  });
});

// Рулетка бонусов: 1 попытка в день, приз выбирается случайно.
document.querySelector("#roulette-button").addEventListener("click", async () => {
  if (isSpinning()) return;
  const result = spinRoulette(state, today());
  if (!result.ok) return notify(result.reason);

  // Фиксируем результат сразу, чтобы перезагрузка не дала вторую попытку.
  saveState(state);
  const button = document.querySelector("#roulette-button");
  button.disabled = true;
  button.textContent = "Крутим...";
  document.querySelector("#roulette-result").textContent = "Колесо крутится…";

  await spinTo(result.index);

  track("roulette_spin", { index: result.index, amount: result.amount });
  persistAndRender();
  notify(`Рулетка: +${result.amount} баллов`);
  nativeBridge.send("rouletteSpun", { index: result.index, amount: result.amount });
  try { await api.submitReward({ type: "roulette", amount: result.amount, date: today() }); }
  catch (error) { console.error(error); notify("Результат сохранён в демо-режиме; сервер недоступен"); }
});

// ---------- Витрина ----------
document.querySelector("#rewards-grid").addEventListener("click", async event => {
  const button = event.target.closest(".redeem-button");
  if (!button) return;
  const reward = CONFIG.rewards.find(item => item.id === button.dataset.id);
  if (!reward) return;
  const result = redeemReward(state, reward, today());
  if (!result.ok) return notify(result.reason);
  track("redeem", { rewardId: reward.id, cost: reward.cost });
  persistAndRender();
  notify(`Обмен «${reward.title}» оформлен в демо-режиме`);
  nativeBridge.send("rewardRedeemed", { rewardId: reward.id, cost: reward.cost });
  try { await api.submitReward({ type: "redeem", rewardId: reward.id, cost: reward.cost, date: today() }); }
  catch (error) { console.error(error); notify("Обмен сохранён в демо-режиме; сервер недоступен"); }
});

// ---------- Акции ----------
function openPromo(promoId) {
  const promo = CONFIG.promos.find(item => item.id === promoId);
  if (!promo) return;
  track("promo_open", { promoId: promo.id });
  renderMetrics(state);
  nativeBridge.send("promoOpened", { promoId: promo.id });
  notify(`Акция «${promo.title}» открыта в демо-режиме`);
}

document.querySelector(".app-main").addEventListener("click", event => {
  const promoButton = event.target.closest(".promo-button");
  if (promoButton) return openPromo(promoButton.dataset.id);

  const scrollTarget = event.target.closest("[data-scroll]");
  if (scrollTarget) {
    const target = document.getElementById(scrollTarget.dataset.scroll);
    if (!target) return;
    requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
    return;
  }

  const demo = event.target.closest("[data-demo]");
  if (demo) notify(demo.dataset.demo);
});

document.querySelector("#tariff-banner").addEventListener("click", () => openPromo("gigabit"));
document.querySelector("#camera-banner").addEventListener("click", () => openPromo("camera"));

// ---------- Демо-метрики ----------
document.querySelector("#metrics-reset").addEventListener("click", () => {
  resetMetrics();
  renderMetrics(state);
  notify("Метрики демо сброшены");
});

function restoreGameState() {
  if (state.lastGameDate === today()) {
    document.querySelectorAll(".find-card").forEach(card => {
      card.disabled = true;
      card.classList.add("revealed");
      card.querySelector("span").textContent = "✓";
    });
    document.querySelector("#game-result").textContent = "Попытка на сегодня использована";
  }
}

api.getProfile().then(profile => {
  const name = profile.name || "Пользователь";
  document.querySelectorAll("[data-user-name]").forEach(element => { element.textContent = name; });
  document.querySelectorAll("[data-user-avatar]").forEach(element => {
    element.textContent = name.slice(0, 1).toUpperCase();
  });
}).catch(error => console.warn("Профиль недоступен:", error));

track("page_open");
nativeBridge.send("pageOpened", { page: "bonuses" });
renderRewards();
renderPromos();
restoreGameState();
buildRoulette(state, today());
renderState(state);
renderMetrics(state);
