import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { chapterAccent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PracticePage() {
  const practices = await prisma.practice.findMany({
    where: { isPublished: true },
    orderBy: { order: "asc" },
    include: { chapter: true, topic: true, files: { include: { file: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Практика"
        description="Практические задания и лабораторные работы. Каждое задание выполняется в Scratch 3.0 (онлайн или Desktop). Перед сдачей проверьте: проект запускается по 🏳, нет «зависших» клонов, переменные названы понятно. Файл проекта сохраняйте как Фамилия_Тема.sb3."
      />
      <div className="space-y-4">
        {practices.length === 0 ? <EmptyState text="Практические работы пока не опубликованы" /> : null}
        {practices.map((practice, index) => {
          const accent = chapterAccent(index);
          return (
          <Card key={practice.id} className={`border-l-4 ${accent.bar} transition hover:shadow-md`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">
                  <Link href={`/practice/${practice.id}`} className="transition hover:text-scratch-control">{practice.title}</Link>
                </h2>
                <p className="mt-1 text-sm text-slate-600">{practice.description}</p>
                <div className="mt-2 text-xs text-slate-500">
                  {practice.chapter ? `Глава: ${practice.chapter.title}` : null}
                  {practice.topic ? ` · Тема: ${practice.topic.title}` : null}
                </div>
              </div>
              <Badge tone="orange">{practice.files.length} файл(ов)</Badge>
            </div>
          </Card>
          );
        })}
      </div>
    </div>
  );
}
