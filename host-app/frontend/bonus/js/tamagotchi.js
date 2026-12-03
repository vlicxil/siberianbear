export const STORAGE_KEY = "siberian-bear-tamagotchi-v1";

export const TASKS = Object.freeze([
  Object.freeze({ id: "pet", title: "Погладь Тайгу", note: "Первое поглаживание за день", reward: 20, icon: "paw" }),
  Object.freeze({ id: "feed", title: "Покорми Тайгу", note: "Угости малыша мёдом", reward: 10, icon: "apple" }),
  Object.freeze({ id: "discounts", title: "Загляни в скидки", note: "Открой раздел предложений", reward: 10, icon: "ticket" }),
  Object.freeze({ id: "care", title: "Погладь и покорми", note: "Выполни обе заботы за день", reward: 10, icon: "heart" })
]);

export const DISCOUNTS = Object.freeze([
  Object.freeze({
    id: "cinema",
    title: "Кино онлайн",
    tag: "Онлайн-кинотеатр",
    subtitle: "Скидка на фильм",
    label: "−20%",
    cost: 250,
    icon: "ticket",
    accent: "pink"
  }),
  Object.freeze({
    id: "internet",
    title: "Интернет 1 Гбит/с",
    tag: "GPON",
    subtitle: "Скидка на подключение",
    label: "−15%",
    cost: 300,
    icon: "wifi",
    accent: "blue"
  }),
  Object.freeze({
    id: "camera",
    title: "Видеонаблюдение",
    tag: "Дозор",
    subtitle: "Скидка на комплект",
    label: "−10%",
    cost: 350,
    icon: "camera",
    accent: "green"
  })
]);

export const DEFAULT_STATE = Object.freeze({
  name: "Тайга",
  satiety: 85,
  energy: 70,
  mood: 95,
  honey: 0,
  streak: 0,
  tasks: Object.freeze({ pet: null, feed: null, discounts: null, care: null }),
  discounts: Object.freeze({ cinema: null, internet: null, camera: null }),
  lastVisitDate: null,
  lastPetDate: null,
  lastFeedDate: null
});

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function todayKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

export function daysBetween(fromKey, toKey) {
  const [fromYear, fromMonth, fromDay] = fromKey.split("-").map(Number);
  const [toYear, toMonth, toDay] = toKey.split("-").map(Number);
  const from = Date.UTC(fromYear, fromMonth - 1, fromDay);
  const to = Date.UTC(toYear, toMonth - 1, toDay);
  return Math.round((to - from) / 86400000);
}

