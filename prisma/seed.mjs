import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const users = [
  { email: "admin@salin.local", password: "admin123", name: "Администратор", role: "ADMIN", group: null },
  { email: "teacher@salin.local", password: "teacher123", name: "Преподаватель", role: "TEACHER", group: null },
  { email: "student@salin.local", password: "student123", name: "Учащийся", role: "STUDENT", group: "8А" },
];

const chaptersData = [
  {
    title: "Глава 1. Введение в Scratch 3.0",
    description: "Интерфейс, спрайты, первый проект",
    topics: [
      ["1.1 Знакомство со средой", "Интерфейс редактора, палитра блоков, сцена, спрайты"],
      ["1.2 Спрайты, костюмы и сцена", "Создание и редактирование внешности"],
      ["1.3 Графический редактор", "Костюмы, цвет, фигуры"],
      ["1.4 Первый проект", "Линейный алгоритм: движение и внешность"],
    ],
  },
  {
    title: "Глава 2. Базовые алгоритмические конструкции",
    description: "Циклы, ветвления, события, сообщения",
    topics: [
      ["2.1 Понятие алгоритма", "Линейный алгоритм и свойства алгоритма"],
      ["2.2 Циклы", "Повторить, всегда, повторять до"],
      ["2.3 Ветвление", "Если… то, если… то… иначе"],
      ["2.4 События и управление", "Клавиатура, мышь, спрайт"],
      ["2.5 Сообщения", "Синхронизация спрайтов"],
    ],
  },
  {
    title: "Глава 3. Игровая механика",
    description: "Переменные, столкновения, клоны, процедуры, списки",
    topics: [
      ["3.1 Переменные", "Счёт, жизни, таймер"],
      ["3.2 Столкновения", "Касание спрайтов, цвета, края"],
      ["3.3 Клонирование", "Враги, снаряды, частицы"],
      ["3.4 Свои блоки", "Процедуры и переиспользование кода"],
      ["3.5 Списки", "Массивы и их применение"],
      ["3.6 Проект «Аркада»", "Игра с уровнями и подсчётом очков"],
    ],
  },
  {
    title: "Глава 4. Интерактивные истории и анимация",
    description: "Диалоги, сцены, звук, разветвлённый сюжет",
    topics: [
      ["4.1 Диалоги", "Передача сообщений между спрайтами"],
      ["4.2 Смена сцен", "Фоны и эпизоды"],
      ["4.3 Звук", "Музыка, эффекты, запись голоса"],
      ["4.4 Разветвлённый сюжет", "Выбор игрока и последствия"],
      ["4.5 Проект «Интерактивная история»", "Сцены, выбор, финал"],
    ],
  },
  {
    title: "Глава 5. Проектная деятельность",
    description: "Планирование, отладка, публикация, защита",
    topics: [
      ["5.1 Планирование проекта", "Идея, сценарий, структура"],
      ["5.2 Отладка и оптимизация", "Ошибки, дублирование, рефакторинг"],
      ["5.3 Публикация", "Сообщество Scratch, лицензии"],
      ["5.4 Презентация", "Выступление и защита проекта"],
      ["5.5 Критерии оценивания", "Работоспособность, сложность, оригинальность"],
    ],
  },
];

