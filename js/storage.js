const STORAGE_KEY = "siberian-bear-demo-v1";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch (error) {
    console.warn("Не удалось прочитать сохранение:", error);
  }
  return defaultState();
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Не удалось сохранить состояние:", error);
  }
}

function defaultState() {
  return {
    points: 120,
    streak: 3,
    maxStreak: 3,
    streakClaimed: 0,
    lastClaimDate: null,
    lastGameDate: null,
    lastSpinDate: null,
    lastSpinIndex: null,
    lastSpinReward: 0,
    history: [],
    redeemed: []
  };
}
