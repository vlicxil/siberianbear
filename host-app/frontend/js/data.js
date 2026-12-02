window.SM_CONFIG = {
  SPIN_COST: 100,

  DAILY_REWARDS: [
    { day: 1, points: 20, bonusSpin: 0 },
    { day: 2, points: 30, bonusSpin: 0 },
    { day: 3, points: 45, bonusSpin: 0 },
    { day: 4, points: 60, bonusSpin: 0 },
    { day: 5, points: 80, bonusSpin: 0 },
    { day: 6, points: 100, bonusSpin: 0 },
    { day: 7, points: 150, bonusSpin: 1, isGrand: true }
  ],

  WHEEL_SECTORS: [
    { id: 'month_free', l1: 'Месяц', l2: 'связи 0 ₽', title: 'Месяц интернета бесплатно', desc: 'Оплата тарифа на 30 дней.', type: 'promo', prefix: 'SM-MONTH0', weight: 4, bg: '#F57C00', text: '#FFFFFF', dot: '#F57C00' },
    { id: 'points_50', l1: '+50', l2: 'баллов', title: '+50 баллов', desc: 'Баллы зачислены на баланс.', type: 'points', amount: 50, weight: 22, bg: '#FFFFFF', text: '#14171A', dot: '#1273E8' },
    { id: 'week_free', l1: 'Неделя', l2: 'связи 0 ₽', title: 'Неделя интернета бесплатно', desc: '7 дней интернета без списаний.', type: 'promo', prefix: 'SM-WEEK0', weight: 10, bg: '#1273E8', text: '#FFFFFF', dot: '#1273E8' },
    { id: 'turbo_100', l1: '+100 Мбит/с', l2: 'на 7 дней', title: '+100 Мбит/с на 7 дней', desc: 'Повышение скорости интернета на неделю.', type: 'promo', prefix: 'SM-TURBO', weight: 16, bg: '#E8F1FD', text: '#0E5EC2', dot: '#1273E8' },
    { id: 'tv_30', l1: 'ТВ пакеты', l2: 'на 30 дней', title: 'Цифровое ТВ на 30 дней', desc: '185 каналов на Smart TV и телефоне.', type: 'promo', prefix: 'SM-TV30', weight: 14, bg: '#6D9E39', text: '#FFFFFF', dot: '#6D9E39' },
    { id: 'discount_15', l1: 'Скидка 15%', l2: 'на тариф', title: 'Скидка 15% на тариф', desc: 'Действует на следующий платёж.', type: 'promo', prefix: 'SM-SALE15', weight: 13, bg: '#FFF2E0', text: '#B35300', dot: '#F57C00' },
    { id: 'dozor_14', l1: 'Дозор', l2: '14 дней', title: 'Архив Дозор на 14 дней', desc: 'Облачное хранение видео с камер.', type: 'promo', prefix: 'SM-DOZOR', weight: 11, bg: '#27B1E3', text: '#FFFFFF', dot: '#27B1E3' },
    { id: 'free_spin', l1: '+1 билет', l2: 'рулетки', title: 'Бесплатный прокрут', desc: 'Можно крутить колесо ещё раз.', type: 'spin', amount: 1, weight: 10, bg: '#F3F6FA', text: '#14171A', dot: '#757E8A' }
  ],

  SHOP_ITEMS: [
    { id: 'buy_spin', title: 'Прокрут рулетки', desc: '1 билет в колесо призов', cost: 100, type: 'spin', accent: true },
    { id: 'shop_turbo', title: '+200 Мбит/с на 3 дня', desc: 'Промокод на ускорение', cost: 120, type: 'promo', prefix: 'SM-BOOST' },
    { id: 'shop_sale10', title: 'Скидка 10% на тариф', desc: 'На следующий месяц', cost: 200, type: 'promo', prefix: 'SM-SALE10' },
    { id: 'shop_tv', title: 'ТВ на 30 дней', desc: '185 цифровых каналов', cost: 250, type: 'promo', prefix: 'SM-TV185' },
    { id: 'shop_dozor', title: 'Архив Дозор 30 дней', desc: 'Облако для видеокамер', cost: 280, type: 'promo', prefix: 'SM-CAM30' },
    { id: 'shop_week', title: 'Неделя интернета 0 ₽', desc: '7 дней связи бесплатно', cost: 450, type: 'promo', prefix: 'SM-WEEK0' },
    { id: 'shop_month', title: 'Месяц интернета 0 ₽', desc: '30 дней связи бесплатно', cost: 1200, type: 'promo', prefix: 'SM-MONTH0' }
  ],

  TASKS: [
    { id: 'push_instead_sms', title: 'Включить Push вместо SMS', desc: 'Уведомления о балансе в приложении', reward: 40 },
    { id: 'autopay', title: 'Настроить автоплатёж', desc: 'Оплата без комиссии 1-го числа', reward: 60 },
    { id: 'check_tv_bundle', title: 'Посмотреть тариф Интернет + ТВ', desc: '500 Мбит/с и 185 каналов', reward: 25 }
  ]
};