const practices = [
  ["Лабораторная №1. Знакомство со средой", "Создайте скрипт приветствия и измените костюм спрайта.", "Скрипт запускается по флажку, есть две реплики, костюм изменён."],
  ["Лабораторная №2. Первый проект", "Спрайт проходит по квадрату линейными блоками.", "Спрайт возвращается в исходную точку, скрипт линейный."],
  ["Лабораторная №3. Циклы", "Нарисуйте квадрат, шестиугольник и «солнышко».", "Фигуры замкнуты, используется цикл."],
  ["Лабораторная №4. Условные операторы", "Спрайт реагирует на красный цвет и край сцены.", "Условие срабатывает при касании цвета, есть ветка «иначе»."],
  ["Лабораторная №5. Переменные и счёт", "Сбор монет со счётом и таймером.", "Счёт растёт, таймер уменьшается, при 0 — конец игры."],
  ["Лабораторная №6. Клонирование", "Враги появляются каждые 2 секунды и двигаются вниз.", "Клоны создаются и удаляются, нет зависших копий."],
  ["Лабораторная №7. Диалоговая сцена", "Диалог из 6 реплик между двумя персонажами.", "Реплики идут по порядку, нет наложения."],
  ["Лабораторная №8. Многосценарная история", "3 фона, 2 точки выбора, 2 финала.", "История проходится от начала до финала, выбор влияет на сюжет."],
  ["Лабораторная №9. Планирование проекта", "Заполните таблицу плана и соберите прототип.", "План заполнен, прототип запускается."],
  ["Лабораторная №10. Защита проекта", "Выступление 3–5 минут с демонстрацией.", "Есть демонстрация, объяснение логики, ответы на вопросы."],
];

const tests = [
  {
    title: "Тест по главе 1",
    chapterIndex: 0,
    questions: [
      { type: "SINGLE", prompt: "Scratch — это…", options: ["текстовый редактор", "визуальная среда программирования", "игра"], correct: 1, points: 1 },
      { type: "SINGLE", prompt: "Где собираются скрипты?", options: ["в области скриптов", "на сцене", "в палитре блоков"], correct: 0, points: 1 },
      { type: "SINGLE", prompt: "Что такое костюм?", options: ["фон сцены", "вариант внешности спрайта", "звук"], correct: 1, points: 1 },
      { type: "SINGLE", prompt: "Блок «когда 🏳 нажат» находится в категории…", options: ["События", "Управление", "Движение"], correct: 0, points: 1 },
      { type: "OPEN", prompt: "Объясните, что такое линейный алгоритм.", correct: "Команды выполняются по порядку сверху вниз.", points: 2 },
    ],
  },
  {
    title: "Тест по главе 2",
    chapterIndex: 1,
    questions: [
      { type: "SINGLE", prompt: "Какой блок создаёт бесконечный цикл?", options: ["повторить 10", "всегда", "если… то"], correct: 1, points: 1 },
      { type: "SINGLE", prompt: "Ветвление — это…", options: ["выбор действия по условию", "повторение действий", "последовательное выполнение"], correct: 0, points: 1 },
      { type: "SINGLE", prompt: "Блок «если <касается [край]?> то» находится в категории…", options: ["Сенсоры", "Управление", "Движение"], correct: 1, points: 1 },
      { type: "SINGLE", prompt: "Сообщение нужно, чтобы…", options: ["синхронизировать спрайты", "изменить цвет", "удалить клон"], correct: 0, points: 1 },
      { type: "SINGLE", prompt: "Сколько раз выполнится тело цикла «повторить 4»?", options: ["4", "1", "бесконечно"], correct: 0, points: 1 },
      { type: "OPEN", prompt: "Чем отличается цикл «повторить» от «всегда»?", correct: "Повторить — известное число раз, всегда — бесконечно.", points: 2 },
    ],
  },
  {
    title: "Итоговый тест",
    chapterIndex: 4,
    questions: [
      { type: "SINGLE", prompt: "Переменная — это…", options: ["именованная ячейка для значения", "спрайт", "фон"], correct: 0, points: 1 },
      { type: "SINGLE", prompt: "Клон создаётся блоком…", options: ["создать клон [себя]", "показаться", "идти"], correct: 0, points: 1 },
      { type: "SINGLE", prompt: "Свой блок находится в категории…", options: ["Мои блоки", "Движение", "Звук"], correct: 0, points: 1 },
      { type: "SINGLE", prompt: "Смена фона — это…", options: ["переключить фон на [ ]", "следующий костюм", "спрятаться"], correct: 0, points: 1 },
      { type: "SINGLE", prompt: "Публикация проекта — кнопка…", options: ["Поделиться", "Файл", "Правка"], correct: 0, points: 1 },
      { type: "MULTI", prompt: "Какие конструкции являются алгоритмическими?", options: ["цикл", "условие", "переменная", "костюм"], correct: [0, 1, 2], points: 2 },
      { type: "OPEN", prompt: "Назовите три критерия оценивания итогового проекта.", correct: "Работоспособность, сложность, оригинальность, качество оформления, презентация.", points: 3 },
    ],
  },
];

