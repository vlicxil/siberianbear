import {
  TASKS,
  DISCOUNTS,
  STORAGE_KEY,
  normalizeState,
  applyDailyState,
  todayKey,
  moodInfo,
  accusative,
  honeyWord,
  daysWord,
  completedTaskCount,
  taskSummary,
  petState,
  feedState,
  visitDiscountsState,
  redeemDiscountState
} from "./tamagotchi.js";
import { nativeBridge } from "./bridge.js";

const $ = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[character]));

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return normalizeState(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeState(null);
  }
}

let state = applyDailyState(loadState());
let discountsVisited = false;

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
  if (task.id === "feed") return `Покорми ${accusative(state.name)}`;
  return task.title;
}

function renderTasks() {
  const done = completedTaskCount(state);
  $("tasks-badge").textContent = `${done} / ${TASKS.length}`;
  $("tasks-progress").textContent = `${done} / ${TASKS.length}`;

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

function render() {
  const info = moodInfo(state.mood);
  const done = completedTaskCount(state);

  $("pet-name").textContent = state.name;
  $("mood-emoji").textContent = info.emoji;
  $("mood-text").textContent = info.text;

  setStat("satiety", state.satiety);
  setStat("energy", state.energy);
  setStat("mood", state.mood);

  $("honey-value").textContent = state.honey;
  $("honey-word").textContent = honeyWord(state.honey);
  $("streak-value").textContent = state.streak;
  $("streak-word").textContent = daysWord(state.streak);
  $("honey-hint").textContent = done === TASKS.length
    ? "Все задания выполнены! Можно обменять мёд на скидку"
    : "Выполняй задания и обменивай мёд на скидки";

  renderTasks();
  renderDiscounts();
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

function pet() {
  const result = petState(state, todayKey());
  state = result.state;
  saveState();
  render();

  if (result.completed.length) {
    toast(`${rewardMessage(result.earned)} за задания`);
    nativeBridge.send("taskCompleted", {
      completed: result.completed,
      earned: result.earned,
      honey: state.honey
    });
  } else if (result.wasHappy) {
    toast("Тайга и так счастлива");
  } else {
    toast("Тайга довольно урчит");
  }

  nativeBridge.send("petPetted", {
    mood: state.mood,
    satiety: state.satiety,
    energy: state.energy,
    honey: state.honey
  });
}

function feed() {
  const result = feedState(state, todayKey());
  state = result.state;
  saveState();
  render();

  if (result.completed.length) {
    toast(`${rewardMessage(result.earned)} за задания`);
    nativeBridge.send("taskCompleted", {
      completed: result.completed,
      earned: result.earned,
      honey: state.honey
    });
  } else if (!result.fed) {
    toast("Тайга уже сыта");
  } else {
    toast("Тайга с аппетитом поела");
  }

  nativeBridge.send("petFed", {
    mood: state.mood,
    satiety: state.satiety,
    energy: state.energy,
    honey: state.honey
  });
}

function markDiscountsVisited() {
  if (discountsVisited) return;
  discountsVisited = true;

  const result = visitDiscountsState(state, todayKey());
  if (!result.completed.length) return;

  state = result.state;
  saveState();
  render();
  toast(`${rewardMessage(result.earned)} за задание «Скидки»`);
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

function goBack() {
  if (window.SiberianBearApp || window.parent !== window) {
    nativeBridge.requestClose();
    return;
  }
  toast("Это демо-страница. Вернись в приложение.");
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
$("pet-button").addEventListener("click", pet);
$("feed-button").addEventListener("click", feed);

$("discounts-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-buy]");
  if (button) buyDiscount(button);
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      markDiscountsVisited();
      observer.disconnect();
    }
  }, { threshold: 0.25 });
  observer.observe($("discounts-section"));
} else {
  markDiscountsVisited();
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
