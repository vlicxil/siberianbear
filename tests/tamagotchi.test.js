import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_STATE,
  FOODS,
  MAX_DAILY_ACTIONS,
  TASKS,
  DISCOUNTS,
  CUSTOMIZATION,
  OUTFITS,
  normalizeState,
  todayKey,
  daysBetween,
  applyDailyState,
  accusative,
  honeyWord,
  completedTaskCount,
  taskSummary,
  petState,
  feedFoodState,
  buyFoodState,
  visitDiscountsState,
  redeemDiscountState,
  buyCustomizationState,
  buyOutfitState
} from "../js/tamagotchi.js";

const TODAY = "2026-12-03";
const freshState = (today = TODAY) => applyDailyState(normalizeState(null), today);

test("default state starts with an empty honey balance and food stock", () => {
  const state = normalizeState(null);
  assert.deepEqual({ name: state.name, satiety: state.satiety, energy: state.energy, mood: state.mood, honey: state.honey }, { name: "Тайга", satiety: 40, energy: 35, mood: 45, honey: 0 });
  assert.deepEqual(state.food, { berries: 0, fish: 0, treat: 0, apple: 0, porridge: 0 });
  assert.equal(state.tasks.login, null);
  assert.equal(state.tasks.feed_fish, null);
});

test("normalizeState clamps values and migrates the old model", () => {
  const state = normalizeState({ name: "  Миша  ", satiety: 140, energy: -10, mood: 55, mice: 7, taskDate: TODAY, taskClaimed: true, food: { berries: 2 } });
  assert.equal(state.name, "Миша");
  assert.equal(state.satiety, 100);
  assert.equal(state.energy, 0);
  assert.equal(state.honey, 7);
  assert.equal(state.tasks.pet, TODAY);
  assert.equal(state.tasks.feed_berries, TODAY);
  assert.deepEqual(state.food, { berries: 2, fish: 0, treat: 0, apple: 0, porridge: 0 });
});

test("first visit sets today's date without reducing stats", () => {
  const state = freshState();
  assert.equal(state.lastVisitDate, TODAY);
  assert.equal(state.streak, 1);
  assert.equal(state.satiety, 40);
  assert.equal(state.energy, 35);
  assert.equal(state.mood, 45);
  assert.equal(state.honey, 10);
  assert.equal(state.tasks.login, TODAY);
  assert.equal(Object.entries(state.tasks).filter(([id]) => id !== "login").every(([, date]) => date === null), true);
});

test("missed days reduce stats more strongly and reset daily tasks", () => {
  const previous = normalizeState({ ...DEFAULT_STATE, satiety: 50, energy: 50, mood: 50, lastVisitDate: "2026-12-01", tasks: { pet: "2026-12-01" } });
  const state = applyDailyState(previous, TODAY);
  assert.equal(state.satiety, 16);
  assert.equal(state.energy, 22);
  assert.equal(state.mood, 26);
  assert.equal(state.streak, 1);
  assert.equal(completedTaskCount(state, TODAY), 1);
});

test("petting completes the pet task and awards honey once", () => {
  const first = petState(freshState(), TODAY);
  assert.deepEqual(first.completed, ["pet"]);
  assert.equal(first.earned, 20);
  assert.equal(first.state.honey, 30);
  assert.equal(first.state.mood, 53);
  assert.equal(first.state.energy, 39);
  assert.equal(petState(first.state, TODAY).earned, 0);
});

test("daily login completes automatically and is rewarded only once", () => {
  const first = freshState();
  assert.equal(first.tasks.login, TODAY);
  assert.equal(first.honey, 10);
  assert.equal(applyDailyState(first, TODAY).honey, 10);
});

test("food can be purchased and fed, completing its own task", () => {
  const bought = buyFoodState(normalizeState({ honey: 20 }), "fish");
  assert.equal(bought.ok, true);
  assert.equal(bought.state.honey, 8);
  assert.equal(bought.state.food.fish, 1);

  const result = feedFoodState({ ...freshState(), ...bought.state, actionDate: TODAY }, "fish", TODAY);
  assert.deepEqual(result.completed, ["feed_fish"]);
  assert.equal(result.earned, 15);
  assert.equal(result.state.food.fish, 0);
  assert.equal(result.state.satiety, 60);
  assert.equal(result.state.energy, 43);
  assert.equal(result.state.mood, 49);
});

test("petting and feeding any food complete care", () => {
  const afterPet = petState(freshState(), TODAY).state;
  const purchased = buyFoodState({ ...afterPet, honey: 20 }, "berries").state;
  const result = feedFoodState(purchased, "berries", TODAY);
  assert.deepEqual(result.completed, ["feed_berries", "care"]);
  assert.equal(result.earned, 20);
});

test("food purchase and feeding enforce stock, honey and daily limits", () => {
  const poor = buyFoodState(normalizeState({ honey: 1 }), "fish");
  assert.equal(poor.ok, false);
  assert.equal(poor.reason, "not_enough");

  let state = buyFoodState(normalizeState({ honey: 100 }), "berries").state;
  state = { ...state, food: { berries: 4 } };
  for (let index = 0; index < MAX_DAILY_ACTIONS; index += 1) {
    const result = feedFoodState(state, "berries", TODAY);
    assert.equal(result.allowed, true);
    state = result.state;
  }
  assert.equal(feedFoodState(state, "berries", TODAY).reason, "limit");
  assert.equal(feedFoodState(normalizeState(null), "berries", TODAY).reason, "no_food");
});

