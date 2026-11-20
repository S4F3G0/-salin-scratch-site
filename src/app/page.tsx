import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";

export const dynamic = "force-dynamic";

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

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-slate-900 p-8 text-white">
        <PageHeader
          title="Программирование на Scratch 3.0"
          description="Учебный портал для углублённого изучения Scratch: теория, практические работы, контрольные задания и итоговые проекты."
        />
        <div className="flex flex-wrap gap-3">
          <Link href="/course" className="rounded bg-white px-4 py-2 text-slate-900 hover:bg-slate-100">Перейти к курсу</Link>
          <Link href="/practice" className="rounded border border-white px-4 py-2 hover:bg-white/10">Практика</Link>
          <Link href="/control" className="rounded border border-white px-4 py-2 hover:bg-white/10">Контроль</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card><div className="text-3xl font-bold">{chapters.length}</div><div className="text-slate-500">глав</div></Card>
        <Card><div className="text-3xl font-bold">{topicsCount}</div><div className="text-slate-500">тем</div></Card>
        <Card><div className="text-3xl font-bold">{practicesCount + testsCount}</div><div className="text-slate-500">практик и тестов</div></Card>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Структура курса</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {chapters.map((chapter) => (
            <Card key={chapter.id}>
              <div className="font-semibold">{chapter.title}</div>
              {chapter.description ? <p className="mt-1 text-sm text-slate-600">{chapter.description}</p> : null}
              <div className="mt-3 text-sm text-slate-500">
                {chapter.topics.length} тем · {chapter.practices.length} практик · {chapter.tests.length} тестов
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