function numberOr(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function dateOrNull(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

export function normalizeState(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const rawTasks = source.tasks && typeof source.tasks === "object" ? source.tasks : {};
  const rawDiscounts = source.discounts && typeof source.discounts === "object" ? source.discounts : {};
  const tasks = {};

  for (const task of TASKS) {
    tasks[task.id] = dateOrNull(rawTasks[task.id]);
  }

  // Миграция старого одиночного задания: taskDate + taskClaimed -> tasks.pet.
  if (!tasks.pet && source.taskClaimed) {
    tasks.pet = dateOrNull(source.taskDate);
  }

  const discounts = {};
  for (const discount of DISCOUNTS) {
    discounts[discount.id] = dateOrNull(rawDiscounts[discount.id]);
  }

  return {
    ...DEFAULT_STATE,
    ...source,
    name: typeof source.name === "string" && source.name.trim() ? source.name.trim().slice(0, 18) : DEFAULT_STATE.name,
    satiety: clamp(numberOr(source.satiety, DEFAULT_STATE.satiety), 0, 100),
    energy: clamp(numberOr(source.energy, DEFAULT_STATE.energy), 0, 100),
    mood: clamp(numberOr(source.mood, DEFAULT_STATE.mood), 0, 100),
    honey: Math.max(0, Math.round(numberOr(source.honey, numberOr(source.mice, 0)))),
    streak: Math.max(0, Math.round(numberOr(source.streak, source.lastVisitDate ? 1 : 0))),
    tasks,
    discounts,
    lastVisitDate: dateOrNull(source.lastVisitDate),
    lastPetDate: dateOrNull(source.lastPetDate),
    lastFeedDate: dateOrNull(source.lastFeedDate)
  };
}

export function applyDailyState(state, today = todayKey()) {
  const next = {
    ...state,
    tasks: { ...(state.tasks || {}) },
    discounts: { ...(state.discounts || {}) }
  };

  if (!next.lastVisitDate) {
    next.lastVisitDate = today;
    next.streak = Math.max(1, next.streak || 0);
  } else if (next.lastVisitDate !== today) {
    const missedDays = Math.max(1, daysBetween(next.lastVisitDate, today));
    const extraDays = Math.max(0, missedDays - 1);
    next.satiety = clamp(next.satiety - Math.min(30, 5 + extraDays * 8), 20, 100);
    next.energy = clamp(next.energy - Math.min(20, 4 + extraDays * 5), 20, 100);
    next.mood = clamp(next.mood - Math.min(25, 3 + extraDays * 7), 20, 100);
    next.streak = missedDays === 1 ? (next.streak || 0) + 1 : 1;
    next.lastVisitDate = today;
  }

  for (const task of TASKS) {
    if (next.tasks[task.id] !== today) next.tasks[task.id] = null;
  }

  for (const discount of DISCOUNTS) {
    if (next.discounts[discount.id] !== today) next.discounts[discount.id] = null;
  }

  return next;
}

export function moodInfo(mood) {
  if (mood >= 85) return { emoji: "😊", text: "Счастлив и бодр" };
  if (mood >= 60) return { emoji: "🙂", text: "В хорошем настроении" };
  if (mood >= 35) return { emoji: "😔", text: "Скучает по тебе" };
  return { emoji: "😢", text: "Грустит без внимания" };
}

export function accusative(name) {
  return /[ая]$/i.test(name) ? `${name.slice(0, -1)}у` : name;
}

export function honeyWord(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "бочонок";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "бочонка";
  return "бочонков";
}

export function daysWord(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "день";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "дня";
  return "дней";
}

export function isTaskDone(state, taskId, today = todayKey()) {
  return state?.tasks?.[taskId] === today;
}

export function completedTaskCount(state, today = todayKey()) {
  return TASKS.filter((task) => isTaskDone(state, task.id, today)).length;
}

export function taskSummary(state, today = todayKey()) {
  return TASKS.map((task) => ({
    ...task,
    done: isTaskDone(state, task.id, today)
  }));
}

function completeTask(next, taskId, today, completed) {
  const task = TASKS.find((item) => item.id === taskId);
  if (!task || next.tasks[taskId] === today) return 0;

  next.tasks[taskId] = today;
  next.honey += task.reward;
  completed.push(taskId);
  return task.reward;
}

function completeCareIfReady(next, today, completed) {
  if (next.tasks.pet === today && next.tasks.feed === today) {
    return completeTask(next, "care", today, completed);
  }
  return 0;
}

export function petState(state, today = todayKey()) {
  const next = {
    ...state,
    tasks: { ...(state.tasks || {}) }
  };
  const wasHappy = next.mood >= 100 && next.energy >= 100;
  const completed = [];
  let earned = 0;

  next.mood = clamp(next.mood + 8, 0, 100);
  next.energy = clamp(next.energy + 4, 0, 100);
  next.lastPetDate = today;

  earned += completeTask(next, "pet", today, completed);
  earned += completeCareIfReady(next, today, completed);

  return {
    state: next,
    completed,
    earned,
    taskCompleted: completed.includes("pet"),
    wasHappy
  };
}

export function feedState(state, today = todayKey()) {
  const next = {
    ...state,
    tasks: { ...(state.tasks || {}) }
  };
  const wasFull = next.satiety >= 100;
  const completed = [];
  let earned = 0;

  if (wasFull) {
    next.mood = clamp(next.mood + 2, 0, 100);
  } else {
    next.satiety = clamp(next.satiety + 15, 0, 100);
    next.energy = clamp(next.energy + 6, 0, 100);
    next.mood = clamp(next.mood + 4, 0, 100);
  }
  next.lastFeedDate = today;

  earned += completeTask(next, "feed", today, completed);
  earned += completeCareIfReady(next, today, completed);

  return {
    state: next,
    fed: !wasFull,
    completed,
    earned
  };
}

export function visitDiscountsState(state, today = todayKey()) {
  const next = {
    ...state,
    tasks: { ...(state.tasks || {}) }
  };
  const completed = [];
  const earned = completeTask(next, "discounts", today, completed);

  return { state: next, completed, earned };
}

export function redeemDiscountState(state, discountId, today = todayKey()) {
  const discount = DISCOUNTS.find((item) => item.id === discountId);
  if (!discount) return { ok: false, reason: "unknown", state };

  if (state.discounts?.[discountId] === today) {
    return { ok: false, reason: "already", state, discount };
  }

  if (state.honey < discount.cost) {
    return { ok: false, reason: "not_enough", state, discount };
  }

  const next = {
    ...state,
    honey: state.honey - discount.cost,
    discounts: {
      ...(state.discounts || {}),
      [discountId]: today
    }
  };

  return { ok: true, state: next, discount };
}
