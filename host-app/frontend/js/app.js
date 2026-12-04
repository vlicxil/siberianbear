(function () {
  const $ = (id) => document.getElementById(id);
  const PET_KEY = 'siberian-bear-tamagotchi-v1';
  const TASK_ALERTS_KEY = `${PET_KEY}-task-alerts`;
  const PET_TASKS = ['login', 'pet', 'feed_berries', 'feed_fish', 'feed_treat', 'discounts', 'care'];
  const PET_DEFAULT = {
    name: 'Тайга',
    satiety: 40,
    energy: 35,
    mood: 45,
    honey: 0,
    tasks: { login: null, pet: null, feed_berries: null, feed_fish: null, feed_treat: null, discounts: null, care: null },
    discounts: { cinema: null, internet: null, camera: null },
    lastVisitDate: null,
    lastPetDate: null,
    lastFeedDate: null
  };
  let toastTimer = null;
  let currentHostTab = 'home';
  let bonusWidgetVisible = true;

  if (new URLSearchParams(window.location.search).get('reset') === '1') {
    localStorage.removeItem(PET_KEY);
    localStorage.removeItem(TASK_ALERTS_KEY);
    window.history.replaceState({}, '', window.location.pathname);
  }

  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  }

  function toggleGroup(attr, val) {
    document.querySelectorAll(`[${attr}]`).forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute(attr) === val);
    });
  }

  function setHostTab(name) {
    currentHostTab = name;
    toggleGroup('data-host-tab', name);
    toggleGroup('data-host-nav', name);
    updateFloatingTab();
    $('hostScroll').scrollTop = 0;
  }

  function updateFloatingTab() {
    $('floatingBonusTab').hidden = currentHostTab !== 'home' || bonusWidgetVisible;
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function readPetState() {
    try {
      const raw = localStorage.getItem(PET_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const tasks = { ...PET_DEFAULT.tasks, ...(parsed.tasks || {}) };
      if (!parsed.tasks && parsed.taskClaimed) tasks.pet = parsed.taskDate || null;
      if (tasks.feed_berries === null && parsed.taskClaimed) tasks.feed_berries = parsed.taskDate || null;
      if (tasks.login !== todayKey()) {
        tasks.login = todayKey();
        parsed.honey = Number(parsed.honey ?? parsed.mice) || 0;
        parsed.honey += 10;
        localStorage.setItem(PET_KEY, JSON.stringify({ ...parsed, tasks }));
      }
      return {
        ...PET_DEFAULT,
        ...parsed,
        honey: Math.max(0, Math.round(Number(parsed.honey ?? parsed.mice) || 0)),
        tasks,
        discounts: { ...PET_DEFAULT.discounts, ...(parsed.discounts || {}) }
      };
    } catch {
      return { ...PET_DEFAULT, tasks: { ...PET_DEFAULT.tasks }, discounts: { ...PET_DEFAULT.discounts } };
    }
  }

  function honeyWord(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return 'бочонок';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'бочонка';
    return 'бочонков';
  }

  function refreshBonusWidget() {
    const st = readPetState();
    const name = typeof st.name === 'string' && st.name.trim() ? st.name.trim() : PET_DEFAULT.name;
    const mood = Number.isFinite(st.mood) ? Math.round(st.mood) : PET_DEFAULT.mood;
    const honey = Number.isFinite(st.honey) ? st.honey : 0;
    const today = todayKey();
    const done = PET_TASKS.filter((id) => st.tasks[id] === today).length;
    const allDone = done === PET_TASKS.length;

    $('bonusWidgetPoints').textContent = honey;
    $('bonusWidgetStreak').textContent = `${mood}%`;
    $('bonusWidgetReward').textContent = `${done}/${PET_TASKS.length}`;
    $('bonusWidgetSub').textContent = allDone ? 'Все задания выполнены' : `${name} ждёт тебя`;

    $('floatingBonusMain').textContent = allDone ? String(honey) : 'Тайга';
    $('floatingBonusSub').textContent = allDone ? `${honeyWord(honey)} мёда` : 'Погладить';
    $('floatingBonusDot').hidden = allDone;

    $('serviceTileBadge').textContent = allDone ? '✓' : `${done}/${PET_TASKS.length}`;
    $('servicesNavDot').hidden = allDone;
  }

  function openMvp() {
    const frame = $('mvpFrame');
    if (!frame.getAttribute('src')) {
      $('mvpLoading').hidden = false;
      frame.addEventListener('load', () => { $('mvpLoading').hidden = true; }, { once: true });
      frame.src = 'bonus/index.html';
    } else {
      $('mvpLoading').hidden = true;
    }
    $('hostApp').hidden = true;
    $('mvpApp').hidden = false;
  }

  function closeMvp() {
    $('mvpApp').hidden = true;
    $('hostApp').hidden = false;
    refreshBonusWidget();
  }

  function bind() {
    document.querySelectorAll('[data-host-nav]').forEach((b) => {
      b.onclick = () => setHostTab(b.dataset.hostNav);
    });

    document.querySelectorAll('[data-stub]').forEach((b) => {
      b.onclick = () => toast(b.dataset.stub);
    });

    document.querySelectorAll('[data-open-mvp]').forEach((b) => {
      b.onclick = openMvp;
    });

    $('mvpFrame').addEventListener('load', () => {
      $('mvpLoading').hidden = true;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('mvpApp').hidden) closeMvp();
    });
  }

  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin) return;
    const data = event.data;
    if (!data || data.source !== 'siberian-bear') return;

    if (data.event === 'closeGame') {
      closeMvp();
      return;
    }

    if ([
      'pageOpened',
      'taskCompleted',
      'discountRedeemed',
      'foodPurchased',
      'petPetted',
      'petFed',
      'petRenamed'
    ].includes(data.event)) {
      refreshBonusWidget();
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === PET_KEY) refreshBonusWidget();
  });

  document.addEventListener('DOMContentLoaded', () => {
    bind();
    refreshBonusWidget();
    setHostTab('home');

    const widget = $('bonusWidget');
    if (widget && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        bonusWidgetVisible = entry.isIntersecting;
        updateFloatingTab();
      }, { threshold: 0.45 });
      observer.observe(widget);
    }
  });
})();
