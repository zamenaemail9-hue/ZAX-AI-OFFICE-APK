import type { Language } from './types';

export interface Assignment {
  slug: string;
  taskTitle: string;
}

export interface Plan {
  projectName: string;
  assignments: Assignment[];
}

type Lang = 'uz' | 'en' | 'ru';

interface Intent {
  keywords: string[];
  project: Record<Lang, string>;
  steps: { slug: string; task: Record<Lang, string> }[];
}

const INTENTS: Intent[] = [
  {
    keywords: ['mobil', 'ilova', 'app', 'mobile', 'application', 'мобиль', 'прилож', 'web', 'сайт', 'veb', 'site', 'dastur', 'software', 'программ'],
    project: { uz: 'Raqamli mahsulot ishlab chiqish', en: 'Digital Product Development', ru: 'Разработка цифрового продукта' },
    steps: [
      { slug: 'researcher', task: { uz: 'Bozor va raqobat tahlili', en: 'Market & competitor research', ru: 'Анализ рынка и конкурентов' } },
      { slug: 'pm', task: { uz: 'Loyiha rejasi va muddatlar', en: 'Project plan & deadlines', ru: 'План проекта и сроки' } },
      { slug: 'designer', task: { uz: 'UI/UX dizayn maketi', en: 'UI/UX design mockup', ru: 'UI/UX дизайн-макет' } },
      { slug: 'developer', task: { uz: 'Ilovani ishlab chiqish', en: 'Build the application', ru: 'Разработка приложения' } },
      { slug: 'analyst', task: { uz: 'Sifat va natija tahlili', en: 'Quality & results analysis', ru: 'Анализ качества и результатов' } },
    ],
  },
  {
    keywords: ['bot', 'telegram', 'avtomat', 'automat', 'автомат', 'agent'],
    project: { uz: 'Telegram bot va avtomatlashtirish', en: 'Telegram Bot & Automation', ru: 'Telegram-бот и автоматизация' },
    steps: [
      { slug: 'researcher', task: { uz: 'Bot g‘oyasi va funksiyalar', en: 'Bot idea & feature list', ru: 'Идея бота и функции' } },
      { slug: 'pm', task: { uz: 'Ish rejasi', en: 'Work plan', ru: 'План работ' } },
      { slug: 'automation', task: { uz: 'Botni ishlab chiqish', en: 'Develop the bot', ru: 'Разработка бота' } },
      { slug: 'developer', task: { uz: 'Server va integratsiyalar', en: 'Server & integrations', ru: 'Сервер и интеграции' } },
      { slug: 'analyst', task: { uz: 'Test va natija tahlili', en: 'Testing & result analysis', ru: 'Тестирование и анализ' } },
    ],
  },
  {
    keywords: ['logo', 'logotip', 'brending', 'brand', 'бренд', 'дизайн', 'dizayn', 'design'],
    project: { uz: 'Brending va dizayn', en: 'Branding & Design', ru: 'Брендинг и дизайн' },
    steps: [
      { slug: 'researcher', task: { uz: 'Brend pozitsiyalash tadqiqi', en: 'Brand positioning research', ru: 'Исследование позиционирования' } },
      { slug: 'designer', task: { uz: 'Logotip va vizual uslub', en: 'Logo & visual style', ru: 'Логотип и визуальный стиль' } },
      { slug: 'creator', task: { uz: 'Brend kontenti', en: 'Brand content', ru: 'Контент бренда' } },
      { slug: 'marketer', task: { uz: 'Brending strategiyasi', en: 'Branding strategy', ru: 'Стратегия брендинга' } },
    ],
  },
  {
    keywords: ['instagram', 'youtube', 'marketing', 'reklama', 'реклам', 'маркет', 'sotuv', 'продаж'],
    project: { uz: 'Marketing kampaniyasi', en: 'Marketing Campaign', ru: 'Маркетинговая кампания' },
    steps: [
      { slug: 'researcher', task: { uz: 'Maqsadli auditoriya tahlili', en: 'Target audience analysis', ru: 'Анализ целевой аудитории' } },
      { slug: 'marketer', task: { uz: 'Marketing strategiyasi', en: 'Marketing strategy', ru: 'Маркетинговая стратегия' } },
      { slug: 'creator', task: { uz: 'Kontent rejasi va postlar', en: 'Content plan & posts', ru: 'Контент-план и посты' } },
      { slug: 'sales', task: { uz: 'Sotuv voronkasi', en: 'Sales funnel', ru: 'Воронка продаж' } },
      { slug: 'analyst', task: { uz: 'Kampaniya natijalari', en: 'Campaign results', ru: 'Результаты кампании' } },
    ],
  },
  {
    keywords: ['tadqiq', 'g‘oya', 'goya', 'biznes', 'research', 'idea', 'business', 'идея', 'бизнес', 'исследов', 'bozor', 'market', 'рынок', 'raqobat', 'конкурент'],
    project: { uz: 'Biznes tadqiqoti', en: 'Business Research', ru: 'Бизнес-исследование' },
    steps: [
      { slug: 'researcher', task: { uz: 'Foydali biznes g‘oyalari tadqiqi', en: 'Profitable business idea research', ru: 'Поиск прибыльных идей' } },
      { slug: 'analyst', task: { uz: 'Moliyaviy baho', en: 'Financial assessment', ru: 'Финансовая оценка' } },
      { slug: 'manager', task: { uz: 'Xulosani CEO ga taqdim etish', en: 'Present findings to CEO', ru: 'Представить выводы CEO' } },
    ],
  },
  {
    keywords: ['tahlil', 'analiz', 'анализ', 'analyz', 'hisobot', 'report', 'отчёт', 'отчет', 'sifat', 'quality', 'качеств'],
    project: { uz: 'Kompaniya tahlili', en: 'Company Analysis', ru: 'Анализ компании' },
    steps: [
      { slug: 'analyst', task: { uz: 'Barcha loyihalarni tahlil qilish', en: 'Analyze all projects', ru: 'Анализ всех проектов' } },
      { slug: 'manager', task: { uz: 'Hisobotni CEO ga yuborish', en: 'Send report to CEO', ru: 'Отправить отчёт CEO' } },
    ],
  },
  {
    keywords: ['kontent', 'video', 'content', 'контент', 'видео', 'post', 'reels', 'script', 'skript'],
    project: { uz: 'Kontent ishlab chiqarish', en: 'Content Production', ru: 'Производство контента' },
    steps: [
      { slug: 'creator', task: { uz: 'Video va kontent yaratish', en: 'Create video & content', ru: 'Создание видео и контента' } },
      { slug: 'designer', task: { uz: 'Vizual dizayn', en: 'Visual design', ru: 'Визуальный дизайн' } },
      { slug: 'marketer', task: { uz: 'Nashr va promoting', en: 'Publishing & promotion', ru: 'Публикация и продвижение' } },
    ],
  },
  {
    keywords: ['mijoz', 'customer', 'клиент', 'lid', 'lead', 'лид', 'buyurtma', 'order', 'заказ'],
    project: { uz: 'Mijozlar bilan ish', en: 'Customer Operations', ru: 'Работа с клиентами' },
    steps: [
      { slug: 'sales', task: { uz: 'Lidlar bilan ishlash', en: 'Work the leads', ru: 'Обработка лидов' } },
      { slug: 'manager', task: { uz: 'Jarayonni nazorat qilish', en: 'Supervise the process', ru: 'Контроль процесса' } },
    ],
  },
];

