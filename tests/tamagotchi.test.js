import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_STATE,
  TASKS,
  DISCOUNTS,
  normalizeState,
  todayKey,
  daysBetween,
  applyDailyState,
  moodInfo,
  accusative,
  honeyWord,
  completedTaskCount,
  taskSummary,
  petState,
  feedState,
  visitDiscountsState,
  redeemDiscountState
} from "../js/tamagotchi.js";

const TODAY = "2026-12-03";

function freshState(today = TODAY) {
  return applyDailyState(normalizeState(null), today);
}

test("default state starts with the demo bear and empty honey balance", () => {
  const state = normalizeState(null);
  assert.equal(state.name, "Тайга");
  assert.equal(state.satiety, 85);
  assert.equal(state.energy, 70);
  assert.equal(state.mood, 95);
  assert.equal(state.honey, 0);
  assert.equal(state.tasks.pet, null);
  assert.equal(state.discounts.cinema, null);
});

test("normalizeState clamps values, cleans the name and migrates the old model", () => {
  const state = normalizeState({
    name: "  Миша  ",
    satiety: 140,
    energy: -10,
    mood: 55,
    mice: 7,
    taskDate: "2026-12-03",
    taskClaimed: true
  });

  assert.equal(state.name, "Миша");
  assert.equal(state.satiety, 100);
  assert.equal(state.energy, 0);
  assert.equal(state.mood, 55);
  assert.equal(state.honey, 7);
  assert.equal(state.tasks.pet, "2026-12-03");

  assert.equal(normalizeState({ honey: "12.4" }).honey, 12);
  assert.equal(normalizeState({ honey: -5 }).honey, 0);
});

test("first visit sets today's date without reducing stats", () => {
  const state = freshState();

  assert.equal(state.lastVisitDate, TODAY);
  assert.equal(state.satiety, 85);
  assert.equal(state.energy, 70);
  assert.equal(state.mood, 95);
  assert.deepEqual(state.tasks, { pet: null, feed: null, discounts: null, care: null });
});

test("missed days reduce stats and reset daily tasks and discounts", () => {
  const previous = normalizeState({
    ...DEFAULT_STATE,
    satiety: 50,
    energy: 50,
    mood: 50,
    lastVisitDate: "2026-12-01",
    tasks: { pet: "2026-12-01", feed: "2026-12-01", discounts: "2026-12-01", care: "2026-12-01" },
    discounts: { cinema: "2026-12-01", internet: null, camera: null }
  });

  const state = applyDailyState(previous, TODAY);

  assert.equal(state.satiety, 37);
  assert.equal(state.energy, 41);
  assert.equal(state.mood, 40);
  assert.deepEqual(state.tasks, { pet: null, feed: null, discounts: null, care: null });
  assert.equal(state.discounts.cinema, null);
  assert.equal(state.lastVisitDate, TODAY);
});

test("petting completes the pet task and awards a honey barrel once", () => {
  const first = petState(freshState(), TODAY);

  assert.deepEqual(first.completed, ["pet"]);
  assert.equal(first.earned, 20);
  assert.equal(first.taskCompleted, true);
  assert.equal(first.state.honey, 20);
  assert.equal(first.state.mood, 100);
  assert.equal(first.state.energy, 74);

  const second = petState(first.state, TODAY);
  assert.deepEqual(second.completed, []);
  assert.equal(second.earned, 0);
  assert.equal(second.state.honey, 20);
});

test("pet and feed together complete the care task", () => {
  const afterPet = petState(freshState(), TODAY);
  const afterFeed = feedState(afterPet.state, TODAY);

  assert.deepEqual(afterFeed.completed, ["feed", "care"]);
  assert.equal(afterFeed.earned, 20);
  assert.equal(afterFeed.state.honey, 40);
  assert.equal(afterFeed.state.satiety, 100);
  assert.equal(afterFeed.state.energy, 80);
});

test("feeding completes feed even when the bear is already full", () => {
  const hungry = feedState(freshState(), TODAY);
  assert.deepEqual(hungry.completed, ["feed"]);
  assert.equal(hungry.earned, 10);
  assert.equal(hungry.state.satiety, 100);
  assert.equal(hungry.state.energy, 76);
  assert.equal(hungry.state.mood, 99);

  const full = feedState(
    normalizeState({ satiety: 100, mood: 95 }),
    TODAY
  );
  assert.equal(full.fed, false);
  assert.deepEqual(full.completed, ["feed"]);
  assert.equal(full.state.satiety, 100);
  assert.equal(full.state.mood, 97);
});

test("visiting discounts completes its task only once", () => {
  const first = visitDiscountsState(freshState(), TODAY);
  assert.deepEqual(first.completed, ["discounts"]);
  assert.equal(first.earned, 10);
  assert.equal(first.state.honey, 10);

  const second = visitDiscountsState(first.state, TODAY);
  assert.deepEqual(second.completed, []);
  assert.equal(second.earned, 0);
  assert.equal(second.state.honey, 10);
});

test("discount redemption handles success, repeat purchase and lack of honey", () => {
  const rich = normalizeState({ honey: 300 });
  const success = redeemDiscountState(rich, "cinema", TODAY);

  assert.equal(success.ok, true);
  assert.equal(success.state.honey, 50);
  assert.equal(success.state.discounts.cinema, TODAY);

  const repeated = redeemDiscountState(success.state, "cinema", TODAY);
  assert.equal(repeated.ok, false);
  assert.equal(repeated.reason, "already");
  assert.equal(repeated.state.honey, 50);

  const poor = redeemDiscountState(normalizeState({ honey: 5 }), "internet", TODAY);
  assert.equal(poor.ok, false);
  assert.equal(poor.reason, "not_enough");

  const unknown = redeemDiscountState(rich, "unknown", TODAY);
  assert.equal(unknown.ok, false);
  assert.equal(unknown.reason, "unknown");
});

test("task summary counts only today's completed tasks", () => {
  const state = normalizeState({
    tasks: { pet: TODAY, feed: TODAY, discounts: null, care: null }
  });

  assert.equal(completedTaskCount(state, TODAY), 2);
  assert.equal(taskSummary(state, TODAY).length, TASKS.length);
  assert.equal(taskSummary(state, TODAY).find((task) => task.id === "pet").done, true);
  assert.equal(taskSummary(state, TODAY).find((task) => task.id === "care").done, false);
  assert.equal(DISCOUNTS.length, 3);
});

test("mood labels, Russian plural forms and name cases are correct", () => {
  assert.equal(moodInfo(95).text, "Счастлив и бодр");
  assert.equal(moodInfo(60).text, "В хорошем настроении");
  assert.equal(moodInfo(34).text, "Грустит без внимания");

  assert.equal(honeyWord(1), "бочонок");
  assert.equal(honeyWord(2), "бочонка");
  assert.equal(honeyWord(5), "бочонков");
  assert.equal(honeyWord(11), "бочонков");
  assert.equal(honeyWord(21), "бочонок");

  assert.equal(accusative("Тайга"), "Тайгу");
  assert.equal(accusative("Миша"), "Мишу");
  assert.equal(accusative("Артем"), "Артем");
});

test("todayKey and daysBetween use local calendar days", () => {
  const date = new Date(2026, 11, 3, 23, 45);
  assert.equal(todayKey(date), "2026-12-03");
  assert.equal(daysBetween("2026-12-01", "2026-12-03"), 2);
});
