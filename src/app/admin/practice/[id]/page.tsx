import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import Markdown from "@/components/Markdown";
import { attachPracticeFile, deletePractice, detachPracticeFile, gradeSubmission, updatePractice } from "@/lib/actions/admin";
import { formatDate, statusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPracticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [practice, chapters] = await Promise.all([
    prisma.practice.findUnique({
      where: { id },
      include: {
        chapter: true,
        topic: true,
        files: { include: { file: true } },
        submissions: { orderBy: { createdAt: "desc" }, include: { user: true, files: { include: { file: true } } } },
      },
    }),
    prisma.chapter.findMany({ orderBy: { order: "asc" }, include: { topics: { orderBy: { order: "asc" } } } }),
  ]);
  if (!practice) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title={practice.title} description="Редактирование практической работы." />

      <Card>
        <h2 className="mb-3 font-semibold">Редактировать</h2>
        <form action={updatePractice} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="id" value={practice.id} />
          <input name="title" defaultValue={practice.title} required className="rounded border px-3 py-2" />
          <input name="order" type="number" defaultValue={practice.order} className="rounded border px-3 py-2" />
          <select name="chapterId" defaultValue={practice.chapterId || ""} className="rounded border px-3 py-2">
            <option value="">Без главы</option>
            {chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
          </select>
          <select name="topicId" defaultValue={practice.topicId || ""} className="rounded border px-3 py-2">
            <option value="">Без темы</option>
            {chapters.flatMap((chapter) => chapter.topics.map((topic) => (
              <option key={topic.id} value={topic.id}>{chapter.title} — {topic.title}</option>
            )))}
          </select>
          <textarea name="description" rows={3} defaultValue={practice.description} required className="rounded border px-3 py-2 md:col-span-2" />
          <textarea name="body" rows={8} defaultValue={practice.body || ""} placeholder="Подробное задание (Markdown)" className="rounded border px-3 py-2 md:col-span-2" />
          <textarea name="criteria" rows={3} defaultValue={practice.criteria || ""} className="rounded border px-3 py-2 md:col-span-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked={practice.isPublished} /> Опубликовано
          </label>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Сохранить</button>
        </form>
        <form action={deletePractice} className="mt-3">
          <input type="hidden" name="id" value={practice.id} />
          <button className="text-sm text-red-600 hover:underline">Удалить практику</button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Файлы и шаблоны</h2>
        <form action={attachPracticeFile} className="mb-4 grid gap-3 md:grid-cols-3">
          <input type="hidden" name="practiceId" value={practice.id} />
          <input name="file" type="file" required className="rounded border px-3 py-2 md:col-span-2" />
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Загрузить</button>
        </form>
        {practice.files.length === 0 ? <p className="text-sm text-slate-500">Файлы не прикреплены.</p> : (
          <ul className="space-y-2 text-sm">
            {practice.files.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 rounded border p-2">
                <a href={`/api/files/${item.file.id}`} className="text-blue-700 hover:underline">{item.file.filename}</a>
                <form action={detachPracticeFile}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="practiceId" value={practice.id} />
                  <button className="text-xs text-red-600 hover:underline">Удалить</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Сдачи ({practice.submissions.length})</h2>
        {practice.submissions.length === 0 ? <p className="text-sm text-slate-500">Сдач пока нет.</p> : (
          <ul className="space-y-3">
            {practice.submissions.map((submission) => (
              <li key={submission.id} className="rounded border p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{submission.user.name} · {submission.user.email}</span>
                  <Badge>{statusLabel(submission.status)}</Badge>
                </div>
                <div className="mt-1 text-xs text-slate-500">{formatDate(submission.createdAt)}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {submission.files.map((item) => (
                    <a key={item.id} href={`/api/files/${item.file.id}`} className="text-blue-700 hover:underline">{item.file.filename}</a>
                  ))}
                </div>
                <form action={gradeSubmission} className="mt-3 grid gap-2 md:grid-cols-4">
                  <input type="hidden" name="id" value={submission.id} />
                  <select name="status" defaultValue={submission.status} className="rounded border px-2 py-1">
                    <option value="SUBMITTED">Сдано</option>
                    <option value="IN_REVIEW">На проверке</option>
                    <option value="ACCEPTED">Принято</option>
                    <option value="REVISION">На доработку</option>
                  </select>
                  <input name="grade" type="number" defaultValue={submission.grade ?? ""} placeholder="Оценка" className="rounded border px-2 py-1" />
                  <input name="maxGrade" type="number" defaultValue={submission.maxGrade ?? "10"} placeholder="Макс." className="rounded border px-2 py-1" />
                  <input name="comment" defaultValue={submission.comment || ""} placeholder="Комментарий" className="rounded border px-2 py-1" />
                  <button className="rounded bg-slate-900 px-3 py-1 text-white hover:bg-slate-700 md:col-span-4">Сохранить оценку</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
