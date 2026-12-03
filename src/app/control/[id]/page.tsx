import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import { submitTest } from "@/lib/actions/submissions";
import { formatDate, parseJson, questionTypeLabel, questionTypeTone, statusLabel, statusTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { id } = await params;
  const { submitted } = await searchParams;
  const user = await getSessionUser();

  const test = await prisma.test.findUnique({
    where: { id },
    include: {
      chapter: true,
      questions: { orderBy: { order: "asc" } },
      submissions: user ? { where: { userId: user.id }, orderBy: { createdAt: "desc" } } : false,
    },
  });

  if (!test || !test.isPublished) notFound();

  const isTeacher = user && user.role !== "STUDENT";
  const submissions = test.submissions as any[] | undefined;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/control" className="text-sm font-medium text-scratch-looks hover:underline">← Контроль</Link>
        <PageHeader title={test.title} description={test.description || undefined} />
        <div className="text-sm text-slate-500">
          {test.chapter ? `Глава: ${test.chapter.title}` : null} · {test.questions.length} вопросов
        </div>
      </div>

      {submitted === "1" ? (
        <div className="rounded border border-green-200 bg-green-50 p-3 text-sm text-green-800">Тест отправлен.</div>
      ) : null}

      {user && user.role === "STUDENT" ? (
        <Card>
          <h2 className="mb-4 font-semibold">Пройти тест</h2>
          <form action={submitTest} className="space-y-6">
            <input type="hidden" name="testId" value={test.id} />
            {test.questions.map((question, index) => {
              const options = parseJson<string[]>(question.options, []);
              return (
                <div key={question.id} className="rounded border p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge>{index + 1}</Badge>
                    <Badge tone={questionTypeTone(question.type)}>{questionTypeLabel(question.type)}</Badge>
                    <span className="text-sm text-slate-500">{question.points} б.</span>
                  </div>
                  <p className="mb-3 font-medium">{question.prompt}</p>

                  {question.type === "SINGLE" && options.length ? (
                    <div className="space-y-2">
                      {options.map((option, optionIndex) => (
                        <label key={optionIndex} className="flex items-center gap-2 text-sm">
                          <input type="radio" name={`answer_${question.id}`} value={option} required />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : null}

                  {question.type === "MULTI" && options.length ? (
                    <div className="space-y-2">
                      {options.map((option, optionIndex) => (
                        <label key={optionIndex} className="flex items-center gap-2 text-sm">
                          <input type="checkbox" name={`answer_${question.id}`} value={option} />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : null}

                  {(question.type === "OPEN" || question.type === "MATCH" || options.length === 0) ? (
                    <textarea name={`answer_${question.id}`} rows={3} className="w-full rounded border px-3 py-2 text-sm" />
                  ) : null}
                </div>
              );
            })}
            <button className="rounded-lg bg-gradient-to-r from-scratch-looks to-scratch-sound px-5 py-2.5 font-medium text-white shadow-sm transition hover:opacity-90">Отправить тест</button>
          </form>
        </Card>
      ) : null}

      {!user ? (
        <Card>
          <p className="text-sm text-slate-600">Чтобы пройти тест, <Link href="/login" className="font-medium text-scratch-motion hover:underline">войдите</Link> или <Link href="/register" className="font-medium text-scratch-motion hover:underline">зарегистрируйтесь</Link>.</p>
        </Card>
      ) : null}

      {isTeacher ? (
        <Card>
          <h2 className="mb-2 font-semibold">Для преподавателя</h2>
          <Link href={`/admin/tests/${test.id}`} className="font-medium text-scratch-motion hover:underline">Открыть в админке</Link>
        </Card>
      ) : null}

      {submissions && submissions.length ? (
        <Card>
          <h2 className="mb-3 font-semibold">Мои попытки</h2>
          <ul className="space-y-2 text-sm">
            {submissions.map((submission: any) => (
              <li key={submission.id} className="rounded border p-3">
                <div className="flex items-center justify-between gap-3">
                  <span>{formatDate(submission.createdAt)}</span>
                  <Badge tone={statusTone(submission.status)}>{statusLabel(submission.status)}</Badge>
                </div>
                {submission.score !== null ? <div className="mt-1">Автооценка: {submission.score}/{submission.maxScore}</div> : null}
                {submission.grade !== null ? <div className="mt-1">Оценка: {submission.grade}{submission.maxGrade ? `/${submission.maxGrade}` : ""}</div> : null}
                {submission.comment ? <div className="mt-1 text-slate-600">Комментарий: {submission.comment}</div> : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
