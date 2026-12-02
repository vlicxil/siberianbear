import { CONFIG } from "./config.js";
import { shiftDateKey } from "./date.js";

export function claimDaily(state, today) {
  if (state.lastClaimDate === today) return { ok: false, reason: "Награда уже получена сегодня" };

  const yesterday = shiftDateKey(today, -1);
  if (!state.lastClaimDate) {
    // Демо-состояние: сохраняем стартовую серию при первой награде.
    state.streak = Math.max(1, state.streak);
  } else if (state.lastClaimDate === yesterday) {
    state.streak += 1;
  } else {
    // Пропуск хотя бы одного дня сбрасывает серию и прогресс наград за неё.
    state.streak = 1;
    state.streakClaimed = 0;
  }

  state.maxStreak = Math.max(state.maxStreak ?? 1, state.streak);
  state.points += CONFIG.dailyReward;
  state.lastClaimDate = today;
  state.history = [...state.history.filter(date => date !== today), today];
  return { ok: true, amount: CONFIG.dailyReward };
}

export function nextStreakReward(state) {
  const claimed = state.streakClaimed ?? 0;
  return CONFIG.streakRewards.find(reward => reward.day > claimed) ?? null;
}

export function claimStreakReward(state) {
  const claimed = state.streakClaimed ?? 0;
  const reward = CONFIG.streakRewards.find(item => item.day > claimed && state.streak >= item.day);
  if (!reward) return { ok: false, reason: "Награда за серию пока недоступна" };
  state.points += reward.points;
  state.streakClaimed = reward.day;
  return { ok: true, amount: reward.points, day: reward.day };
}

export function spinRoulette(state, today, random = Math.random) {
  if (state.lastSpinDate === today) return { ok: false, reason: "Попытка на сегодня уже использована" };
  const count = CONFIG.roulette.length;
  const index = Math.min(count - 1, Math.floor(random() * count));
  const prize = CONFIG.roulette[index];
  state.points += prize.points;
  state.lastSpinDate = today;
  state.lastSpinIndex = index;
  state.lastSpinReward = prize.points;
  return { ok: true, index, amount: prize.points };
}

export function playForestFind(state, today, index) {
  if (state.lastGameDate === today) return { ok: false, reason: "Попытка на сегодня уже использована" };
  // Предсказуемый диапазон для демо. В production результат обязан определять сервер.
  const reward = [10, 20, 40][index] ?? 20;
  state.points += reward;
  state.lastGameDate = today;
  return { ok: true, amount: reward };
}

export function redeemReward(state, reward, today) {
  if (state.points < reward.cost) return { ok: false, reason: "Недостаточно баллов" };
  state.points -= reward.cost;
  state.redeemed.push({ id: reward.id, date: today });
  return { ok: true };
}