const GENERIC: Intent = {
  keywords: [],
  project: { uz: 'Umumiy topshiriq', en: 'General Assignment', ru: 'Общее задание' },
  steps: [
    { slug: 'manager', task: { uz: 'Topshiriqni taksamlashtirish va bo‘lish', en: 'Break down & distribute the task', ru: 'Разбить и распределить задачу' } },
    { slug: 'pm', task: { uz: 'Reja tuzish', en: 'Draft a plan', ru: 'Составить план' } },
  ],
};

export function classifyInstruction(text: string): Plan {
  const lower = text.toLowerCase();
  const intent = INTENTS.find((i) => i.keywords.some((k) => lower.includes(k))) ?? GENERIC;
  return {
    projectName: intent.project.uz,
    assignments: intent.steps.map((s) => ({ slug: s.slug, taskTitle: s.task.uz })),
  };
}

export function intentFor(text: string): Intent {
  const lower = text.toLowerCase();
  return INTENTS.find((i) => i.keywords.some((k) => lower.includes(k))) ?? GENERIC;
}

export function localizedProjectName(intent: Intent, lang: Language): string {
  const l = (lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'uz') as Lang;
  return intent.project[l];
}

export function localizedTask(intent: Intent, slug: string, lang: Language): string {
  const l = (lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'uz') as Lang;
  return intent.steps.find((s) => s.slug === slug)?.task[l] ?? intent.steps[0].task[l];
}

