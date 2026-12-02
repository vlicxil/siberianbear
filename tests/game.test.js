import { test } from "node:test";
import assert from "node:assert/strict";
import { localDateKey, shiftDateKey } from "../js/date.js";
import { claimDaily, claimStreakReward, nextStreakReward, playForestFind, redeemReward, spinRoulette } from "../js/game.js";

function baseState() {
  return {
    points: 120,
    streak: 3,
    maxStreak: 3,
    streakClaimed: 0,
    lastClaimDate: null,
    lastGameDate: null,
    history: [],
    redeemed: []
  };
}

test("date: localDateKey форматирует локальную дату", () => {
  assert.equal(localDateKey(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(localDateKey(new Date(2026, 10, 29)), "2026-11-29");
});

test("date: shiftDateKey работает через границы месяца, года и високосный день", () => {
  assert.equal(shiftDateKey("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftDateKey("2026-01-01", -1), "2025-12-31");
  assert.equal(shiftDateKey("2026-12-31", 1), "2027-01-01");
  assert.equal(shiftDateKey("2024-03-01", -1), "2024-02-29");
});

test("claimDaily: первая награда сохраняет стартовую демо-серию и начисляет баллы", () => {
  const state = baseState();
  const result = claimDaily(state, "2026-11-29");
  assert.deepEqual(result, { ok: true, amount: 50 });
  assert.equal(state.points, 170);
  assert.equal(state.streak, 3);
  assert.equal(state.maxStreak, 3);
  assert.equal(state.lastClaimDate, "2026-11-29");
  assert.deepEqual(state.history, ["2026-11-29"]);
});

test("claimDaily: повторная награда в тот же день блокируется без мутаций", () => {
  const state = baseState();
  claimDaily(state, "2026-11-29");
  const snapshot = structuredClone(state);
  const result = claimDaily(state, "2026-11-29");
  assert.equal(result.ok, false);
  assert.deepEqual(state, snapshot);
});

test("claimDaily: награда на следующий день увеличивает серию", () => {
  const state = baseState();
  state.lastClaimDate = "2026-11-28";
  state.streak = 6;
  claimDaily(state, "2026-11-29");
  assert.equal(state.streak, 7);
  assert.equal(state.maxStreak, 7);
});

test("claimDaily: пропуск дня сбрасывает серию и прогресс наград", () => {
  const state = baseState();
  state.streak = 20;
  state.maxStreak = 20;
  state.streakClaimed = 14;
  state.lastClaimDate = "2026-11-27";
  claimDaily(state, "2026-11-29");
  assert.equal(state.streak, 1);
  assert.equal(state.streakClaimed, 0);
  assert.equal(state.maxStreak, 20);
});

test("claimStreakReward: недоступная веха не начисляется", () => {
  const state = baseState();
  state.streak = 6;
  const result = claimStreakReward(state);
  assert.equal(result.ok, false);
  assert.equal(state.points, 120);
});

test("claimStreakReward: вехи 7 / 14 / 30 начисляются последовательно", () => {
  const state = baseState();
  state.streak = 30;

  assert.equal(nextStreakReward(state).day, 7);
  assert.deepEqual(claimStreakReward(state), { ok: true, amount: 100, day: 7 });
  assert.equal(state.streakClaimed, 7);

  assert.equal(nextStreakReward(state).day, 14);
  assert.deepEqual(claimStreakReward(state), { ok: true, amount: 250, day: 14 });

  assert.deepEqual(claimStreakReward(state), { ok: true, amount: 600, day: 30 });
  assert.equal(state.points, 120 + 100 + 250 + 600);
  assert.equal(nextStreakReward(state), null);
  assert.equal(claimStreakReward(state).ok, false);
});

test("claimStreakReward: после сброса серии награды можно получить заново", () => {
  const state = baseState();
  state.streak = 30;
  claimStreakReward(state);
  claimStreakReward(state);
  claimStreakReward(state);

  state.streak = 7;
  state.streakClaimed = 0;
  assert.deepEqual(claimStreakReward(state), { ok: true, amount: 100, day: 7 });
});

test("playForestFind: награда зависит от карточки, вторая попытка в день блокируется", () => {
  const state = baseState();
  assert.deepEqual(playForestFind(state, "2026-11-29", 0), { ok: true, amount: 10 });
  assert.equal(state.points, 130);

  const state2 = baseState();
  assert.deepEqual(playForestFind(state2, "2026-11-29", 2), { ok: true, amount: 40 });
  assert.equal(playForestFind(state2, "2026-11-29", 0).ok, false);
});

test("playForestFind: неизвестный индекс даёт резервные 20 баллов", () => {
  const state = baseState();
  assert.deepEqual(playForestFind(state, "2026-11-29", 99), { ok: true, amount: 20 });
});

test("playForestFind: на следующий день попытка снова доступна", () => {
  const state = baseState();
  playForestFind(state, "2026-11-28", 1);
  assert.equal(playForestFind(state, "2026-11-29", 1).ok, true);
});

test("redeemReward: списывает баллы и пишет локальную дату", () => {
  const state = baseState();
  const reward = { id: "internet", cost: 100 };
  assert.deepEqual(redeemReward(state, reward, "2026-11-29"), { ok: true });
  assert.equal(state.points, 20);
  assert.deepEqual(state.redeemed, [{ id: "internet", date: "2026-11-29" }]);
});

test("redeemReward: при нехватке баллов не мутирует состояние", () => {
  const state = baseState();
  state.points = 50;
  const snapshot = structuredClone(state);
  assert.equal(redeemReward(state, { id: "cinema", cost: 180 }, "2026-11-29").ok, false);
  assert.deepEqual(state, snapshot);
});

test("redeemReward: обмен ровно на весь баланс разрешён", () => {
  const state = baseState();
  state.points = 100;
  assert.equal(redeemReward(state, { id: "internet", cost: 100 }, "2026-11-29").ok, true);
  assert.equal(state.points, 0);
});

test("spinRoulette: приз выбирается по random и начисляется", () => {
  const state = baseState();
  assert.deepEqual(spinRoulette(state, "2026-11-29", () => 0), { ok: true, index: 0, amount: 5 });
  assert.equal(state.points, 125);
  assert.equal(state.lastSpinDate, "2026-11-29");
  assert.equal(state.lastSpinIndex, 0);
  assert.equal(state.lastSpinReward, 5);
});

test("spinRoulette: границы random дают первый и последний приз", () => {
  const first = baseState();
  spinRoulette(first, "2026-11-29", () => 0.3);
  assert.equal(first.lastSpinIndex, 2);
  assert.equal(first.lastSpinReward, 15);

  const last = baseState();
  spinRoulette(last, "2026-11-29", () => 0.999);
  assert.equal(last.lastSpinIndex, 7);
  assert.equal(last.lastSpinReward, 50);

  const edge = baseState();
  spinRoulette(edge, "2026-11-29", () => 1);
  assert.equal(edge.lastSpinIndex, 7);
});

test("spinRoulette: повторная попытка в тот же день блокируется без мутаций", () => {
  const state = baseState();
  spinRoulette(state, "2026-11-29", () => 0.5);
  const snapshot = structuredClone(state);
  const result = spinRoulette(state, "2026-11-29", () => 0.5);
  assert.equal(result.ok, false);
  assert.deepEqual(state, snapshot);
});

test("spinRoulette: на следующий день попытка снова доступна", () => {
  const state = baseState();
  spinRoulette(state, "2026-11-28", () => 0);
  assert.equal(spinRoulette(state, "2026-11-29", () => 0).ok, true);
});
