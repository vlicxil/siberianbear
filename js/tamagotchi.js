export const STORAGE_KEY = "siberian-bear-tamagotchi-v1";
export const MAX_DAILY_ACTIONS = 3;

export const FOODS = Object.freeze([
  Object.freeze({ id: "berries", title: "Ягоды", note: "Лёгкий перекус", cost: 6, satiety: 10, energy: 2, mood: 3, icon: "berries" }),
  Object.freeze({ id: "fish", title: "Рыбка", note: "Сытный обед", cost: 12, satiety: 20, energy: 8, mood: 4, icon: "fish" }),
  Object.freeze({ id: "treat", title: "Лакомство", note: "Поднимает настроение", cost: 20, satiety: 12, energy: 15, mood: 10, icon: "treat" }),
  Object.freeze({ id: "apple", title: "Яблоко", note: "Свежий перекус", cost: 16, satiety: 15, energy: 5, mood: 7, icon: "apple" }),
  Object.freeze({ id: "porridge", title: "Медовая каша", note: "Тёплый и питательный завтрак", cost: 28, satiety: 28, energy: 10, mood: 6, icon: "porridge" })
]);

export const TASKS = Object.freeze([
  Object.freeze({ id: "login", title: "Войти 1 раз в день", note: "Первый вход за сегодня", reward: 10, icon: "login" }),
  Object.freeze({ id: "pet", title: "Погладь Тайгу", note: "Первое поглаживание за день", reward: 20, icon: "paw" }),
  Object.freeze({ id: "feed_berries", title: "Покорми ягодами", note: "Выбери ягоды в меню еды", reward: 10, icon: "berries" }),
  Object.freeze({ id: "feed_fish", title: "Покорми рыбкой", note: "Выбери рыбку в меню еды", reward: 15, icon: "fish" }),
  Object.freeze({ id: "feed_treat", title: "Угости лакомством", note: "Выбери лакомство в меню еды", reward: 20, icon: "treat" }),
  Object.freeze({ id: "discounts", title: "Загляни в скидки", note: "Открой раздел предложений", reward: 10, icon: "ticket" }),
  Object.freeze({ id: "care", title: "Позаботься о Тайге", note: "Погладь и покорми любым блюдом", reward: 10, icon: "heart" })
]);

export const DISCOUNTS = Object.freeze([
  Object.freeze({
    id: "cinema",
    title: "Кино онлайн",
    tag: "Онлайн-кинотеатр",
    subtitle: "Скидка на фильм",
    label: "−20%",
    cost: 900,
    icon: "ticket",
    accent: "pink"
  }),
  Object.freeze({
    id: "internet",
    title: "Интернет 1 Гбит/с",
    tag: "GPON",
    subtitle: "Скидка на подключение",
    label: "−15%",
    cost: 1400,
    icon: "wifi",
    accent: "blue"
  }),
  Object.freeze({
    id: "camera",
    title: "Видеонаблюдение",
    tag: "Дозор",
    subtitle: "Скидка на комплект",
    label: "−10%",
    cost: 2000,
    icon: "camera",
    accent: "green"
  }),
  Object.freeze({
    id: "premium",
    title: "Премиум-подписка",
    tag: "Премиум",
    subtitle: "Доступ к расширенным возможностям",
    label: "−25%",
    cost: 2800,
    icon: "gift",
    accent: "pink"
  }),
  Object.freeze({
    id: "smart_home",
    title: "Умный дом",
    tag: "Комфорт",
    subtitle: "Скидка на комплект устройств",
    label: "−18%",
    cost: 3600,
    icon: "home",
    accent: "blue"
  })
]);

