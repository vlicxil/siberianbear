export const CONFIG = {
  dailyReward: 50,
  gameRewardMin: 10,
  gameRewardMax: 40,
  // Награды за непрерывную серию входов. Серия сбрасывается при пропуске дня.
  streakRewards: [
    { day: 7, points: 100 },
    { day: 14, points: 250 },
    { day: 30, points: 600 }
  ],
  // Рулетка бонусов: 1 попытка в день, приз определяется случайно.
  roulette: [
    { label: "+5", points: 5 },
    { label: "+10", points: 10 },
    { label: "+15", points: 15 },
    { label: "+20", points: 20 },
    { label: "+25", points: 25 },
    { label: "+30", points: 30 },
    { label: "+40", points: 40 },
    { label: "+50", points: 50 }
  ],
  rewards: [
    {
      id: "internet",
      title: "Дополнительный интернет",
      description: "Бонусный пакет трафика",
      icon: "📶",
      cost: 100
    },
    {
      id: "cinema",
      title: "Кино-вечер",
      description: "Промокод на онлайн-кинотеатр",
      icon: "🎬",
      cost: 180
    },
    {
      id: "surprise",
      title: "Сюрприз медведя",
      description: "Особенный бонус от провайдера",
      icon: "⭐",
      cost: 250
    }
  ],
  // Акции и предложения провайдера — прямой ответ на боль кейса
  // «низкий охват акционных предложений».
  promos: [
    {
      id: "gigabit",
      badge: "Для абонентов GPON",
      title: "1 Гбит/с на месяц",
      description: "Переходите на тариф «Максимум» и получите месяц максимальной скорости в подарок.",
      cta: "Подробнее"
    },
    {
      id: "cinema-promo",
      badge: "Онлайн-кинотеатр",
      title: "Кино в подарок",
      description: "Промокод на 30 дней подписки для новых пользователей сервиса.",
      cta: "Получить"
    },
    {
      id: "camera",
      badge: "Умный дом",
      title: "Видеонаблюдение −20%",
      description: "Скидка на комплект умной камеры с облачным хранением записей.",
      cta: "Смотреть"
    }
  ]
};
