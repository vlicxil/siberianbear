from datetime import date, timedelta
from pathlib import Path
import json
import random

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

DIR = Path(__file__).resolve().parent
STATE_FILE = DIR / "state.json"
FRONTEND_DIR = DIR.parent / "frontend"
SPIN_COST = 100

DAILY = [
    {"day": 1, "points": 20, "bonusSpin": 0},
    {"day": 2, "points": 30, "bonusSpin": 0},
    {"day": 3, "points": 45, "bonusSpin": 0},
    {"day": 4, "points": 60, "bonusSpin": 0},
    {"day": 5, "points": 80, "bonusSpin": 0},
    {"day": 6, "points": 100, "bonusSpin": 0},
    {"day": 7, "points": 150, "bonusSpin": 1, "isGrand": True},
]

SECTORS = [
    {"id": "month_free", "title": "Месяц интернета бесплатно", "desc": "Оплата тарифа на 30 дней.", "type": "promo", "prefix": "SM-MONTH0", "weight": 4},
    {"id": "points_50", "title": "+50 баллов", "desc": "Баллы зачислены на баланс.", "type": "points", "amount": 50, "weight": 22},
    {"id": "week_free", "title": "Неделя интернета бесплатно", "desc": "7 дней интернета без списаний.", "type": "promo", "prefix": "SM-WEEK0", "weight": 10},
    {"id": "turbo_100", "title": "+100 Мбит/с на 7 дней", "desc": "Повышение скорости интернета на неделю.", "type": "promo", "prefix": "SM-TURBO", "weight": 16},
    {"id": "tv_30", "title": "Цифровое ТВ на 30 дней", "desc": "185 каналов на Smart TV и телефоне.", "type": "promo", "prefix": "SM-TV30", "weight": 14},
    {"id": "discount_15", "title": "Скидка 15% на тариф", "desc": "Действует на следующий платёж.", "type": "promo", "prefix": "SM-SALE15", "weight": 13},
    {"id": "dozor_14", "title": "Архив Дозор на 14 дней", "desc": "Облачное хранение видео с камер.", "type": "promo", "prefix": "SM-DOZOR", "weight": 11},
    {"id": "free_spin", "title": "Бесплатный прокрут", "desc": "Можно крутить колесо ещё раз.", "type": "spin", "amount": 1, "weight": 10},
]

SHOP = {
    "buy_spin": {"title": "Прокрут рулетки", "cost": 100, "type": "spin"},
    "shop_turbo": {"title": "+200 Мбит/с на 3 дня", "cost": 120, "type": "promo", "prefix": "SM-BOOST"},
    "shop_sale10": {"title": "Скидка 10% на тариф", "cost": 200, "type": "promo", "prefix": "SM-SALE10"},
    "shop_tv": {"title": "ТВ на 30 дней", "cost": 250, "type": "promo", "prefix": "SM-TV185"},
    "shop_dozor": {"title": "Архив Дозор 30 дней", "cost": 280, "type": "promo", "prefix": "SM-CAM30"},
    "shop_week": {"title": "Неделя интернета 0 ₽", "cost": 450, "type": "promo", "prefix": "SM-WEEK0"},
    "shop_month": {"title": "Месяц интернета 0 ₽", "cost": 1200, "type": "promo", "prefix": "SM-MONTH0"},
}

TASKS = {"push_instead_sms": {"reward": 40}, "autopay": {"reward": 60}, "check_tv_bundle": {"reward": 25}}

