import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { createPractice } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminPracticePage() {
  const [practices, chapters] = await Promise.all([
    prisma.practice.findMany({
      orderBy: { order: "asc" },
      include: { chapter: true, topic: true, files: { include: { file: true } }, _count: { select: { submissions: true } } },
    }),
    prisma.chapter.findMany({ orderBy: { order: "asc" }, include: { topics: { orderBy: { order: "asc" } } } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Практика" description="Практические задания и лабораторные работы." />

      <Card>
        <h2 className="mb-3 font-semibold">Новая практика</h2>
        <form action={createPractice} className="grid gap-3 md:grid-cols-2">
          <input name="title" required placeholder="Название" className="rounded border px-3 py-2" />
          <input name="order" type="number" placeholder="Порядок" className="rounded border px-3 py-2" />
          <select name="chapterId" className="rounded border px-3 py-2">
            <option value="">Без главы</option>
            {chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
          </select>
          <select name="topicId" className="rounded border px-3 py-2">
            <option value="">Без темы</option>
            {chapters.flatMap((chapter) => chapter.topics.map((topic) => (
              <option key={topic.id} value={topic.id}>{chapter.title} — {topic.title}</option>
            )))}
          </select>
          <textarea name="description" required rows={3} placeholder="Описание задания" className="rounded border px-3 py-2 md:col-span-2" />
          <textarea name="body" rows={5} placeholder="Подробное задание (Markdown)" className="rounded border px-3 py-2 md:col-span-2" />
          <textarea name="criteria" rows={3} placeholder="Критерии выполнения" className="rounded border px-3 py-2 md:col-span-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked /> Опубликовано
          </label>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Создать</button>
        </form>
      </Card>

      <div className="space-y-4">
        {practices.length === 0 ? <EmptyState text="Практики не созданы" /> : null}
        {practices.map((practice) => (
          <Card key={practice.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">{practice.title}</h2>
                <p className="text-sm text-slate-600">{practice.description}</p>
                <div className="mt-2 text-xs text-slate-500">
                  {practice.chapter ? `Глава: ${practice.chapter.title}` : "Без главы"}
                  {practice.topic ? ` · Тема: ${practice.topic.title}` : ""} · Сдач: {practice._count.submissions}
                </div>
              </div>
              <div className="flex gap-2">
                <Badge>{practice.isPublished ? "Опубликовано" : "Черновик"}</Badge>
                <Badge>{practice.files.length} файл(ов)</Badge>
              </div>
            </div>
            <div className="mt-3 flex gap-3 text-sm">
              <Link href={`/admin/practice/${practice.id}`} className="text-blue-700 hover:underline">Редактировать</Link>
              {practice.isPublished ? <Link href={`/practice/${practice.id}`} className="text-blue-700 hover:underline">На сайте</Link> : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