test("visiting discounts completes its task only once", () => {
  const first = visitDiscountsState(freshState(), TODAY);
  assert.deepEqual(first.completed, ["discounts"]);
  assert.equal(first.earned, 10);
  assert.equal(visitDiscountsState(first.state, TODAY).earned, 0);
});

test("discount redemption handles success, repeat purchase and lack of honey", () => {
  const rich = normalizeState({ honey: 1000 });
  const success = redeemDiscountState(rich, "cinema", TODAY);
  assert.equal(success.ok, true);
  assert.equal(success.state.honey, 100);
  assert.equal(success.state.discounts.cinema, TODAY);
  assert.equal(redeemDiscountState(success.state, "cinema", TODAY).reason, "already");
  assert.equal(redeemDiscountState(normalizeState({ honey: 5 }), "internet", TODAY).reason, "not_enough");
  assert.equal(redeemDiscountState(rich, "unknown", TODAY).reason, "unknown");
});

test("task summary and food definitions stay in sync", () => {
  const state = normalizeState({ tasks: { pet: TODAY, feed_fish: TODAY } });
  assert.equal(completedTaskCount(state, TODAY), 2);
  assert.equal(taskSummary(state, TODAY).length, TASKS.length);
  assert.equal(FOODS.length, 5);
  assert.equal(DISCOUNTS.length, 5);
  assert.equal(FOODS.find((food) => food.id === "porridge").satiety, 28);
  assert.equal(DISCOUNTS.find((discount) => discount.id === "cinema").cost, 900);
});

test("customization keeps free defaults and charges for new wardrobe items", () => {
  const state = freshState();
  assert.deepEqual(state.customization, { color: "classic", headwear: "none", glasses: "none", mittens: "none" });
  assert.deepEqual(state.wardrobe, { outfits: ["classic"], color: ["classic"], headwear: ["none"], glasses: ["none"], mittens: ["none"] });
  assert.equal(CUSTOMIZATION.headwear.some((item) => item.id === "crown"), true);
  assert.equal(CUSTOMIZATION.color.find((item) => item.id === "rose").cost, 0);
  assert.equal(CUSTOMIZATION.color.find((item) => item.id === "black").cost, 180);
  assert.equal(CUSTOMIZATION.color.find((item) => item.id === "white").minStreak, 10);
  assert.equal(CUSTOMIZATION.headwear.some((item) => item.id === "santa"), true);
  assert.equal(CUSTOMIZATION.headwear.some((item) => item.id === "witch"), true);
  assert.equal(CUSTOMIZATION.mittens.some((item) => item.id === "pumpkin"), true);

  const blocked = buyCustomizationState(state, "headwear", "wizard");
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "streak");

  const richState = { ...state, honey: 150, streak: 3 };
  const purchased = buyCustomizationState(richState, "headwear", "crown");
  assert.equal(purchased.ok, true);
  assert.equal(purchased.purchased, true);
  assert.equal(purchased.state.honey, 30);
  assert.equal(purchased.state.customization.headwear, "crown");

  const equipped = buyCustomizationState(purchased.state, "headwear", "none");
  assert.equal(equipped.ok, true);
  assert.equal(equipped.purchased, false);
  assert.equal(equipped.state.honey, 30);
  assert.equal(equipped.state.outfit, null);
});

test("ready-made outfits buy and equip a complete look", () => {
  const state = freshState();
  assert.equal(OUTFITS.some((outfit) => outfit.id === "new_year"), true);
  assert.equal(OUTFITS.some((outfit) => outfit.id === "halloween"), true);
  assert.equal(OUTFITS.some((outfit) => outfit.id === "beach"), true);

  const blocked = buyOutfitState(state, "halloween");
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "honey");

  const purchased = buyOutfitState({ ...state, honey: 200 }, "new_year");
  assert.equal(purchased.ok, true);
  assert.equal(purchased.purchased, true);
  assert.equal(purchased.state.honey, 20);
  assert.equal(purchased.state.outfit, "new_year");
  assert.deepEqual(purchased.state.customization, {
    color: "classic",
    headwear: "santa",
    glasses: "snowflake",
    mittens: "santa"
  });
  assert.equal(purchased.state.wardrobe.headwear.includes("santa"), true);

  const equipped = buyOutfitState(purchased.state, "new_year");
  assert.equal(equipped.ok, true);
  assert.equal(equipped.purchased, false);
  assert.equal(equipped.state.honey, 20);
});

test("Russian plural forms and name cases are correct", () => {
  assert.equal(honeyWord(1), "бочонок");
  assert.equal(honeyWord(2), "бочонка");
  assert.equal(honeyWord(5), "бочонков");
  assert.equal(accusative("Тайга"), "Тайгу");
  assert.equal(accusative("Артем"), "Артем");
});

test("todayKey and daysBetween use local calendar days", () => {
  assert.equal(todayKey(new Date(2026, 11, 3, 23, 45)), TODAY);
  assert.equal(daysBetween("2026-12-01", TODAY), 2);
});
