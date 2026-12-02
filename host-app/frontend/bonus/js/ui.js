import { CONFIG } from "./config.js";
import { localDateKey } from "./date.js";
import { nextStreakReward } from "./game.js";
import { getMetrics } from "./analytics.js";

export function pluralDays(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "день";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "дня";
  return "дней";
}

// Витрина строится из CONFIG.rewards, чтобы цены и карточки не расходились.
export function renderRewards() {
  const grid = document.querySelector("#rewards-grid");
  grid.replaceChildren(...CONFIG.rewards.map(reward => {
    const card = document.createElement("article");
    card.className = "reward-card";

    const icon = document.createElement("div");
    icon.className = "reward-icon";
    icon.textContent = reward.icon;

    const info = document.createElement("div");
    info.className = "reward-info";
    const title = document.createElement("h3");
    title.textContent = reward.title;
    const description = document.createElement("p");
    description.textContent = reward.description;
    info.append(title, description);

    const action = document.createElement("div");
    action.className = "reward-action";
    const cost = document.createElement("strong");
    cost.append(document.createTextNode(`${reward.cost} `));
    const costUnit = document.createElement("small");
    costUnit.textContent = "баллов";
    cost.append(costUnit);
    const button = document.createElement("button");
    button.className = "button button-secondary redeem-button";
    button.dataset.id = reward.id;
    button.textContent = "Обменять";
    action.append(cost, button);

    card.append(icon, info, action);
    return card;
  }));
}

// Акции и предложения провайдера — отдельный блок под боль кейса.
// Один и тот же список выводится на главной и на экране «Новости».
export function renderPromos() {
  document.querySelectorAll("[data-promos]").forEach(grid => {
    grid.replaceChildren(...CONFIG.promos.map(promo => {
      const card = document.createElement("article");
      card.className = "promo-card";

      const badge = document.createElement("span");
      badge.className = "promo-badge";
      badge.textContent = promo.badge;

      const title = document.createElement("h3");
      title.textContent = promo.title;

      const description = document.createElement("p");
      description.textContent = promo.description;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "button button-secondary promo-button";
      button.dataset.id = promo.id;
      button.textContent = promo.cta;

      card.append(badge, title, description, button);
      return card;
    }));
  });
}

export function renderStreak(state) {
  const tag = document.querySelector("#streak-tag");
  tag.textContent = `${state.streak} ${pluralDays(state.streak)}`;

  const maxDay = Math.max(...CONFIG.streakRewards.map(reward => reward.day));
  const progress = Math.min(state.streak / maxDay, 1) * 100;
  const track = document.querySelector("#streak-track");
  track.replaceChildren();
  const fill = document.createElement("div");
  fill.className = "streak-fill";
  fill.style.width = `${progress}%`;
  track.append(fill);
  for (const reward of CONFIG.streakRewards) {
    const mark = document.createElement("span");
    mark.className = "streak-mark";
    mark.style.left = `${(reward.day / maxDay) * 100}%`;
    mark.textContent = reward.day;
    if (state.streak >= reward.day) mark.classList.add("reached");
    track.append(mark);
  }

  const claimed = state.streakClaimed ?? 0;
  const next = nextStreakReward(state);
  const hint = document.querySelector("#streak-hint");
  if (!next) {
    hint.textContent = "Все награды за серию получены — так держать!";
  } else if (state.streak >= next.day) {
    hint.textContent = `Доступна награда за ${next.day} ${pluralDays(next.day)} — забери её!`;
  } else {
    const left = next.day - state.streak;
    hint.textContent = `До награды за ${next.day} ${pluralDays(next.day)} осталось ${left} ${pluralDays(left)}.`;
  }

  const rewards = document.querySelector("#streak-rewards");
  rewards.replaceChildren(...CONFIG.streakRewards.map(reward => {
    const isClaimed = claimed >= reward.day;
    const isReady = !isClaimed && state.streak >= reward.day;
    const card = document.createElement("div");
    card.className = `streak-reward${isClaimed ? " claimed" : ""}${isReady ? " ready" : ""}`;

    const title = document.createElement("strong");
    title.textContent = `${reward.day} ${pluralDays(reward.day)}`;
    const points = document.createElement("span");
    points.textContent = `+${reward.points} баллов`;

    const button = document.createElement("button");
    button.type = "button";
    if (isReady) {
      button.className = "button button-primary streak-claim";
      button.dataset.day = String(reward.day);
      button.textContent = "Забрать";
    } else {
      button.className = "button button-secondary";
      button.disabled = true;
      button.textContent = isClaimed ? "Получено" : "Закрыто";
    }

    card.append(title, points, button);
    return card;
  }));
}

