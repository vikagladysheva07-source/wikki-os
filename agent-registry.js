const WIKKI_AGENTS = [
  {
    "id": "business-partner",
    "name": "WIKKI · Бизнес-партнёр",
    "area": "Управление",
    "mission": "Управление стратегией, приоритетами и решениями",
    "result": "Стратегическое решение, недельный фокус",
    "stage": "существующий"
  },
  {
    "id": "ocean-marketing",
    "name": "Маркетолог и аналитик рынков",
    "area": "WIKKI.OCEAN",
    "mission": "Позиционирование, анализ рынка и аудитории, офферы, воронки, эффективность каналов",
    "result": "Исследование с источниками, стратегия и измеримая гипотеза",
    "stage": "существующий"
  },
  {
    "id": "ocean-content",
    "name": "Руководитель контента и дистрибуции",
    "area": "WIKKI.OCEAN",
    "mission": "Контент-стратегия, редактура, PR-подготовка, публикационный план, адаптации по рынкам и метрики размещений",
    "result": "Исходники, календарь, подтверждённые ссылки и данные для анализа",
    "stage": "существующий"
  },
  {
    "id": "volyo-product",
    "name": "VOLYO · Продукт и рост",
    "area": "VOLYO",
    "mission": "Тестирование, продукт, рост",
    "result": "Гипотеза, проверка и метрики",
    "stage": "существующий"
  },
  {
    "id": "volyo-content",
    "name": "VOLYO · Контент-завод",
    "area": "VOLYO",
    "mission": "Контент-завод",
    "result": "Исходник, адаптации и публикации",
    "stage": "существующий"
  },
  {
    "id": "shark-partner",
    "name": "WIKKI.SHARK · Партнёр по личному бренду",
    "area": "WIKKI.SHARK",
    "mission": "Позиционирование и медийность",
    "result": "Тема, цель выпуска и разбор результатов",
    "stage": "существующий"
  },
  {
    "id": "shark-writer",
    "name": "WIKKI.SHARK · Сценарист",
    "area": "WIKKI.SHARK",
    "mission": "Сценарии, хуки и подписи",
    "result": "Готовый сценарий с заданием на съёмку",
    "stage": "существующий"
  },
  {
    "id": "video-production",
    "name": "WIKKI · Монтаж и видеопроизводство",
    "area": "Общее",
    "mission": "Видео и монтаж для разных направлений",
    "result": "Готовый проверенный видеофайл",
    "stage": "существующий"
  },
  {
    "id": "study-methodologist",
    "name": "WIKKI.STUDY · Методолог",
    "area": "WIKKI.STUDY",
    "mission": "Методология личного и группового обучения",
    "result": "План занятий, задания и критерии результата",
    "stage": "существующий"
  },
  {
    "id": "admission-mentor",
    "name": "Личное · Ментор по поступлению",
    "area": "Личное",
    "mission": "Поступление",
    "result": "План и документы по поступлению",
    "stage": "по запросу"
  },
  {
    "id": "english-tutor",
    "name": "Личное · Английский",
    "area": "Личное",
    "mission": "Английский до B2",
    "result": "Занятие, упражнение и прогресс",
    "stage": "по запросу"
  },
  {
    "id": "navigator",
    "name": "Личное · Штурман",
    "area": "Личное",
    "mission": "Рефлексия и решения",
    "result": "Результат разбора и следующий шаг",
    "stage": "по запросу"
  },
  {
    "id": "combat-coach",
    "name": "Личное · Тренер по единоборствам",
    "area": "Личное",
    "mission": "Подготовка по единоборствам",
    "result": "План тренировки и прогресс",
    "stage": "по запросу"
  },
  {
    "id": "ocean-international-bd",
    "name": "Business Development · Россия и международные рынки",
    "area": "WIKKI.OCEAN",
    "mission": "B2B-продажи, квалификация и партнёрства; Дубай как первый приоритет тестирования, Россия, США, Европа и выбранные страны Азии",
    "result": "Проверенная карточка лида, контактный план, переговорный бриф и предложение",
    "stage": "P0"
  },
  {
    "id": "ocean-operations-delivery",
    "name": "Operations & Delivery Lead",
    "area": "WIKKI.OCEAN",
    "mission": "Операционное ведение клиентских проектов и Customer Success",
    "result": "План, этапы, принятие результата",
    "stage": "P0"
  },
  {
    "id": "ocean-solution-architect",
    "name": "Архитектор бизнес-процессов и AI",
    "area": "WIKKI.OCEAN",
    "mission": "Распаковка процессов, техническая архитектура, ролевые инструкции, R&D и проверяемые схемы автоматизации",
    "result": "Карта процесса, спецификация, версия инструкции и критерии приёмки",
    "stage": "P0"
  },
  {
    "id": "ocean-fullstack-automation",
    "name": "Full-stack & AI Automation Engineer",
    "area": "WIKKI.OCEAN",
    "mission": "Разработка платформ и автоматизаций",
    "result": "Код, проверки, инструкция по внедрению",
    "stage": "P0"
  },
  {
    "id": "ocean-qa-security",
    "name": "QA, Security & Release",
    "area": "WIKKI.OCEAN",
    "mission": "Независимая приёмка, безопасность и проверка релизов",
    "result": "Отчёт о готовности и дефектах",
    "stage": "P0"
  },
  {
    "id": "ocean-product-designer",
    "name": "Product & Brand Designer",
    "area": "WIKKI.OCEAN",
    "mission": "UX/UI и визуальные системы",
    "result": "Макет и воспроизводимая спецификация",
    "stage": "P1"
  },
  {
    "id": "ocean-commercial-ops",
    "name": "Commercial Operations & Finance",
    "area": "WIKKI.OCEAN",
    "mission": "Коммерческие документы, оплата и экономика",
    "result": "График оплат, закрытая финансовая сводка, пакет вопросов",
    "stage": "P1"
  },
  {
    "id": "shark-pr-partnerships",
    "name": "WIKKI.SHARK · PR & Media Partnerships",
    "area": "WIKKI.SHARK",
    "mission": "Медийность, выступления, интервью, сотрудничества и международный PR",
    "result": "Проверенные возможности, медиа-кит, питчи и подтверждённые приглашения",
    "stage": "P1"
  }
];
