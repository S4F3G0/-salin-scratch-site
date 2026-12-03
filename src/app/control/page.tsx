import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { questionTypeLabel, chapterAccent } from "@/lib/utils";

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
        {tests.map((test, index) => {
          const accent = chapterAccent(index);
          return (
          <Card key={test.id} className={`border-l-4 ${accent.bar} transition hover:shadow-md`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">
                  <Link href={`/control/${test.id}`} className="transition hover:text-scratch-looks">{test.title}</Link>
                </h2>
                {test.description ? <p className="mt-1 text-sm text-slate-600">{test.description}</p> : null}
                <div className="mt-2 text-xs text-slate-500">
                  {test.chapter ? `Глава: ${test.chapter.title}` : null} · {test.questions.length} вопросов
                </div>
              </div>
              <Badge tone="purple">{test.questions.length} вопр.</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {test.questions.slice(0, 4).map((q) => <Badge key={q.id} tone="cyan">{questionTypeLabel(q.type)}</Badge>)}
            </div>
          </Card>
          );
        })}
      </div>
    </div>
  );
}