export const CUSTOMIZATION = Object.freeze({
  color: Object.freeze([
    Object.freeze({ id: "classic", title: "Классический", cost: 0, rarity: "Базовый" }),
    Object.freeze({ id: "rose", title: "Розовый", cost: 0, rarity: "Бесплатный" }),
    Object.freeze({ id: "honey", title: "Медовый", cost: 25, rarity: "Недорогой" }),
    Object.freeze({ id: "lavender", title: "Лавандовый", cost: 100, rarity: "Дорогой" }),
    Object.freeze({ id: "sky", title: "Небесный", cost: 0, rarity: "За серию", minStreak: 5 }),
    Object.freeze({ id: "mint", title: "Мятный", cost: 0, rarity: "За серию", minStreak: 7 }),
    Object.freeze({ id: "black", title: "Чёрный", cost: 180, rarity: "Дорогой" }),
    Object.freeze({ id: "white", title: "Белый", cost: 0, rarity: "За серию", minStreak: 10 })
  ]),
  headwear: Object.freeze([
    Object.freeze({ id: "none", title: "Без головного убора", cost: 0, rarity: "Базовый" }),
    Object.freeze({ id: "flower", title: "Цветочек", cost: 0, rarity: "Бесплатный" }),
    Object.freeze({ id: "cap", title: "Кепка", cost: 25, rarity: "Недорогой" }),
    Object.freeze({ id: "beanie", title: "Тёплая шапка", cost: 50, rarity: "Недорогой" }),
    Object.freeze({ id: "crown", title: "Корона", cost: 120, rarity: "Дорогой" }),
    Object.freeze({ id: "wizard", title: "Шляпа волшебника", cost: 0, rarity: "За серию", minStreak: 7 }),
    Object.freeze({ id: "santa", title: "Шапка Санты", cost: 0, rarity: "За серию", minStreak: 10 }),
    Object.freeze({ id: "witch", title: "Шляпа ведьмы", cost: 130, rarity: "Дорогой" }),
    Object.freeze({ id: "bunny", title: "Пасхальные ушки", cost: 80, rarity: "Дорогой" }),
    Object.freeze({ id: "antlers", title: "Оленьи рожки", cost: 100, rarity: "Дорогой" })
  ]),
  glasses: Object.freeze([
    Object.freeze({ id: "none", title: "Без очков", cost: 0, rarity: "Базовый" }),
    Object.freeze({ id: "round", title: "Круглые очки", cost: 0, rarity: "Бесплатный" }),
    Object.freeze({ id: "star", title: "Звёздные очки", cost: 60, rarity: "Дорогой" }),
    Object.freeze({ id: "shades", title: "Солнечные очки", cost: 90, rarity: "Дорогой" }),
    Object.freeze({ id: "hearts", title: "Очки-сердечки", cost: 0, rarity: "За серию", minStreak: 5 }),
    Object.freeze({ id: "snowflake", title: "Снежные очки", cost: 75, rarity: "Дорогой" })
  ]),
  mittens: Object.freeze([
    Object.freeze({ id: "none", title: "Без варежек", cost: 0, rarity: "Базовый" }),
    Object.freeze({ id: "blue", title: "Синие варежки", cost: 0, rarity: "Бесплатный" }),
    Object.freeze({ id: "pink", title: "Розовые варежки", cost: 35, rarity: "Недорогой" }),
    Object.freeze({ id: "green", title: "Мятные варежки", cost: 75, rarity: "Дорогой" }),
    Object.freeze({ id: "gold", title: "Золотые варежки", cost: 0, rarity: "За серию", minStreak: 7 }),
    Object.freeze({ id: "santa", title: "Рождественские варежки", cost: 65, rarity: "Дорогой" }),
    Object.freeze({ id: "pumpkin", title: "Тыквенные варежки", cost: 85, rarity: "Дорогой" })
  ])
});

export const OUTFITS = Object.freeze([
  Object.freeze({
    id: "classic",
    title: "Повседневный",
    description: "Тайга без аксессуаров",
    cost: 0,
    rarity: "Базовый",
    color: "classic",
    headwear: "none",
    glasses: "none",
    mittens: "none"
  }),
  Object.freeze({
    id: "new_year",
    title: "Новый год",
    description: "Праздничная зимняя экипировка",
    cost: 180,
    rarity: "Праздничный",
    color: "classic",
    headwear: "santa",
    glasses: "snowflake",
    mittens: "santa"
  }),
  Object.freeze({
    id: "halloween",
    title: "Хэллоуин",
    description: "Таинственный образ с тыквенными варежками",
    cost: 160,
    rarity: "Праздничный",
    color: "black",
    headwear: "witch",
    glasses: "star",
    mittens: "pumpkin"
  }),
  Object.freeze({
    id: "beach",
    title: "Пляжный день",
    description: "Лёгкий летний образ",
    cost: 120,
    rarity: "Сезонный",
    color: "sky",
    headwear: "cap",
    glasses: "shades",
    mittens: "blue"
  }),
  Object.freeze({
    id: "sweet_summer",
    title: "Летняя прогулка",
    description: "Яркий образ для тёплого дня",
    cost: 90,
    rarity: "Сезонный",
    color: "rose",
    headwear: "flower",
    glasses: "round",
    mittens: "pink"
  })
]);

