(function () {
  const $ = (id) => document.getElementById(id);
  const BONUS_KEY = 'siberian-bear-demo-v1';
  const BONUS_DEFAULT = { points: 120, streak: 3, lastClaimDate: null };
  let toastTimer = null;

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
    toggleGroup('data-host-tab', name);
    toggleGroup('data-host-nav', name);
    $('floatingBonusTab').hidden = name !== 'home';
    $('hostScroll').scrollTop = 0;
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function pluralDays(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} день`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} дня`;
    return `${n} дней`;
  }

  function readBonusState() {
    try {
      const raw = localStorage.getItem(BONUS_KEY);
      if (!raw) return { ...BONUS_DEFAULT };
      return { ...BONUS_DEFAULT, ...JSON.parse(raw) };
    } catch {
      return { ...BONUS_DEFAULT };
    }
  }

  function refreshBonusWidget() {
    const st = readBonusState();
    const points = Number.isFinite(st.points) ? st.points : BONUS_DEFAULT.points;
    const streak = Number.isFinite(st.streak) ? st.streak : BONUS_DEFAULT.streak;
    const claimed = st.lastClaimDate === todayKey();

    $('bonusWidgetPoints').textContent = points;
    $('bonusWidgetStreak').textContent = pluralDays(streak);
    $('bonusWidgetSub').textContent = claimed ? 'Возвращайтесь завтра за наградой' : 'Награда дня доступна';
    $('bonusWidgetReward').textContent = claimed ? 'Получено ✓' : '+50 Б';

    $('floatingBonusMain').textContent = claimed ? `${points} Б` : '+50 Б';
    $('floatingBonusSub').textContent = claimed ? 'Бонусы' : 'За вход';
    $('floatingBonusDot').hidden = claimed;

    $('serviceTileBadge').textContent = claimed ? `${points} Б` : '+50 Б';
    $('servicesNavDot').hidden = claimed;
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
      'dailyRewardClaimed',
      'streakRewardClaimed',
      'miniGameCompleted',
      'rouletteSpun',
      'rewardRedeemed'
    ].includes(data.event)) {
      refreshBonusWidget();
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === BONUS_KEY) refreshBonusWidget();
  });

  document.addEventListener('DOMContentLoaded', () => {
    bind();
    refreshBonusWidget();
    setHostTab('home');
  });
})();
