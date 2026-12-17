import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import Markdown from "@/components/Markdown";
import { submitPractice } from "@/lib/actions/submissions";
import { formatDate, statusLabel, statusTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PracticeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { id } = await params;
  const { submitted } = await searchParams;
  const user = await getSessionUser();

  const practice = await prisma.practice.findUnique({
    where: { id },
    include: {
      chapter: true,
      topic: true,
      files: { include: { file: true } },
      submissions: user ? { where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { files: { include: { file: true } } } } : false,
    },
  });

  if (!practice || !practice.isPublished) notFound();

  const isTeacher = user && user.role !== "STUDENT";
  const submissions = practice.submissions as any[] | undefined;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/practice" className="text-sm font-medium text-scratch-motion hover:underline">← Практика</Link>
        <PageHeader title={practice.title} description={practice.description} />
        <div className="text-sm text-slate-500">
          {practice.chapter ? `Глава: ${practice.chapter.title}` : null}
          {practice.topic ? ` · Тема: ${practice.topic.title}` : null}
        </div>
      </div>

      {submitted === "1" ? (
        <div className="rounded border border-green-200 bg-green-50 p-3 text-sm text-green-800">Работа успешно отправлена.</div>
      ) : null}

      {practice.body ? (
        <Card>
          <h2 className="mb-3 font-semibold">Задание</h2>
          <Markdown>{practice.body}</Markdown>
        </Card>
      ) : null}

      {practice.criteria ? (
        <Card>
          <h2 className="mb-2 font-semibold">Критерии выполнения</h2>
          <Markdown>{practice.criteria}</Markdown>
        </Card>
      ) : null}

      <Card>
        <h2 className="mb-3 font-semibold">Материалы и шаблоны</h2>
        {practice.files.length === 0 ? <p className="text-sm text-slate-500">Файлы не прикреплены.</p> : (
          <ul className="space-y-2 text-sm">
            {practice.files.map((item) => (
              <li key={item.id}>
                <a href={`/api/files/${item.file.id}`} className="font-medium text-scratch-motion hover:underline">
                  {item.file.filename}
                </a>
                <span className="ml-2 text-slate-400">{Math.round(item.file.size / 1024)} КБ</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {user && user.role === "STUDENT" ? (
        <Card>
          <h2 className="mb-3 font-semibold">Сдать работу</h2>
          <form action={submitPractice} className="space-y-4">
            <input type="hidden" name="practiceId" value={practice.id} />
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Файлы проекта (.sb3, скриншоты, видео, PDF)</span>
              <input name="files" type="file" multiple className="w-full rounded border px-3 py-2" />
            </label>
            <button className="rounded-lg bg-gradient-to-r from-scratch-control to-scratch-sound px-5 py-2.5 font-medium text-white shadow-sm transition hover:opacity-90">Отправить работу</button>
          </form>
        </Card>
      ) : null}

      {!user ? (
        <Card>
          <p className="text-sm text-slate-600">Чтобы сдать работу, <Link href="/login" className="font-medium text-scratch-motion hover:underline">войдите</Link> или <Link href="/register" className="font-medium text-scratch-motion hover:underline">зарегистрируйтесь</Link>.</p>
        </Card>
      ) : null}

      {isTeacher ? (
        <Card>
          <h2 className="mb-2 font-semibold">Для преподавателя</h2>
          <Link href={`/admin/practice/${practice.id}`} className="font-medium text-scratch-motion hover:underline">Открыть в админке</Link>
        </Card>
      ) : null}

      {submissions && submissions.length ? (
        <Card>
          <h2 className="mb-3 font-semibold">Мои сдачи</h2>
          <ul className="space-y-2 text-sm">
            {submissions.map((submission: any) => (
              <li key={submission.id} className="rounded border p-3">
                <div className="flex items-center justify-between gap-3">
                  <span>{formatDate(submission.createdAt)}</span>
                  <Badge tone={statusTone(submission.status)}>{statusLabel(submission.status)}</Badge>
                </div>
                {submission.grade !== null ? <div className="mt-1">Оценка: {submission.grade}{submission.maxGrade ? `/${submission.maxGrade}` : ""}</div> : null}
                {submission.comment ? <div className="mt-1 text-slate-600">Комментарий: {submission.comment}</div> : null}
                <div className="mt-2 flex flex-wrap gap-2">
                  {submission.files.map((item: any) => (
                    <a key={item.id} href={`/api/files/${item.file.id}`} className="font-medium text-scratch-motion hover:underline">
                      {item.file.filename}
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