export const DEFAULT_STATE = Object.freeze({
  name: "Тайга",
  satiety: 40,
  energy: 35,
  mood: 45,
  honey: 0,
  streak: 0,
  tasks: Object.freeze({ login: null, pet: null, feed_berries: null, feed_fish: null, feed_treat: null, discounts: null, care: null }),
  discounts: Object.freeze({ cinema: null, internet: null, camera: null, premium: null, smart_home: null }),
  food: Object.freeze({ berries: 0, fish: 0, treat: 0, apple: 0, porridge: 0 }),
  outfit: "classic",
  customization: Object.freeze({ color: "classic", headwear: "none", glasses: "none", mittens: "none" }),
  wardrobe: Object.freeze({ outfits: Object.freeze(["classic"]), color: Object.freeze(["classic"]), headwear: Object.freeze(["none"]), glasses: Object.freeze(["none"]), mittens: Object.freeze(["none"]) }),
  lastVisitDate: null,
  lastPetDate: null,
  lastFeedDate: null,
  actionDate: null,
  petUses: 0,
  feedUses: 0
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
  const rawFood = source.food && typeof source.food === "object" ? source.food : {};
  const rawCustomization = source.customization && typeof source.customization === "object" ? source.customization : {};
  const rawWardrobe = source.wardrobe && typeof source.wardrobe === "object" ? source.wardrobe : {};
  const tasks = {};

  for (const task of TASKS) {
    tasks[task.id] = dateOrNull(rawTasks[task.id]);
  }

  // Миграция старого одиночного задания: taskDate + taskClaimed -> tasks.pet.
  if (!tasks.pet && source.taskClaimed) {
    tasks.pet = dateOrNull(source.taskDate);
  }
  if (source.taskClaimed && !tasks.feed_berries) {
    tasks.feed_berries = dateOrNull(source.taskDate);
  }

  const discounts = {};
  for (const discount of DISCOUNTS) {
    discounts[discount.id] = dateOrNull(rawDiscounts[discount.id]);
  }

  const food = {};
  for (const item of FOODS) {
    food[item.id] = Math.max(0, Math.round(numberOr(rawFood[item.id], 0)));
  }

  const customization = {};
  const wardrobe = {};
  const outfitIds = new Set(OUTFITS.map((outfit) => outfit.id));
  const ownedOutfits = Array.isArray(rawWardrobe.outfits)
    ? rawWardrobe.outfits.filter((id) => outfitIds.has(id))
    : [];
  if (!ownedOutfits.includes(OUTFITS[0].id)) ownedOutfits.unshift(OUTFITS[0].id);
  wardrobe.outfits = [...new Set(ownedOutfits)];
  for (const [category, options] of Object.entries(CUSTOMIZATION)) {
    const ids = new Set(options.map((option) => option.id));
    const defaultId = options[0].id;
    const owned = Array.isArray(rawWardrobe[category])
      ? rawWardrobe[category].filter((id) => ids.has(id))
      : [];
    if (!owned.includes(defaultId)) owned.unshift(defaultId);
    wardrobe[category] = [...new Set(owned)];
    customization[category] = wardrobe[category].includes(rawCustomization[category])
      ? rawCustomization[category]
      : defaultId;
  }
  const selectedOutfit = source.outfit === null
    ? null
    : wardrobe.outfits.includes(source.outfit)
      ? source.outfit
      : OUTFITS[0].id;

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
    food,
    outfit: selectedOutfit,
    customization,
    wardrobe,
    lastVisitDate: dateOrNull(source.lastVisitDate),
    lastPetDate: dateOrNull(source.lastPetDate),
    lastFeedDate: dateOrNull(source.lastFeedDate),
    actionDate: dateOrNull(source.actionDate),
    petUses: Math.max(0, Math.min(MAX_DAILY_ACTIONS, Math.round(numberOr(source.petUses, 0)))),
    feedUses: Math.max(0, Math.min(MAX_DAILY_ACTIONS, Math.round(numberOr(source.feedUses, 0))))
  };
}

export function customizationOption(category, id) {
  return CUSTOMIZATION[category]?.find((option) => option.id === id) || null;
}

export function buyCustomizationState(state, category, id) {
  const option = customizationOption(category, id);
  if (!option) return { ok: false, reason: "unknown" };
  const wardrobe = Object.fromEntries(
    Object.entries(state.wardrobe || {}).map(([key, ids]) => [key, [...ids]])
  );
  wardrobe[category] ||= [CUSTOMIZATION[category][0].id];
  const owned = wardrobe[category].includes(id);
  if (!owned && option.minStreak && state.streak < option.minStreak) {
    return { ok: false, reason: "streak", option };
  }

  if (!owned && state.honey < option.cost) {
    return { ok: false, reason: "honey", option };
  }

  const next = {
    ...state,
    outfit: null,
    honey: owned ? state.honey : state.honey - option.cost,
    customization: { ...(state.customization || {}), [category]: id },
    wardrobe: {
      ...wardrobe,
      [category]: owned ? wardrobe[category] : [...wardrobe[category], id]
    }
  };
  return { ok: true, state: next, option, purchased: !owned };
}

export function outfitOption(id) {
  return OUTFITS.find((outfit) => outfit.id === id) || null;
}

