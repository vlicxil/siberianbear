import {
  TASKS,
  FOODS,
  DISCOUNTS,
  CUSTOMIZATION,
  OUTFITS,
  STORAGE_KEY,
  normalizeState,
  applyDailyState,
  todayKey,
  accusative,
  honeyWord,
  daysWord,
  completedTaskCount,
  taskSummary,
  petState,
  feedFoodState,
  buyFoodState,
  visitDiscountsState,
  redeemDiscountState,
  buyCustomizationState,
  buyOutfitState,
  MAX_DAILY_ACTIONS
} from "./tamagotchi.js";
import { nativeBridge } from "./bridge.js";

const $ = (id) => document.getElementById(id);
const TASK_ALERTS_KEY = `${STORAGE_KEY}-task-alerts`;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[character]));

if (new URLSearchParams(window.location.search).get("reset") === "1") {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(TASK_ALERTS_KEY);
  window.history.replaceState({}, "", window.location.pathname);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return normalizeState(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeState(null);
  }
}

function loadTaskAlerts() {
  const today = todayKey();
  try {
    const raw = localStorage.getItem(TASK_ALERTS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || parsed.date !== today || !Array.isArray(parsed.ids)) {
      return { date: today, ids: [] };
    }
    return { date: today, ids: [...new Set(parsed.ids.filter((id) => typeof id === "string"))] };
  } catch {
    return { date: today, ids: [] };
  }
}

function saveTaskAlerts() {
  try {
    localStorage.setItem(TASK_ALERTS_KEY, JSON.stringify(taskAlerts));
  } catch {
    // Уведомления продолжают работать в памяти, если localStorage недоступен.
  }
}

const loadedState = loadState();
let state = applyDailyState(loadedState);
let taskAlerts = loadTaskAlerts();
let actionTimer = null;
let discountsVisited = false;

function recordTaskCompletions(ids = []) {
  const today = todayKey();
  const current = taskAlerts.date === today ? taskAlerts.ids : [];
  const unread = new Set(current);

  for (const id of ids) {
    if (state.tasks[id] === today) unread.add(id);
  }

  if (taskAlerts.date === today && unread.size === current.length) return;
  taskAlerts = { date: today, ids: [...unread] };
  saveTaskAlerts();
}

function unreadTaskIds() {
  const today = todayKey();
  if (taskAlerts.date !== today) return [];
  return taskAlerts.ids.filter((id) => state.tasks[id] === today);
}

recordTaskCompletions(
  Object.keys(state.tasks).filter((id) => state.tasks[id] === todayKey() && loadedState.tasks[id] !== todayKey())
);

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Демо продолжает работать в памяти, если localStorage недоступен.
  }
}

function setStat(name, value) {
  $(`${name}-bar`).style.width = `${value}%`;
  $(`${name}-value`).textContent = `${value}%`;
}

function taskTitle(task) {
  if (task.id === "pet") return `Погладь ${accusative(state.name)}`;
  return task.title;
}

function renderTasks() {
  const done = completedTaskCount(state);
  const unread = unreadTaskIds();
  const hasUnread = unread.length > 0;
  $("tasks-progress").textContent = `${done} / ${TASKS.length}`;
  $("tasks-open").classList.toggle("has-completed", hasUnread);
  $("tasks-open").setAttribute(
    "aria-label",
    hasUnread
      ? `Задания дня: ${unread.length} новых, выполнено ${done} из ${TASKS.length}`
      : `Задания дня: выполнено ${done} из ${TASKS.length}`
  );
  $("tasks-count").hidden = !hasUnread;
  $("tasks-count").textContent = unread.length;

  $("task-list").innerHTML = taskSummary(state).map((task) => `
    <div class="task-row${task.done ? " is-done" : ""}">
      <span class="task-row-icon"><svg class="icon" aria-hidden="true"><use href="#icon-${task.icon}"/></svg></span>
      <div class="task-row-copy">
        <strong>${escapeHtml(taskTitle(task))}</strong>
        <span>${escapeHtml(task.note)}</span>
      </div>
      <span class="task-row-reward">
        ${task.done
          ? '<svg class="icon" aria-hidden="true"><use href="#icon-check"/></svg> Готово'
          : `+${task.reward} <svg class="barrel-mini" aria-hidden="true"><use href="#icon-barrel"/></svg>`}
      </span>
    </div>
  `).join("");
}

