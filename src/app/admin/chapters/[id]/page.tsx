import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { createTopic, deleteChapter, updateChapter } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chapter = await prisma.chapter.findUnique({
    where: { id },
    include: { topics: { orderBy: { order: "asc" } }, course: true },
  });
  if (!chapter) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title={chapter.title} description={chapter.course.title} />

      <Card>
        <h2 className="mb-3 font-semibold">Редактировать главу</h2>
        <form action={updateChapter} className="grid gap-3 md:grid-cols-4">
          <input type="hidden" name="id" value={chapter.id} />
          <input name="title" defaultValue={chapter.title} required className="rounded border px-3 py-2" />
          <input name="description" defaultValue={chapter.description || ""} placeholder="Описание" className="rounded border px-3 py-2" />
          <input name="order" type="number" defaultValue={chapter.order} className="rounded border px-3 py-2" />
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Сохранить</button>
        </form>
        <form action={deleteChapter} className="mt-3">
          <input type="hidden" name="id" value={chapter.id} />
          <button className="text-sm text-red-600 hover:underline">Удалить главу</button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Новая тема</h2>
        <form action={createTopic} className="grid gap-3 md:grid-cols-4">
          <input type="hidden" name="chapterId" value={chapter.id} />
          <input name="title" required placeholder="Название темы" className="rounded border px-3 py-2" />
          <input name="slug" placeholder="Slug (необязательно)" className="rounded border px-3 py-2" />
          <input name="order" type="number" placeholder="Порядок" className="rounded border px-3 py-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked /> Опубликовано
          </label>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 md:col-span-1">Создать тему</button>
        </form>
      </Card>

      <div className="space-y-3">
        {chapter.topics.length === 0 ? <EmptyState text="В главе пока нет тем" /> : null}
        {chapter.topics.map((topic) => (
          <Card key={topic.id}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium">{topic.title}</div>
                <div className="text-xs text-slate-500">Порядок: {topic.order}</div>
              </div>
              <div className="flex items-center gap-3">
                <Badge>{topic.isPublished ? "Опубликовано" : "Черновик"}</Badge>
                <Link href={`/admin/topics/${topic.id}`} className="text-sm text-blue-700 hover:underline">Редактировать</Link>
                {topic.isPublished ? <Link href={`/topics/${topic.id}`} className="text-sm text-blue-700 hover:underline">На сайте</Link> : null}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