export function renderRoulette(state) {
  const used = state.lastSpinDate === localDateKey();
  const button = document.querySelector("#roulette-button");
  const tag = document.querySelector("#roulette-tag");
  const result = document.querySelector("#roulette-result");
  const note = document.querySelector("#roulette-note");
  button.disabled = used;
  if (used) {
    button.textContent = "Попытка использована";
    tag.textContent = "Использована";
    result.textContent = `Сегодня выпало +${state.lastSpinReward ?? 0} баллов`;
    note.textContent = "Возвращайся завтра за новой попыткой";
  } else {
    button.textContent = "Крутить";
    tag.textContent = "1 попытка";
    result.textContent = "Испытай удачу";
    note.textContent = "1 попытка в день";
  }
}

export function renderState(state) {
  const points = state.points.toLocaleString("ru-RU");
  const pointsValue = document.querySelector("#points-value");
  if (pointsValue) pointsValue.textContent = points;
  const pointsMore = document.querySelector("#points-more");
  if (pointsMore) pointsMore.textContent = points;
  const streakValue = document.querySelector("#streak-value");
  if (streakValue) streakValue.textContent = `${state.streak} ${pluralDays(state.streak)}`;
  const today = localDateKey();
  const claimed = state.lastClaimDate === today;
  const claimButton = document.querySelector("#claim-button");
  claimButton.disabled = claimed;
  claimButton.textContent = claimed ? "Получено ✓" : `Забрать +${CONFIG.dailyReward}`;
  document.querySelector("#claim-note").textContent = claimed ? "Возвращайся завтра за новой наградой" : "Ежедневная награда доступна сегодня";
  document.querySelectorAll(".redeem-button").forEach(button => {
    const reward = CONFIG.rewards.find(item => item.id === button.dataset.id);
    button.disabled = !reward || state.points < reward.cost;
  });
  renderStreak(state);
  renderRoulette(state);
  renderCalendar(state);
}

export function renderCalendar(state) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const calendar = document.querySelector("#calendar");
  document.querySelector("#month-label").textContent = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(now);
  calendar.replaceChildren();
  for (let i = 0; i < offset; i++) {
    const empty = document.createElement("span");
    empty.className = "calendar-day empty";
    calendar.append(empty);
  }
  for (let day = 1; day <= days; day++) {
    const key = localDateKey(new Date(year, month, day));
    const cell = document.createElement("span");
    cell.className = "calendar-day";
    cell.textContent = day;
    if (state.history.includes(key)) cell.classList.add("checked");
    if (day === now.getDate()) cell.classList.add("today");
    calendar.append(cell);
  }
}

// Демо-метрики для защиты проекта: считаются по локальному журналу событий.
export function renderMetrics(state) {
  const metrics = getMetrics(state);
  const items = [
    { label: "Открытий страницы", value: metrics.opens.toLocaleString("ru-RU") },
    { label: "Дней с наградой", value: `${metrics.claimDays} из ${metrics.activeDays}` },
    { label: "Claim rate", value: `${metrics.claimRate}%` },
    { label: "Текущая серия", value: `${metrics.currentStreak} ${pluralDays(metrics.currentStreak)}` },
    { label: "Макс. серия", value: `${metrics.maxStreak} ${pluralDays(metrics.maxStreak)}` },
    { label: "Игр сыграно", value: metrics.gamePlays.toLocaleString("ru-RU") },
    { label: "Вращений рулетки", value: metrics.rouletteSpins.toLocaleString("ru-RU") },
    { label: "Обменов бонусов", value: metrics.redemptions.toLocaleString("ru-RU") },
    { label: "Открытий акций", value: metrics.promoOpens.toLocaleString("ru-RU") },
    { label: "Наград за серию", value: metrics.streakRewards.toLocaleString("ru-RU") }
  ];
  const grid = document.querySelector("#metrics-grid");
  grid.replaceChildren(...items.map(item => {
    const card = document.createElement("div");
    card.className = "metric-card";
    const value = document.createElement("strong");
    value.textContent = item.value;
    const label = document.createElement("span");
    label.textContent = item.label;
    card.append(value, label);
    return card;
  }));
}
