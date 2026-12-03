import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import { chapterAccent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CoursePage() {
  const course = await prisma.course.findFirst({
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: {
          topics: { orderBy: { order: "asc" } },
          practices: { orderBy: { order: "asc" } },
          tests: { orderBy: { order: "asc" } },
        },
      },
    },
  });

  return (
    <div>
      <PageHeader title={course?.title || "Курс"} description={course?.description || undefined} />
      <div className="space-y-6">
        {(course?.chapters ?? []).map((chapter, index) => {
          const accent = chapterAccent(index);
          return (
          <Card key={chapter.id} className={`border-l-4 ${accent.bar}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{chapter.title}</h2>
                {chapter.description ? <p className="mt-1 text-slate-600">{chapter.description}</p> : null}
              </div>
              <Badge tone="blue">{chapter.topics.length} тем</Badge>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div>
                <div className="mb-2 text-sm font-medium text-scratch-motion">Теория</div>
                <ul className="space-y-1 text-sm">
                  {chapter.topics.map((topic) => (
                    <li key={topic.id}>
                      <Link href={`/topics/${topic.id}`} className="text-scratch-motion hover:underline">
                        {topic.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="mb-2 text-sm font-medium text-scratch-control">Практика</div>
                <ul className="space-y-1 text-sm">
                  {chapter.practices.map((practice) => (
                    <li key={practice.id}>
                      <Link href={`/practice/${practice.id}`} className="text-scratch-control hover:underline">{practice.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="mb-2 text-sm font-medium text-scratch-looks">Контроль</div>
                <ul className="space-y-1 text-sm">
                  {chapter.tests.map((test) => (
                    <li key={test.id}>
                      <Link href={`/control/${test.id}`} className="text-scratch-looks hover:underline">{test.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
          );
        })}
      </div>
    </div>
  );
}
