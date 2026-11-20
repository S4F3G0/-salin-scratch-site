import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { createTest } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminTestsPage() {
  const [tests, chapters] = await Promise.all([
    prisma.test.findMany({
      orderBy: { order: "asc" },
      include: { chapter: true, questions: true, _count: { select: { submissions: true } } },
    }),
    prisma.chapter.findMany({ orderBy: { order: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Тесты" description="Контрольные работы и вопросы." />

      <Card>
        <h2 className="mb-3 font-semibold">Новый тест</h2>
        <form action={createTest} className="grid gap-3 md:grid-cols-2">
          <input name="title" required placeholder="Название теста" className="rounded border px-3 py-2" />
          <input name="order" type="number" placeholder="Порядок" className="rounded border px-3 py-2" />
          <select name="chapterId" className="rounded border px-3 py-2">
            <option value="">Без главы</option>
            {chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
          </select>
          <input name="description" placeholder="Описание" className="rounded border px-3 py-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked /> Опубликовано
          </label>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Создать</button>
        </form>
      </Card>

      <div className="space-y-4">
        {tests.length === 0 ? <EmptyState text="Тесты не созданы" /> : null}
        {tests.map((test) => (
          <Card key={test.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">{test.title}</h2>
                {test.description ? <p className="text-sm text-slate-600">{test.description}</p> : null}
                <div className="mt-2 text-xs text-slate-500">
                  {test.chapter ? `Глава: ${test.chapter.title}` : "Без главы"} · Вопросов: {test.questions.length} · Попыток: {test._count.submissions}
                </div>
              </div>
              <Badge>{test.isPublished ? "Опубликовано" : "Черновик"}</Badge>
            </div>
            <div className="mt-3 flex gap-3 text-sm">
              <Link href={`/admin/tests/${test.id}`} className="text-blue-700 hover:underline">Редактировать</Link>
              {test.isPublished ? <Link href={`/control/${test.id}`} className="text-blue-700 hover:underline">На сайте</Link> : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
