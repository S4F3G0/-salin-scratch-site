import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import { chapterAccent } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statCards = [
  { label: "глав", classes: "border-t-4 border-t-scratch-motion", valueClass: "text-scratch-motion" },
  { label: "тем", classes: "border-t-4 border-t-scratch-looks", valueClass: "text-scratch-looks" },
  { label: "практик и тестов", classes: "border-t-4 border-t-scratch-control", valueClass: "text-scratch-control" },
];

export default async function HomePage() {
  const course = await prisma.course.findFirst({
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: { topics: { orderBy: { order: "asc" } }, practices: true, tests: true },
      },
    },
  });

  const chapters = course?.chapters ?? [];
  const topicsCount = chapters.reduce((sum, chapter) => sum + chapter.topics.length, 0);
  const practicesCount = chapters.reduce((sum, chapter) => sum + chapter.practices.length, 0);
  const testsCount = chapters.reduce((sum, chapter) => sum + chapter.tests.length, 0);
  const stats = [chapters.length, topicsCount, practicesCount + testsCount];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-scratch-motion via-scratch-looks to-scratch-control p-8 text-white sm:p-10">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
        <div className="absolute -bottom-16 right-40 h-40 w-40 rounded-full bg-white/10" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Программирование на Scratch 3.0</h1>
            <p className="mt-3 text-white/85">
              Учебный портал для углублённого изучения Scratch: теория, практические работы, контрольные задания и итоговые проекты.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/course" className="rounded-lg bg-white px-5 py-2.5 font-medium text-scratch-looks shadow-md transition hover:bg-slate-100">Перейти к курсу</Link>
              <Link href="/practice" className="rounded-lg border-2 border-white/80 px-5 py-2.5 font-medium transition hover:bg-white/15">Практика</Link>
              <Link href="/control" className="rounded-lg border-2 border-white/80 px-5 py-2.5 font-medium transition hover:bg-white/15">Контроль</Link>
            </div>
          </div>
          <div className="flex items-end gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/blocks.svg" alt="" className="hidden h-44 w-32 sm:block" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/cat.svg" alt="Кот Scratch" className="h-40 w-40 drop-shadow-lg sm:h-48 sm:w-48" />
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {statCards.map((stat, i) => (
          <Card key={stat.label} className={stat.classes}>
            <div className={`text-3xl font-bold ${stat.valueClass}`}>{stats[i]}</div>
            <div className="text-slate-500">{stat.label}</div>
          </Card>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Структура курса</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {chapters.map((chapter, index) => {
            const accent = chapterAccent(index);
            return (
              <Card key={chapter.id} className={`border-l-4 ${accent.bar} transition hover:shadow-md`}>
                <div className="font-semibold">{chapter.title}</div>
                {chapter.description ? <p className="mt-1 text-sm text-slate-600">{chapter.description}</p> : null}
                <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${accent.chip}`}>
                    {chapter.topics.length} тем
                  </span>
                  <span>· {chapter.practices.length} практик · {chapter.tests.length} тестов</span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