export function buyOutfitState(state, id) {
  const outfit = outfitOption(id);
  if (!outfit) return { ok: false, reason: "unknown" };
  const wardrobe = Object.fromEntries(
    Object.entries(state.wardrobe || {}).map(([key, ids]) => [key, [...ids]])
  );
  wardrobe.outfits ||= [OUTFITS[0].id];
  const owned = wardrobe.outfits.includes(id);
  if (!owned && state.honey < outfit.cost) {
    return { ok: false, reason: "honey", outfit };
  }

  for (const [category, itemId] of Object.entries({
    color: outfit.color,
    headwear: outfit.headwear,
    glasses: outfit.glasses,
    mittens: outfit.mittens
  })) {
    wardrobe[category] ||= [CUSTOMIZATION[category][0].id];
    if (!wardrobe[category].includes(itemId)) wardrobe[category].push(itemId);
  }
  if (!wardrobe.outfits.includes(id)) wardrobe.outfits.push(id);

  return {
    ok: true,
    outfit,
    purchased: !owned,
    state: {
      ...state,
      honey: owned ? state.honey : state.honey - outfit.cost,
      outfit: id,
      customization: {
        ...(state.customization || {}),
        color: outfit.color,
        headwear: outfit.headwear,
        glasses: outfit.glasses,
        mittens: outfit.mittens
      },
      wardrobe
    }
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
    next.satiety = clamp(next.satiety - Math.min(60, 20 + extraDays * 14), 5, 100);
    next.energy = clamp(next.energy - Math.min(50, 16 + extraDays * 12), 5, 100);
    next.mood = clamp(next.mood - Math.min(55, 14 + extraDays * 10), 5, 100);
    next.streak = missedDays === 1 ? (next.streak || 0) + 1 : 1;
    next.lastVisitDate = today;
  }

  if (next.actionDate !== today) {
    next.actionDate = today;
    next.petUses = 0;
    next.feedUses = 0;
  }

  for (const task of TASKS) {
    if (next.tasks[task.id] !== today) next.tasks[task.id] = null;
  }

  for (const discount of DISCOUNTS) {
    if (next.discounts[discount.id] !== today) next.discounts[discount.id] = null;
  }

  if (next.tasks.login !== today) {
    const loginTask = TASKS.find((task) => task.id === "login");
    next.tasks.login = today;
    next.honey += loginTask.reward;
  }

  return next;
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
  const fedToday = next.lastFeedDate === today;
  if (next.tasks.pet === today && fedToday) {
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

  if (next.actionDate === today && next.petUses >= MAX_DAILY_ACTIONS) {
    return { state: next, allowed: false, reason: "limit", completed, earned, wasHappy };
  }

  next.actionDate = today;
  next.petUses = next.actionDate === state.actionDate ? next.petUses + 1 : 1;
  next.mood = clamp(next.mood + 8, 0, 100);
  next.energy = clamp(next.energy + 4, 0, 100);
  next.lastPetDate = today;

  earned += completeTask(next, "pet", today, completed);
  earned += completeCareIfReady(next, today, completed);

  return {
    state: next,
    allowed: true,
    completed,
    earned,
    taskCompleted: completed.includes("pet"),
    wasHappy
  };
}

export function feedFoodState(state, foodId, today = todayKey()) {
  const next = {
    ...state,
    tasks: { ...(state.tasks || {}) },
    food: { ...(state.food || {}) }
  };
  const food = FOODS.find((item) => item.id === foodId);
  const completed = [];
  let earned = 0;

  if (!food) {
    return { state: next, allowed: false, reason: "unknown_food", fed: false, completed, earned };
  }
  if (next.actionDate === today && next.feedUses >= MAX_DAILY_ACTIONS) {
    return { state: next, allowed: false, reason: "limit", fed: false, completed, earned };
  }
  if (!next.food[foodId]) {
    return { state: next, allowed: false, reason: "no_food", fed: false, completed, earned, food };
  }

  next.actionDate = today;
  next.feedUses = next.actionDate === state.actionDate ? next.feedUses + 1 : 1;
  next.food[foodId] -= 1;
  next.satiety = clamp(next.satiety + food.satiety, 0, 100);
  next.energy = clamp(next.energy + food.energy, 0, 100);
  next.mood = clamp(next.mood + food.mood, 0, 100);
  next.lastFeedDate = today;

  earned += completeTask(next, `feed_${food.id}`, today, completed);
  earned += completeCareIfReady(next, today, completed);

  return {
    state: next,
    allowed: true,
    fed: true,
    completed,
    earned,
    food
  };
}

export function buyFoodState(state, foodId) {
  const food = FOODS.find((item) => item.id === foodId);
  if (!food) return { ok: false, reason: "unknown_food", state };
  if (state.honey < food.cost) return { ok: false, reason: "not_enough", state, food };

  return {
    ok: true,
    food,
    state: {
      ...state,
      honey: state.honey - food.cost,
      food: { ...(state.food || {}), [food.id]: (state.food?.[food.id] || 0) + 1 }
    }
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