// ---------- Chat reply simulation (DEMO MODE) ----------

type ReplySet = Record<string, Record<Lang, string[]>>;

const PROGRESS_REPLIES: ReplySet = {
  '*': {
    uz: ['Hozirgi vazifam {p}% bajarildi. Yakuniga yetkazaman.', 'Jarayon davom etmoqda — {p}% tayyor.', 'Vazifa ustida ishlayapman, {p}% ga yaqinlashdim.'],
    en: ['My current task is {p}% complete. Finishing it now.', 'Work in progress — {p}% done.', 'On it — about {p}% complete.'],
    ru: ['Текущая задача выполнена на {p}%. Скоро завершу.', 'Работа идёт — готово {p}%.', 'Занимаюсь задачей, примерно {p}% готово.'],
  },
};

const ROLE_REPLIES: ReplySet = {
  manager: {
    uz: [
      'Buyruqningizni qabul qildim. Xodimlarga vazifalarni taqsimlayman va nazorat qilaman.',
      'Jamoa bilan kordinatsiya qilyapman. Natijani CEO sifatida sizga hisobot beraman.',
      'Barcha xodimlar o‘z vazifalarida. Muammo bo‘lsa birinchi navbatda sizga xabar beraman.',
    ],
    en: [
      'Instruction received. I will distribute tasks across the team and supervise.',
      'Coordinating the team now. I will report progress directly to you.',
      'All employees are on their tasks. I will alert you immediately if anything blocks.',
    ],
    ru: [
      'Инструкция получена. Распределю задачи по команде и буду контролировать.',
      'Координирую команду. Прогресс буду докладывать напрямую вам.',
      'Все сотрудники на своих задачах. О любых проблемах сообщу сразу.',
    ],
  },
  researcher: {
    uz: ['Bozor va raqobatni tadqiq qilyapman. Tez orada xulosalarni taqdim etaman.', 'Manbalarni tahlil qilyapman — foydali g‘oyalarni ajratib olaman.'],
    en: ['Researching the market and competitors. I will present findings shortly.', 'Analyzing sources — extracting the most valuable insights.'],
    ru: ['Исследую рынок и конкурентов. Скоро представлю выводы.', 'Анализирую источники — отбираю самые ценные инсайты.'],
  },
  pm: {
    uz: ['Loyiha rejasini tuzdim: vazifalar, muddatlar va ijrochilar belgilandi.', 'Jadvalni tuzdim va muddatlarni nazoratga oldim.'],
    en: ['Project plan is ready: tasks, deadlines and owners are set.', 'Schedule drafted and deadlines under control.'],
    ru: ['План проекта готов: задачи, сроки и исполнители определены.', 'График составлен, сроки под контролем.'],
  },
  developer: {
    uz: ['Texnik arxitekturani tanladim va kod yozishni boshladim.', 'Dasturiy qismni ishlab chiqmoqdaman — prognoz yaxshi.'],
    en: ['Architecture chosen, starting implementation.', 'Building the software now — progress looks good.'],
    ru: ['Архитектура выбрана, начинаю разработку.', 'Пишу код — прогресс хороший.'],
  },
  automation: {
    uz: ['Bot sxemasini loyihaladim va integratsiyalarni ulamoqdaman.', 'Avtomatlashtirish skriptlarini sozlayapman.'],
    en: ['Bot flow designed, connecting integrations.', 'Configuring automation scripts.'],
    ru: ['Схема бота готова, подключаю интеграции.', 'Настраиваю скрипты автоматизации.'],
  },
  designer: {
    uz: ['Dizayn kontseptsiyasi tayyor — variantlarni ko‘rsataman.', 'Vizual uslub va maketlar ustida ishlayapman.'],
    en: ['Design concept ready — I will show variants.', 'Working on visual style and mockups.'],
    ru: ['Концепция дизайна готова — покажу варианты.', 'Работаю над визуальным стилем и макетами.'],
  },
  creator: {
    uz: ['Kontent rejasi tuzildi, materiallar yaratilmoqda.', 'Video va postlar ustida ishlayapman.'],
    en: ['Content plan is set, producing materials.', 'Working on video and posts.'],
    ru: ['Контент-план готов, создаю материалы.', 'Работаю над видео и постами.'],
  },
  marketer: {
    uz: ['Auditoriya tahlili tugadi, strategiyani taklif qilaman.', 'Instagram va YouTube uchun reja tayyorlayapman.'],
    en: ['Audience analysis done, proposing a strategy.', 'Preparing the Instagram & YouTube plan.'],
    ru: ['Анализ аудитории завершён, предлагаю стратегию.', 'Готовлю план для Instagram и YouTube.'],
  },
  sales: {
    uz: ['Lidlar bazasini tahlil qildim, mijozlar bilan aloqani boshladim.', 'Buyurtmalar va savdo voronkasi nazoratimda.'],
    en: ['Leads analyzed, outreach started.', 'Orders and the sales funnel are under control.'],
    ru: ['Лиды проанализированы, начинаю работу с клиентами.', 'Заказы и воронка продаж под контролем.'],
  },
  analyst: {
    uz: ['Ma’lumotlarni yig‘ib, ko‘rsatkichlarni hisoblayapman.', 'Tahlil deyarli tayyor — hisobotni taqdim etaman.'],
    en: ['Collecting data and computing metrics.', 'Analysis almost ready — will present the report.'],
    ru: ['Собираю данные и считаю показатели.', 'Анализ почти готов — представлю отчёт.'],
  },
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function demoReply(slug: string, ceoText: string, lang: Language, progress?: number): string {
  const l = (lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'uz') as Lang;
  const lower = ceoText.toLowerCase();
  const isProgress = /holat|progress|статус|статус|qanday|how|как|natija|result|результа/.test(lower);
  if (isProgress) {
    const template = pick(PROGRESS_REPLIES['*'][l]);
    return template.replace('{p}', String(progress ?? 30 + Math.floor(Math.random() * 50)));
  }
  const bank = ROLE_REPLIES[slug]?.[l] ?? ROLE_REPLIES['*']?.[l];
  if (bank && bank.length) return pick(bank);
  const fallback: Record<Lang, string> = {
    uz: 'Buyruq qabul qilindi. Vazifa ustida ishlayapman.',
    en: 'Instruction received. Working on the task.',
    ru: 'Инструкция получена. Работаю над задачей.',
  };
  return fallback[l];
}

export function groupReply(triggerSlug: string, lang: Language): { slug: string; body: string } | null {
  const l = (lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'uz') as Lang;
  const acks: Record<Lang, Record<string, string>> = {
    uz: {
      manager: 'Jamoa tayyor. Vazifalarni taqsimlayman.',
      researcher: 'Tadqiqot qismini men olaman.',
      pm: 'Reja va muddatlarni tuzaman.',
      developer: 'Texnik qism meni toplaydi.',
      automation: 'Avtomatlashtirish men da.',
      designer: 'Vizual dizaynni men qilaman.',
      creator: 'Kontent tayyorlayman.',
      marketer: 'Promoting strategiyasini yozaman.',
      sales: 'Mijozlar bilan men ishlayman.',
      analyst: 'Natijalarni o‘lchayman.',
    },
    en: {
      manager: 'Team ready. Distributing tasks now.',
      researcher: 'I will take the research part.',
      pm: 'I will draft the plan and deadlines.',
      developer: 'Technical side is on me.',
      automation: 'Automation is mine.',
      designer: 'Visual design handled.',
      creator: 'Preparing content.',
      marketer: 'Writing the promotion strategy.',
      sales: 'Clients are mine.',
      analyst: 'I will measure the results.',
    },
    ru: {
      manager: 'Команда готова. Распределяю задачи.',
      researcher: 'Исследование беру на себя.',
      pm: 'Составлю план и сроки.',
      developer: 'Техническая часть на мне.',
      automation: 'Автоматизация моя.',
      designer: 'Визуальный дизайн за мной.',
      creator: 'Готовлю контент.',
      marketer: 'Пишу стратегию продвижения.',
      sales: 'Клиенты на мне.',
      analyst: 'Измерю результаты.',
    },
  };
  const order = ['manager', 'researcher', 'pm', 'developer', 'automation', 'designer', 'creator', 'marketer', 'sales', 'analyst'];
  const responders = order.filter((s) => s !== triggerSlug).slice(0, 2 + Math.floor(Math.random() * 2));
  const chosen = responders.length ? responders : ['manager'];
  const slug = pick(chosen);
  return { slug, body: acks[l][slug] ?? '' };
}
