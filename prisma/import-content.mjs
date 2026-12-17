// Импорт контента курса из prisma/content-data.mjs в базу данных.
// Идемпотентен: обновляет существующие записи по названию, создаёт недостающие.
// Запуск: node prisma/import-content.mjs

import { PrismaClient } from "@prisma/client";
import {
  courseInfo,
  chapters,
  practices,
  labs,
  labCriteria,
  controlQuestions,
  miniTests,
  finalTest,
} from "./content-data.mjs";

const prisma = new PrismaClient();

// Разбор Markdown темы в блоки контента:
// ```...``` -> code, «### Мини-задание» -> minitask, остальное -> text.
function parseBlocks(markdown) {
  const blocks = [];
  const parts = markdown.split("```");
  parts.forEach((part, index) => {
    if (index % 2 === 1) {
      const body = part.replace(/^\n/, "").replace(/\n+$/, "");
      if (body) blocks.push({ type: "code", body });
      return;
    }
    const segments = part.split(/### Мини-задание\s*\n/);
    segments.forEach((segment, segIndex) => {
      const body = segment.trim();
      if (!body) return;
      if (segIndex === 0) {
        blocks.push({ type: "text", body });
      } else {
        blocks.push({ type: "minitask", title: "Мини-задание", body });
      }
    });
  });
  return blocks;
}

async function upsertChapter(index, data) {
  const order = index + 1;
  const existing = await prisma.chapter.findFirst({ where: { order } });
  if (existing) {
    return prisma.chapter.update({
      where: { id: existing.id },
      data: { title: data.title, description: data.description, order },
    });
  }
  const course = await prisma.course.findFirst();
  return prisma.chapter.create({
    data: { courseId: course.id, title: data.title, description: data.description, order },
  });
}

async function importTopics(chapterId, chapterIndex, topics) {
  for (let ti = 0; ti < topics.length; ti++) {
    const topicData = topics[ti];
    const order = ti + 1;
    const title = `${chapterIndex + 1}.${order} ${topicData.title.replace(/^\d+\.\d+\s*/, "")}`;
    let topic = await prisma.topic.findFirst({ where: { chapterId, order } });
    if (topic) {
      topic = await prisma.topic.update({
        where: { id: topic.id },
        data: { title, slug: `ch${chapterIndex + 1}-t${order}`, isPublished: true },
      });
    } else {
      topic = await prisma.topic.create({
        data: { chapterId, title, slug: `ch${chapterIndex + 1}-t${order}`, order, isPublished: true },
      });
    }

    await prisma.contentBlock.deleteMany({ where: { topicId: topic.id } });
    const blocks = parseBlocks(topicData.body).map((block, bi) => ({
      ...block,
      topicId: topic.id,
      order: bi + 1,
      isPublished: true,
    }));
    if (blocks.length) await prisma.contentBlock.createMany({ data: blocks });
  }
}

function findTopicId(topicMap, chapterIndex, topicKey) {
  const sub = parseInt(String(topicKey).split(".")[1], 10);
  if (Number.isNaN(sub)) return null;
  return topicMap.get(`${chapterIndex + 1}:${sub}`) || null;
}

async function importPractices(chapterIds, topicIds) {
  let order = 1;
  const sorted = [
    ...practices.map((p) => ({ ...p, isLab: false })),
    ...labs.map((l) => ({ ...l, isLab: true })),
  ];

  // практики идут в порядке глав, затем лабораторные
  for (const item of sorted) {
    const title = item.title;
    const data = {
      chapterId: chapterIds[item.chapter] || null,
      topicId: item.topic ? findTopicId(topicIds, item.chapter, item.topic) : null,
      title,
      description: item.description,
      body: item.body || null,
      criteria: item.isLab ? labCriteria : item.criteria || null,
      order: order++,
      isPublished: true,
    };
    const existing = await prisma.practice.findFirst({ where: { title } });
    if (existing) {
      await prisma.practice.update({ where: { id: existing.id }, data });
    } else {
      await prisma.practice.create({ data });
    }
  }

  // убрать устаревшие практики-заглушки без сдач
  const knownTitles = new Set(sorted.map((p) => p.title));
  const leftovers = await prisma.practice.findMany({
    where: { title: { notIn: [...knownTitles] } },
    include: { _count: { select: { submissions: true } } },
  });
  for (const old of leftovers) {
    if (old._count.submissions === 0) {
      await prisma.practice.delete({ where: { id: old.id } });
    } else {
      await prisma.practice.update({ where: { id: old.id }, data: { isPublished: false } });
      console.log(`Практика «${old.title}» оставлена (есть сдачи), снята с публикации.`);
    }
  }
}

async function importTests(chapterIds) {
  const tests = [
    ...controlQuestions.map((questions, i) => ({
      chapter: i,
      title: `Контрольные вопросы — Глава ${i + 1}`,
      description: "Открытые вопросы для самопроверки и обсуждения. Отвечайте развёрнуто.",
      questions: questions.map((prompt) => ({ type: "OPEN", prompt, points: 1 })),
    })),
    ...miniTests.map((t) => ({ chapter: t.chapter, title: t.title, description: t.description, questions: t.questions })),
    { chapter: finalTest.chapter, title: finalTest.title, description: finalTest.description, questions: finalTest.questions },
  ];

  for (let i = 0; i < tests.length; i++) {
    const t = tests[i];
    const data = {
      chapterId: chapterIds[t.chapter] || null,
      title: t.title,
      description: t.description,
      order: i + 1,
      isPublished: true,
    };
    let test = await prisma.test.findFirst({ where: { title: t.title } });
    if (test) {
      test = await prisma.test.update({ where: { id: test.id }, data });
      await prisma.question.deleteMany({ where: { testId: test.id } });
    } else {
      test = await prisma.test.create({ data });
    }
    await prisma.question.createMany({
      data: t.questions.map((q, qi) => ({
        testId: test.id,
        type: q.type,
        prompt: q.prompt,
        options: q.options ? JSON.stringify(q.options) : null,
        correct: q.correct !== undefined ? JSON.stringify(q.correct) : null,
        points: q.points ?? 1,
        order: qi + 1,
      })),
    });
  }

  // убрать устаревшие тесты-заглушки без сдач
  const knownTitles = new Set(tests.map((t) => t.title));
  const leftovers = await prisma.test.findMany({
    where: { title: { notIn: [...knownTitles] } },
    include: { _count: { select: { submissions: true } } },
  });
  for (const old of leftovers) {
    if (old._count.submissions === 0) {
      await prisma.test.delete({ where: { id: old.id } });
    } else {
      await prisma.test.update({ where: { id: old.id }, data: { isPublished: false } });
      console.log(`Тест «${old.title}» оставлен (есть сдачи), снят с публикации.`);
    }
  }
}

async function ensurePracticeBodyColumn() {
  try {
    await prisma.$executeRawUnsafe('ALTER TABLE "Practice" ADD COLUMN IF NOT EXISTS "body" TEXT');
  } catch {
    // SQLite не поддерживает IF NOT EXISTS — колонка там уже создана через db push
  }
}

async function main() {
  await ensurePracticeBodyColumn();

  let course = await prisma.course.findFirst();
  if (!course) {
    course = await prisma.course.create({ data: courseInfo });
  } else {
    course = await prisma.course.update({ where: { id: course.id }, data: courseInfo });
  }

  const chapterIds = [];
  const topicIds = new Map();
  for (let ci = 0; ci < chapters.length; ci++) {
    const chapter = await upsertChapter(ci, chapters[ci]);
    chapterIds.push(chapter.id);
    await importTopics(chapter.id, ci, chapters[ci].topics);

    const topics = await prisma.topic.findMany({ where: { chapterId: chapter.id }, orderBy: { order: "asc" } });
    for (const topic of topics) {
      topicIds.set(`${ci + 1}:${topic.order}`, topic.id);
    }
  }

  await importPractices(chapterIds, topicIds);
  await importTests(chapterIds);

  const [c, ch, t, b, p, te, q] = await Promise.all([
    prisma.course.count(),
    prisma.chapter.count(),
    prisma.topic.count(),
    prisma.contentBlock.count(),
    prisma.practice.count(),
    prisma.test.count(),
    prisma.question.count(),
  ]);
  console.log(`Готово: курсов ${c}, глав ${ch}, тем ${t}, блоков ${b}, практик ${p}, тестов ${te}, вопросов ${q}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
