import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { questionTypeLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ControlPage() {
  const tests = await prisma.test.findMany({
    where: { isPublished: true },
    orderBy: { order: "asc" },
    include: { chapter: true, questions: true },
  });

  return (
    <div>
      <PageHeader title="Контроль" description="Контрольные вопросы и тесты по главам курса." />
      <div className="space-y-4">
        {tests.length === 0 ? <EmptyState text="Тесты пока не опубликованы" /> : null}
        {tests.map((test) => (
          <Card key={test.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">
                  <Link href={`/control/${test.id}`} className="hover:underline">{test.title}</Link>
                </h2>
                {test.description ? <p className="mt-1 text-sm text-slate-600">{test.description}</p> : null}
                <div className="mt-2 text-xs text-slate-500">
                  {test.chapter ? `Глава: ${test.chapter.title}` : null} · {test.questions.length} вопросов
                </div>
              </div>
              <Badge>{test.questions.length} вопр.</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
              {test.questions.slice(0, 4).map((q) => <span key={q.id}>{questionTypeLabel(q.type)}</span>)}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
