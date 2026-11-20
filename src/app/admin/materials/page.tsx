import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { createChapter } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminMaterialsPage() {
  const chapters = await prisma.chapter.findMany({
    orderBy: { order: "asc" },
    include: { topics: { orderBy: { order: "asc" } }, _count: { select: { practices: true, tests: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Материалы" description="Главы и темы курса." />

      <Card>
        <h2 className="mb-3 font-semibold">Новая глава</h2>
        <form action={createChapter} className="grid gap-3 md:grid-cols-4">
          <input name="title" required placeholder="Название главы" className="rounded border px-3 py-2" />
          <input name="description" placeholder="Описание" className="rounded border px-3 py-2" />
          <input name="order" type="number" placeholder="Порядок" className="rounded border px-3 py-2" />
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Создать</button>
        </form>
      </Card>

      <div className="space-y-4">
        {chapters.length === 0 ? <EmptyState text="Главы не созданы" /> : null}
        {chapters.map((chapter) => (
          <Card key={chapter.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">{chapter.title}</h2>
                {chapter.description ? <p className="text-sm text-slate-600">{chapter.description}</p> : null}
              </div>
              <div className="flex gap-2">
                <Badge>{chapter.topics.length} тем</Badge>
                <Badge>{chapter._count.practices} практик</Badge>
                <Badge>{chapter._count.tests} тестов</Badge>
              </div>
            </div>
            <div className="mt-3 flex gap-3 text-sm">
              <Link href={`/admin/chapters/${chapter.id}`} className="text-blue-700 hover:underline">Управлять главой</Link>
              <Link href={`/course`} className="text-blue-700 hover:underline">Открыть на сайте</Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
