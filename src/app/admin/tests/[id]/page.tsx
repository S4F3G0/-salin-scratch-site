import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { createQuestion, deleteQuestion, deleteTest, updateQuestion, updateTest } from "@/lib/actions/admin";
import { parseJson, questionTypeLabel } from "@/lib/utils";
import type { QuestionType } from "@prisma/client";

export const dynamic = "force-dynamic";

const questionTypes: { value: QuestionType; label: string }[] = [
  { value: "SINGLE", label: "Один ответ" },
  { value: "MULTI", label: "Несколько ответов" },
  { value: "OPEN", label: "Открытый ответ" },
];

function optionsToText(optionsJson: string | null) {
  return parseJson<string[]>(optionsJson, []).join("\n");
}

function correctToText(type: QuestionType, correctJson: string | null) {
  const correct = parseJson<number | number[] | string | null>(correctJson, null);
  if (type === "SINGLE" && typeof correct === "number") return String(correct);
  if (type === "MULTI" && Array.isArray(correct)) return correct.join(",");
  if (type === "OPEN" && typeof correct === "string") return correct;
  return "";
}

export default async function AdminTestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [test, chapters] = await Promise.all([
    prisma.test.findUnique({
      where: { id },
      include: { questions: { orderBy: { order: "asc" } }, chapter: true, _count: { select: { submissions: true } } },
    }),
    prisma.chapter.findMany({ orderBy: { order: "asc" } }),
  ]);
  if (!test) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title={test.title} description="Редактирование теста и вопросов." />

      <Card>
        <h2 className="mb-3 font-semibold">Редактировать тест</h2>
        <form action={updateTest} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="id" value={test.id} />
          <input name="title" defaultValue={test.title} required className="rounded border px-3 py-2" />
          <input name="order" type="number" defaultValue={test.order} className="rounded border px-3 py-2" />
          <select name="chapterId" defaultValue={test.chapterId || ""} className="rounded border px-3 py-2">
            <option value="">Без главы</option>
            {chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
          </select>
          <input name="description" defaultValue={test.description || ""} placeholder="Описание" className="rounded border px-3 py-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked={test.isPublished} /> Опубликовано
          </label>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Сохранить</button>
        </form>
        <form action={deleteTest} className="mt-3">
          <input type="hidden" name="id" value={test.id} />
          <button className="text-sm text-red-600 hover:underline">Удалить тест</button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Новый вопрос</h2>
        <form action={createQuestion} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="testId" value={test.id} />
          <select name="type" className="rounded border px-3 py-2">
            {questionTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
          <input name="points" type="number" min={1} defaultValue={1} placeholder="Баллы" className="rounded border px-3 py-2" />
          <textarea name="prompt" required rows={2} placeholder="Текст вопроса" className="rounded border px-3 py-2 md:col-span-2" />
          <textarea name="options" rows={4} placeholder={"Варианты ответа — каждый с новой строки"} className="rounded border px-3 py-2 md:col-span-2" />
          <input name="correct" placeholder="Правильный ответ: индекс / индексы через запятую / текст" className="rounded border px-3 py-2 md:col-span-2" />
          <input name="order" type="number" placeholder="Порядок" className="rounded border px-3 py-2" />
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Добавить вопрос</button>
        </form>
      </Card>

      <div className="space-y-4">
        {test.questions.length === 0 ? <EmptyState text="В тесте пока нет вопросов" /> : null}
        {test.questions.map((question, index) => (
          <Card key={question.id}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Badge>{index + 1}</Badge>
                <Badge>{questionTypeLabel(question.type)}</Badge>
                <span className="text-sm text-slate-500">{question.points} б.</span>
              </div>
              <span className="text-xs text-slate-400">#{question.order}</span>
            </div>
            <p className="font-medium">{question.prompt}</p>

            {question.options ? (
              <ul className="mt-2 list-disc pl-5 text-sm text-slate-600">
                {parseJson<string[]>(question.options, []).map((option, i) => <li key={i}>{option}</li>)}
              </ul>
            ) : null}

            <details className="mt-4 rounded border p-3">
              <summary className="cursor-pointer text-sm font-medium">Редактировать вопрос</summary>
              <form action={updateQuestion} className="mt-3 grid gap-3 md:grid-cols-2">
                <input type="hidden" name="id" value={question.id} />
                <input type="hidden" name="testId" value={test.id} />
                <select name="type" defaultValue={question.type} className="rounded border px-3 py-2">
                  {questionTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
                <input name="points" type="number" min={1} defaultValue={question.points} className="rounded border px-3 py-2" />
                <textarea name="prompt" rows={2} defaultValue={question.prompt} required className="rounded border px-3 py-2 md:col-span-2" />
                <textarea name="options" rows={4} defaultValue={optionsToText(question.options)} className="rounded border px-3 py-2 md:col-span-2" />
                <input name="correct" defaultValue={correctToText(question.type, question.correct)} placeholder="Правильный ответ" className="rounded border px-3 py-2 md:col-span-2" />
                <input name="order" type="number" defaultValue={question.order} className="rounded border px-3 py-2" />
                <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 md:col-span-1">Сохранить вопрос</button>
              </form>
            </details>

            <form action={deleteQuestion} className="mt-3">
              <input type="hidden" name="id" value={question.id} />
              <input type="hidden" name="testId" value={test.id} />
              <button className="text-sm text-red-600 hover:underline">Удалить вопрос</button>
            </form>
          </Card>
        ))}
      </div>

      <Card>
        <div className="text-sm text-slate-600">
          Попыток: {test._count.submissions} · <Link href="/admin/submissions" className="text-blue-700 hover:underline">Все сдачи</Link>
        </div>
      </Card>
    </div>
  );
}