function renderDiscounts() {
  const today = todayKey();
  $("discounts-grid").innerHTML = DISCOUNTS.map((discount) => {
    const owned = state.discounts?.[discount.id] === today;
    return `
      <article class="discount-card discount-${discount.accent}${owned ? " is-owned" : ""}" aria-label="${escapeHtml(discount.title)}">
        <div class="discount-top">
          <span class="discount-icon"><svg class="icon" aria-hidden="true"><use href="#icon-${discount.icon}"/></svg></span>
          <span class="discount-tag">${escapeHtml(discount.tag)}</span>
          <span class="discount-label">${escapeHtml(discount.label)}</span>
        </div>
        <div class="discount-copy">
          <strong>${escapeHtml(discount.title)}</strong>
          <span>${escapeHtml(discount.subtitle)}</span>
        </div>
        <div class="discount-bottom">
          <span class="discount-cost"><svg class="barrel-mini" aria-hidden="true"><use href="#icon-barrel"/></svg>${discount.cost}</span>
          <button class="discount-buy" type="button" data-buy="${discount.id}"${owned ? " disabled" : ""}>
            ${owned ? "Получено" : "Обменять"}
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function renderFood() {
  const usesLeft = Math.max(0, MAX_DAILY_ACTIONS - state.feedUses);
  $("food-grid").innerHTML = FOODS.map((food) => {
    const inventory = state.food?.[food.id] || 0;
    const canBuy = state.honey >= food.cost;
    const canFeed = inventory > 0 && usesLeft > 0;
    return `
      <article class="food-card food-${food.id}">
        <div class="food-top">
          <span class="food-icon"><svg class="icon"><use href="#icon-${food.icon}"/></svg></span>
          <div class="food-copy">
            <strong>${escapeHtml(food.title)}</strong>
          </div>
          <span class="food-stock">×${inventory}</span>
        </div>
        <div class="food-stats">+${food.satiety} сытости · +${food.energy} энергии · +${food.mood} настроения</div>
        <div class="food-actions">
          <button class="food-buy" type="button" data-buy-food="${food.id}"${canBuy ? "" : " disabled"}>
            <svg class="barrel-mini" aria-hidden="true"><use href="#icon-barrel"/></svg>${food.cost}
          </button>
          <button class="food-feed" type="button" data-feed-food="${food.id}"${canFeed ? "" : " disabled"}>
            Кормить
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function applyCustomization() {
  const customization = state.customization || {};
  $("hero-card").dataset.bearColor = customization.color || "classic";
  for (const category of Object.keys(CUSTOMIZATION)) {
    const element = $(`bear-custom-${category}`);
    if (element) element.dataset.item = customization[category] || CUSTOMIZATION[category][0].id;
  }
}

function renderCustomization() {
  const wardrobe = state.wardrobe || {};
  for (const [category, options] of Object.entries(CUSTOMIZATION)) {
    const container = $(`custom-${category}-options`);
    if (!container) continue;
    const owned = new Set(wardrobe[category] || []);
    const selected = state.customization?.[category] || options[0].id;
    container.innerHTML = options.map((option) => {
      const isOwned = owned.has(option.id);
      const isSelected = selected === option.id;
      const streakLocked = !isOwned && option.minStreak && state.streak < option.minStreak;
      const canBuy = isOwned || (!streakLocked && state.honey >= option.cost);
      const price = option.cost
        ? `<span class="customization-price"><svg class="barrel-mini" aria-hidden="true"><use href="#icon-barrel"/></svg>${option.cost}</span>`
        : `<span class="customization-free">Бесплатно</span>`;
      const meta = isOwned
        ? '<span class="customization-owned">Есть</span>'
        : streakLocked
          ? `<span class="customization-locked">Серия ${option.minStreak} дн.</span>`
          : option.minStreak
            ? '<span class="customization-unlocked">Открыто за серию</span>'
          : price;
      return `
        <button class="customization-option${isSelected ? " is-selected" : ""}" type="button"
          data-custom-category="${category}" data-custom-id="${option.id}"${canBuy ? "" : " disabled"}>
          <strong>${escapeHtml(option.title)}</strong>
          <span class="customization-rarity">${escapeHtml(option.rarity || "Обычный")}</span>
          ${meta}
        </button>
      `;
    }).join("");
  }
}

function renderOutfits() {
  const container = $("custom-outfit-options");
  if (!container) return;
  const owned = new Set(state.wardrobe?.outfits || []);
  const selected = state.outfit || null;
  container.innerHTML = OUTFITS.map((outfit) => {
    const isOwned = owned.has(outfit.id);
    const isSelected = selected === outfit.id;
    const canBuy = isOwned || state.honey >= outfit.cost;
    const meta = isOwned
      ? '<span class="customization-owned">Есть</span>'
      : `<span class="customization-price"><svg class="barrel-mini" aria-hidden="true"><use href="#icon-barrel"/></svg>${outfit.cost}</span>`;
    return `
      <button class="customization-outfit${isSelected ? " is-selected" : ""}" type="button"
        data-outfit-id="${outfit.id}"${canBuy ? "" : " disabled"}>
        <span class="customization-outfit-icon">${outfit.id === "classic" ? "🐻" : outfit.id === "new_year" ? "🎄" : outfit.id === "halloween" ? "🎃" : outfit.id === "beach" ? "☀️" : "🌸"}</span>
        <span class="customization-outfit-copy">
          <strong>${escapeHtml(outfit.title)}</strong>
          <small>${escapeHtml(outfit.description)}</small>
          <span class="customization-rarity">${escapeHtml(outfit.rarity)}</span>
          ${meta}
        </span>
      </button>
    `;
  }).join("");
}

function render() {
  $("pet-name").textContent = state.name;

  setStat("satiety", state.satiety);
  setStat("energy", state.energy);
  setStat("mood", state.mood);

  $("honey-value").textContent = state.honey;
  $("pet-uses").textContent = `${state.petUses}/${MAX_DAILY_ACTIONS}`;
  $("feed-uses").textContent = `${state.feedUses}/${MAX_DAILY_ACTIONS}`;
  $("pet-button").disabled = state.petUses >= MAX_DAILY_ACTIONS;
  $("feed-button").disabled = state.feedUses >= MAX_DAILY_ACTIONS;
  $("streak-value").textContent = state.streak;
  $("streak-word").textContent = daysWord(state.streak);

  renderTasks();
  renderFood();
  renderDiscounts();
  applyCustomization();
  renderOutfits();
  renderCustomization();
}

let toastTimer = null;

function toast(message) {
  const element = $("toast");
  element.textContent = message;
  element.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("is-visible"), 2400);
}

function rewardMessage(earned) {
  return `+${earned} ${honeyWord(earned)} мёда`;
}

function statChangeMessage(changes, earned = 0) {
  const parts = Object.entries(changes)
    .filter(([, value]) => value > 0)
    .map(([label, value]) => `${label} +${value}`);
  if (earned) parts.push(rewardMessage(earned));
  return parts.join(" · ");
}

function animateAction(type, button, foodId) {
  const hero = $("hero-card");
  const food = $("bear-food");
  clearTimeout(actionTimer);
  hero.classList.remove("is-petting", "is-feeding");
  food.hidden = true;

  if (type === "feed" && foodId) {
    food.dataset.food = foodId;
    $("bear-food-icon").setAttribute("href", `#icon-${foodId}`);
  }

  void hero.offsetWidth;
  hero.classList.add(type === "pet" ? "is-petting" : "is-feeding");
  if (type === "feed" && foodId) food.hidden = false;

  if (button) {
    button.classList.remove("is-activated");
    void button.offsetWidth;
    button.classList.add("is-activated");
  }

  actionTimer = setTimeout(() => {
    hero.classList.remove("is-petting", "is-feeding");
    food.hidden = true;
  }, type === "pet" ? 850 : 1550);
}

function pet() {
  const previous = state;
  const result = petState(state, todayKey());
  if (!result.allowed) {
    toast("Погладить можно только 3 раза в сутки");
    return;
  }
  state = result.state;
  recordTaskCompletions(result.completed);
  saveState();
  render();
  animateAction("pet", $("pet-button"));

  const message = [
    result.completed.length ? "Задание выполнено!" : "",
    statChangeMessage({
    "Настроение": state.mood - previous.mood,
    "Энергия": state.energy - previous.energy
    }, result.earned)
  ].filter(Boolean).join(" · ");
  if (message) {
    toast(message);
  } else if (result.wasHappy) {
    toast("Тайга и так счастлива");
  } else {
    toast("Тайга довольно урчит");
  }
  if (result.completed.length) {
    nativeBridge.send("taskCompleted", {
      completed: result.completed,
      earned: result.earned,
      honey: state.honey
    });
  }

  nativeBridge.send("petPetted", {
    mood: state.mood,
    satiety: state.satiety,
    energy: state.energy,
    honey: state.honey
  });
}

function feedFood(foodId) {
  const previous = state;
  const result = feedFoodState(state, foodId, todayKey());
  if (!result.allowed) {
    toast(result.reason === "limit"
      ? "Кормить можно только 3 раза в сутки"
      : "Сначала купи эту еду за бочонки мёда");
    return;
  }
  state = result.state;
  recordTaskCompletions(result.completed);
  saveState();
  render();
  animateAction("feed", $("food-grid").querySelector(`[data-feed-food="${foodId}"]`), foodId);

  const message = [
    result.completed.length ? "Задание выполнено!" : "",
    statChangeMessage({
    "Сытость": state.satiety - previous.satiety,
    "Энергия": state.energy - previous.energy,
    "Настроение": state.mood - previous.mood
    }, result.earned)
  ].filter(Boolean).join(" · ");
  if (message) {
    toast(message);
  } else {
    toast(`Тайга съела: ${result.food.title}`);
  }
  if (result.completed.length) {
    nativeBridge.send("taskCompleted", {
      completed: result.completed,
      earned: result.earned,
      honey: state.honey
    });
  }

  nativeBridge.send("petFed", {
    mood: state.mood,
    satiety: state.satiety,
    energy: state.energy,
    honey: state.honey
  });
}

function buyFood(foodId) {
  const result = buyFoodState(state, foodId);
  if (!result.ok) {
    toast(result.reason === "not_enough"
      ? `Не хватает ${result.food.cost - state.honey} бочонков мёда`
      : "Еда не найдена");
    return;
  }
  state = result.state;
  saveState();
  render();
  toast(`${result.food.title} добавлены в запас`);
  nativeBridge.send("foodPurchased", { food: foodId, cost: result.food.cost, honey: state.honey });
}

function focusFood() {
  $("food-section").scrollIntoView({ behavior: "smooth", block: "center" });
}

function markDiscountsVisited() {
  if (discountsVisited) return;
  discountsVisited = true;

  const result = visitDiscountsState(state, todayKey());
  if (!result.completed.length) return;

  state = result.state;
  recordTaskCompletions(result.completed);
  saveState();
  render();
  toast(`Задание выполнено! · ${rewardMessage(result.earned)}`);
  nativeBridge.send("taskCompleted", {
    completed: result.completed,
    earned: result.earned,
    honey: state.honey
  });
}

function buyDiscount(button) {
  const result = redeemDiscountState(state, button.dataset.buy, todayKey());

  if (!result.ok) {
    if (result.reason === "not_enough") {
      const missing = result.discount.cost - state.honey;
      toast(`Не хватает ${missing} ${honeyWord(missing)} мёда`);
    } else if (result.reason === "already") {
      toast("Эта скидка уже получена сегодня");
    } else {
      toast("Скидка не найдена");
    }
    return;
  }

  state = result.state;
  saveState();
  render();
  toast(`Скидка «${result.discount.title}» получена`);
  nativeBridge.send("discountRedeemed", {
    discount: result.discount.id,
    title: result.discount.title,
    cost: result.discount.cost,
    honey: state.honey
  });
}

function rename() {
  const dialog = $("rename-dialog");
  const input = $("rename-input");
  input.value = state.name;
  dialog.hidden = false;
  input.focus();
  input.select();
}

function closeRename() {
  $("rename-dialog").hidden = true;
}

function saveRename() {
  const clean = $("rename-input").value.trim().slice(0, 18);
  if (!clean) {
    toast("Имя не может быть пустым");
    return;
  }

  state.name = clean;
  saveState();
  render();
  closeRename();
  toast(`Теперь малыша зовут ${clean}`);
  nativeBridge.send("petRenamed", { name: clean });
}

function customize(category, id) {
  const result = buyCustomizationState(state, category, id);
  if (!result.ok) {
    if (result.reason === "honey") {
      toast(`Нужно ещё ${result.option.cost - state.honey} бочонков мёда`);
    } else if (result.reason === "streak") {
      toast(`Нужна серия входов ${result.option.minStreak} дн.`);
    }
    return;
  }

  state = result.state;
  saveState();
  render();
  toast(result.purchased
    ? `${result.option.title} куплено и надето`
    : `${result.option.title} надето`);
  nativeBridge.send("bearCustomized", {
    category,
    item: id,
    purchased: result.purchased,
    honey: state.honey
  });
}

function customizeOutfit(id) {
  const result = buyOutfitState(state, id);
  if (!result.ok) {
    if (result.reason === "honey") {
      toast(`Нужно ещё ${result.outfit.cost - state.honey} бочонков мёда`);
    }
    return;
  }

  state = result.state;
  saveState();
  render();
  toast(result.purchased
    ? `${result.outfit.title} куплен и надет`
    : `${result.outfit.title} надет`);
  nativeBridge.send("bearOutfitEquipped", {
    outfit: id,
    purchased: result.purchased,
    honey: state.honey
  });
}

function goBack() {
  if (window.SiberianBearApp || window.parent !== window) {
    nativeBridge.requestClose();
    return;
  }
  toast("Это демо-страница. Вернись в приложение.");
}

function toggleDiscounts() {
  const section = $("discounts-section");
  const toggle = $("discounts-toggle");
  const collapsed = section.classList.toggle("is-collapsed");
  toggle.setAttribute("aria-expanded", String(!collapsed));
}

function openTasks() {
  const page = $("tasks-page");
  taskAlerts = { date: todayKey(), ids: [] };
  saveTaskAlerts();
  page.hidden = false;
  page.querySelector(".tasks-page-body").scrollTop = 0;
  renderTasks();
  $("tasks-close").focus({ preventScroll: true });
}

function closeTasks() {
  $("tasks-page").hidden = true;
  renderTasks();
  $("tasks-open").focus({ preventScroll: true });
}

saveState();
render();

$("back-button").addEventListener("click", goBack);
$("rename-button").addEventListener("click", rename);
$("rename-cancel").addEventListener("click", closeRename);
$("rename-save").addEventListener("click", saveRename);
$("rename-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter") saveRename();
  if (event.key === "Escape") closeRename();
});
$("rename-dialog").addEventListener("click", (event) => {
  const outfit = event.target.closest("[data-outfit-id]");
  if (outfit) {
    customizeOutfit(outfit.dataset.outfitId);
    return;
  }
  const option = event.target.closest("[data-custom-category]");
  if (option) customize(option.dataset.customCategory, option.dataset.customId);
});
$("pet-button").addEventListener("click", pet);
$("feed-button").addEventListener("click", focusFood);
$("tasks-open").addEventListener("click", openTasks);
$("tasks-close").addEventListener("click", closeTasks);
$("discounts-toggle").addEventListener("click", toggleDiscounts);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("tasks-page").hidden) closeTasks();
});

$("discounts-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-buy]");
  if (button) buyDiscount(button);
});

$("food-grid").addEventListener("click", (event) => {
  const buyButton = event.target.closest("[data-buy-food]");
  const feedButton = event.target.closest("[data-feed-food]");
  if (buyButton) buyFood(buyButton.dataset.buyFood);
  if (feedButton) feedFood(feedButton.dataset.feedFood);
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    if (!$("discounts-section").classList.contains("is-collapsed") &&
        entries.some((entry) => entry.isIntersecting)) {
      markDiscountsVisited();
      observer.disconnect();
    }
  }, { threshold: 0.25 });
  observer.observe($("discounts-section"));
} else {
  if (!$("discounts-section").classList.contains("is-collapsed")) {
    markDiscountsVisited();
  }
}

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY || !event.newValue) return;
  try {
    state = applyDailyState(normalizeState(JSON.parse(event.newValue)));
    render();
  } catch {
    // Игнорируем повреждённое состояние из другой вкладки.
  }
});

nativeBridge.send("pageOpened", {
  page: "tamagotchi",
  honey: state.honey,
  streak: state.streak,
  tasks: completedTaskCount(state)
});