function topicBlocks(title) {
  return [
    { type: "heading", title: null, body: title, order: 1, isPublished: true },
    { type: "text", title: "Теория", body: `В этой теме разбирается: ${title}.\n\nМатериал можно дополнять в админ-панели.`, order: 2, isPublished: true },
    { type: "code", title: "Пример", body: "когда 🏳 нажат\nсказать «Пример кода» 2 секунды", order: 3, isPublished: true },
    { type: "minitask", title: "Мини-задание", body: "Выполните задание по теме и сохраните проект в формате .sb3.", order: 4, isPublished: true },
  ];
}

async function main() {
  for (const user of users) {
    const passwordHash = await bcrypt.hash(user.password, 10);
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, group: user.group },
      create: { email: user.email, name: user.name, passwordHash, role: user.role, group: user.group },
    });
  }

  const existingCourse = await prisma.course.findFirst();
  if (existingCourse) {
    console.log("Контент уже создан, пропускаю seed структуры.");
    return;
  }

  const course = await prisma.course.create({
    data: { title: "Программирование на Scratch 3.0", description: "Углублённое создание игр и интерактивных историй" },
  });

  const chapterIds = [];
  for (let ci = 0; ci < chaptersData.length; ci++) {
    const chapterData = chaptersData[ci];
    const chapter = await prisma.chapter.create({
      data: {
        courseId: course.id,
        title: chapterData.title,
        description: chapterData.description,
        order: ci + 1,
      },
    });
    chapterIds.push(chapter.id);

    for (let ti = 0; ti < chapterData.topics.length; ti++) {
      const [title, description] = chapterData.topics[ti];
      const topic = await prisma.topic.create({
        data: { chapterId: chapter.id, title, slug: title.toLowerCase().replace(/[^a-zа-я0-9]+/gi, "-"), order: ti + 1, isPublished: true },
      });
      await prisma.contentBlock.createMany({ data: topicBlocks(title).map((b) => ({ ...b, topicId: topic.id })) });
      void description;
    }
  }

  for (let pi = 0; pi < practices.length; pi++) {
    const [title, description, criteria] = practices[pi];
    const chapterIndex = pi < 2 ? 0 : pi < 4 ? 1 : pi < 6 ? 2 : pi < 8 ? 3 : 4;
    await prisma.practice.create({
      data: {
        chapterId: chapterIds[chapterIndex],
        title,
        description,
        criteria,
        order: pi + 1,
        isPublished: true,
      },
    });
  }

  for (const testData of tests) {
    const test = await prisma.test.create({
      data: {
        chapterId: chapterIds[testData.chapterIndex],
        title: testData.title,
        description: "Контрольный тест",
        order: testData.chapterIndex + 1,
        isPublished: true,
      },
    });
    await prisma.question.createMany({
      data: testData.questions.map((q, index) => ({
        testId: test.id,
        type: q.type,
        prompt: q.prompt,
        options: q.options ? JSON.stringify(q.options) : null,
        correct: q.correct !== undefined ? JSON.stringify(q.type === "SINGLE" ? q.correct : q.type === "MULTI" ? q.correct : q.correct) : null,
        points: q.points,
        order: index + 1,
      })),
    });
  }

  console.log("Seed завершён: пользователи, курс, темы, практики и тесты созданы.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
