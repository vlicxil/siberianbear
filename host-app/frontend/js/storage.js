window.SM_API = (function () {
  const KEY = 'sib_bear_loyalty_v1';
  const CFG = window.SM_CONFIG;
  let useBackend = false;

  function dateStr(offset) {
    const d = new Date();
    if (offset) d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function makeCode(prefix) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return prefix + '-' + Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }

  function defaultState() {
    return { points: 60, freeSpins: 1, streak: 0, cycleDay: 0, lastCheckinDate: null, virtualDayOffset: 0, completedTasks: [], inventory: [] };
  }

  function load() {
    try { return Object.assign(defaultState(), JSON.parse(localStorage.getItem(KEY) || 'null') || save(defaultState())); }
    catch { return defaultState(); }
  }

  function save(st) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
    return st;
  }

  function withMeta(st) {
    const done = st.lastCheckinDate === dateStr(st.virtualDayOffset);
    const next = st.cycleDay >= 7 ? 0 : st.cycleDay;
    return Object.assign({}, st, { checkedInToday: done, nextDayNumber: done ? Math.min(st.cycleDay, 7) : next + 1 });
  }

  function addPromo(st, title, prefix, source) {
    const code = makeCode(prefix);
    st.inventory.unshift({ title, code, source, date: dateStr(st.virtualDayOffset) });
    return code;
  }

  function pickSector() {
    let r = Math.random() * CFG.WHEEL_SECTORS.reduce((a, s) => a + s.weight, 0);
    for (let i = 0; i < CFG.WHEEL_SECTORS.length; i++) {
      r -= CFG.WHEEL_SECTORS[i].weight;
      if (r <= 0) return { index: i, sector: CFG.WHEEL_SECTORS[i] };
    }
    return { index: 0, sector: CFG.WHEEL_SECTORS[0] };
  }

  async function req(url, body) {
    const opts = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { method: url === '/api/state' ? 'GET' : 'POST' };
    const res = await fetch(url, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Ошибка');
    return data;
  }

  return {
    isBackend: () => useBackend,

    async init() {
      if (location.protocol.startsWith('http')) {
        try {
          const r = await fetch('/api/health');
          if (r.ok && (await r.json()).backend === 'fastapi') useBackend = true;
        } catch {}
      }
      return useBackend ? req('/api/state') : withMeta(load());
    },

    async checkin() {
      if (useBackend) return req('/api/checkin');
      const st = load();
      const today = dateStr(st.virtualDayOffset);
      if (st.lastCheckinDate === today) throw new Error('Награда за сегодня уже получена');
      if (st.cycleDay >= 7) st.cycleDay = 0;
      const reward = CFG.DAILY_REWARDS[st.cycleDay++];
      st.streak++;
      st.points += reward.points;
      st.freeSpins += reward.bonusSpin || 0;
      st.lastCheckinDate = today;
      return { state: withMeta(save(st)), reward };
    },

    async spin() {
      if (useBackend) return req('/api/spin');
      const st = load();
      if (st.freeSpins > 0) st.freeSpins--;
      else if (st.points >= CFG.SPIN_COST) st.points -= CFG.SPIN_COST;
      else throw new Error('Недостаточно баллов');
      const { index, sector } = pickSector();
      let promoCode = null;
      if (sector.type === 'points') st.points += sector.amount;
      else if (sector.type === 'spin') st.freeSpins += sector.amount;
      else promoCode = addPromo(st, sector.title, sector.prefix, 'Рулетка');
      return { state: withMeta(save(st)), sectorIndex: index, sector, promoCode };
    },

    async buy(itemId) {
      if (useBackend) return req('/api/shop/buy', { item_id: itemId });
      const st = load();
      const item = CFG.SHOP_ITEMS.find((i) => i.id === itemId);
      if (!item || st.points < item.cost) throw new Error('Недостаточно баллов');
      st.points -= item.cost;
      const promoCode = item.type === 'spin' ? (st.freeSpins++, null) : addPromo(st, item.title, item.prefix, 'Обмен баллов');
      return { state: withMeta(save(st)), item, promoCode };
    },

    async completeTask(taskId) {
      if (useBackend) return req('/api/task/complete', { task_id: taskId });
      const st = load();
      const task = CFG.TASKS.find((t) => t.id === taskId);
      if (!task || st.completedTasks.includes(taskId)) throw new Error('Уже выполнено');
      st.completedTasks.push(taskId);
      st.points += task.reward;
      return { state: withMeta(save(st)), task };
    },

    async demo(action) {
      if (useBackend) return req('/api/demo/' + action);
      let st = load();
      if (action === 'next_day') st.virtualDayOffset++;
      else if (action === 'day7') { st.cycleDay = 6; st.streak = Math.max(st.streak, 6); st.virtualDayOffset++; st.lastCheckinDate = null; }
      else if (action === 'add_points') st.points += 250;
      else if (action === 'add_spin') st.freeSpins++;
      else if (action === 'reset') st = defaultState();
      return { state: withMeta(save(st)) };
    }
  };
})();
