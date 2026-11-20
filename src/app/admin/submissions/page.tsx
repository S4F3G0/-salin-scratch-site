import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { gradeSubmission } from "@/lib/actions/admin";
import { formatDate, parseJson, statusLabel } from "@/lib/utils";
import type { SubmissionStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const statuses: { value: SubmissionStatus; label: string }[] = [
  { value: "SUBMITTED", label: "Сдано" },
  { value: "IN_REVIEW", label: "На проверке" },
  { value: "ACCEPTED", label: "Принято" },
  { value: "REVISION", label: "На доработку" },
];

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string }>;
}) {
  const { type, status } = await searchParams;

  const submissions = await prisma.submission.findMany({
    where: {
      ...(type === "practice" ? { practiceId: { not: null } } : {}),
      ...(type === "test" ? { testId: { not: null } } : {}),
      ...(status ? { status: status as SubmissionStatus } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: true,
      practice: true,
      test: true,
      files: { include: { file: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Сдачи и проверки" description="Работы учащихся и тестовые попытки." />

      <Card>
        <form className="flex flex-wrap gap-3 text-sm">
          <select name="type" defaultValue={type || ""} className="rounded border px-3 py-2">
            <option value="">Все типы</option>
            <option value="practice">Практики</option>
            <option value="test">Тесты</option>
          </select>
          <select name="status" defaultValue={status || ""} className="rounded border px-3 py-2">
            <option value="">Все статусы</option>
            {statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Фильтр</button>
        </form>
      </Card>

      <div className="space-y-4">
        {submissions.length === 0 ? <EmptyState text="Сдач пока нет" /> : null}
        {submissions.map((submission) => {
          const title = submission.practice?.title || submission.test?.title || "Работа";
          const href = submission.practice ? `/practice/${submission.practice.id}` : submission.test ? `/control/${submission.test.id}` : "#";
          const answers = parseJson<Record<string, string[]>>(submission.answers, {});
          return (
            <Card key={submission.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Link href={href} className="font-semibold text-blue-700 hover:underline">{title}</Link>
                  <div className="text-sm text-slate-600">{submission.user.name} · {submission.user.email} · {submission.user.group || "без группы"}</div>
                  <div className="text-xs text-slate-500">{formatDate(submission.createdAt)}</div>
                </div>
                <Badge>{submission.practice ? "Практика" : "Тест"}</Badge>
              </div>

              {submission.score !== null ? (
                <div className="mt-2 text-sm">Автооценка: {submission.score}/{submission.maxScore}</div>
              ) : null}
              {submission.practice ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {submission.files.map((item) => (
                    <a key={item.id} href={`/api/files/${item.file.id}`} className="text-sm text-blue-700 hover:underline">{item.file.filename}</a>
                  ))}
                </div>
              ) : null}
              {submission.test ? (
                <div className="mt-2 text-sm text-slate-600">Ответов: {Object.keys(answers).length}</div>
              ) : null}

              <form action={gradeSubmission} className="mt-4 grid gap-2 md:grid-cols-5">
                <input type="hidden" name="id" value={submission.id} />
                <select name="status" defaultValue={submission.status} className="rounded border px-2 py-2 text-sm">
                  {statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
                <input name="grade" type="number" defaultValue={submission.grade ?? ""} placeholder="Оценка" className="rounded border px-2 py-2 text-sm" />
                <input name="maxGrade" type="number" defaultValue={submission.maxGrade ?? "10"} placeholder="Макс." className="rounded border px-2 py-2 text-sm" />
                <input name="comment" defaultValue={submission.comment || ""} placeholder="Комментарий" className="rounded border px-2 py-2 text-sm md:col-span-2" />
                <button className="rounded bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-700 md:col-span-5">Сохранить</button>
              </form>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