app = FastAPI(title="Сибирский Медведь API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class BuyBody(BaseModel):
    item_id: str


class TaskBody(BaseModel):
    task_id: str


def default_state():
    return {"points": 60, "freeSpins": 1, "streak": 0, "cycleDay": 0, "lastCheckinDate": None, "virtualDayOffset": 0, "completedTasks": [], "inventory": []}


def save(st):
    STATE_FILE.write_text(json.dumps(st, ensure_ascii=False, indent=2), "utf-8")
    return st


def load():
    return {**default_state(), **json.loads(STATE_FILE.read_text("utf-8"))} if STATE_FILE.exists() else save(default_state())


def day_str(offset):
    return (date.today() + timedelta(days=offset)).isoformat()


def add_promo(st, title, prefix, source):
    code = f"{prefix}-{''.join(random.choices('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', k=4))}"
    st["inventory"].insert(0, {"title": title, "code": code, "source": source, "date": day_str(st["virtualDayOffset"])})
    return code


def with_meta(st):
    done = st["lastCheckinDate"] == day_str(st["virtualDayOffset"])
    nxt = 0 if st["cycleDay"] >= 7 else st["cycleDay"]
    return {**st, "checkedInToday": done, "nextDayNumber": min(st["cycleDay"], 7) if done else nxt + 1}


@app.get("/api/health")
def health():
    return {"ok": True, "backend": "fastapi"}


@app.get("/api/state")
def get_state():
    return with_meta(load())


@app.post("/api/checkin")
def checkin():
    st = load()
    today = day_str(st["virtualDayOffset"])
    if st["lastCheckinDate"] == today:
        raise HTTPException(400, "Награда за сегодня уже получена")
    if st["cycleDay"] >= 7:
        st["cycleDay"] = 0
    reward = DAILY[st["cycleDay"]]
    st["cycleDay"] += 1
    st["streak"] += 1
    st["points"] += reward["points"]
    st["freeSpins"] += reward["bonusSpin"]
    st["lastCheckinDate"] = today
    return {"state": with_meta(save(st)), "reward": reward}


@app.post("/api/spin")
def spin():
    st = load()
    if st["freeSpins"] > 0:
        st["freeSpins"] -= 1
    elif st["points"] >= SPIN_COST:
        st["points"] -= SPIN_COST
    else:
        raise HTTPException(400, "Недостаточно баллов")

    idx = random.choices(range(len(SECTORS)), weights=[s["weight"] for s in SECTORS], k=1)[0]
    s = SECTORS[idx]
    code = None
    if s["type"] == "points":
        st["points"] += s["amount"]
    elif s["type"] == "spin":
        st["freeSpins"] += s["amount"]
    else:
        code = add_promo(st, s["title"], s["prefix"], "Рулетка")
    return {"state": with_meta(save(st)), "sectorIndex": idx, "sector": s, "promoCode": code}


@app.post("/api/shop/buy")
def buy(body: BuyBody):
    st, item = load(), SHOP.get(body.item_id)
    if not item or st["points"] < item["cost"]:
        raise HTTPException(400, "Недостаточно баллов")
    st["points"] -= item["cost"]
    code = None
    if item["type"] == "spin":
        st["freeSpins"] += 1
    else:
        code = add_promo(st, item["title"], item["prefix"], "Обмен баллов")
    return {"state": with_meta(save(st)), "item": item, "promoCode": code}


@app.post("/api/task/complete")
def complete_task(body: TaskBody):
    st, task = load(), TASKS.get(body.task_id)
    if not task or body.task_id in st["completedTasks"]:
        raise HTTPException(400, "Уже выполнено")
    st["completedTasks"].append(body.task_id)
    st["points"] += task["reward"]
    return {"state": with_meta(save(st)), "task": task}


@app.post("/api/demo/{action}")
def demo(action: str):
    st = load()
    if action == "next_day":
        st["virtualDayOffset"] += 1
    elif action == "day7":
        st["cycleDay"], st["streak"], st["lastCheckinDate"] = 6, max(st["streak"], 6), None
        st["virtualDayOffset"] += 1
    elif action == "add_points":
        st["points"] += 250
    elif action == "add_spin":
        st["freeSpins"] += 1
    elif action == "reset":
        st = default_state()
    else:
        raise HTTPException(400, "Неизвестное действие")
    return {"state": with_meta(save(st))}


if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
