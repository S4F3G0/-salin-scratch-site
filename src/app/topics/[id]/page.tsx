import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Markdown from "@/components/Markdown";
import Badge from "@/components/Badge";
import { blockTypeLabel, blockTypeTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      chapter: { include: { course: true } },
      blocks: { where: { isPublished: true }, orderBy: { order: "asc" }, include: { media: true } },
      practices: { where: { isPublished: true }, orderBy: { order: "asc" } },
    },
  });

  if (!topic) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/course" className="text-sm font-medium text-scratch-motion hover:underline">← К курсу</Link>
        <PageHeader title={topic.title} description={`${topic.chapter.course.title} · ${topic.chapter.title}`} />
      </div>

      <div className="space-y-4">
        {topic.blocks.map((block) => (
          <Card key={block.id}>
            <div className="mb-3 flex items-center gap-2">
              <Badge tone={blockTypeTone(block.type)}>{blockTypeLabel(block.type)}</Badge>
              {block.title ? <span className="font-medium">{block.title}</span> : null}
            </div>
            {block.type === "text" || block.type === "minitask" ? (
              block.body ? <Markdown>{block.body}</Markdown> : null
            ) : null}
            {block.type === "heading" && block.body ? <h3 className="border-l-4 border-scratch-events pl-3 text-lg font-semibold">{block.body}</h3> : null}
            {block.type === "code" && block.body ? (
              <pre className="overflow-x-auto rounded-lg border-t-4 border-scratch-looks bg-slate-900 p-4 text-sm text-slate-100"><code>{block.body}</code></pre>
            ) : null}
            {block.type === "iframe" && block.body ? (
              <div className="aspect-video w-full overflow-hidden rounded border">
                <iframe src={block.body} className="h-full w-full" allowFullScreen />
              </div>
            ) : null}
            {block.type === "link" && block.body ? (
              <a href={block.body} target="_blank" rel="noreferrer" className="font-medium text-scratch-operators hover:underline">{block.body}</a>
            ) : null}
            {block.type === "image" && block.media ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/files/${block.media.id}`} alt={block.title || "Изображение"} className="max-w-full rounded" />
            ) : null}
            {block.type === "video" && block.media ? (
              <video controls src={`/api/files/${block.media.id}`} className="w-full rounded" />
            ) : null}
          </Card>
        ))}
      </div>

      {topic.practices.length ? (
        <Card>
          <h2 className="mb-3 text-lg font-semibold">Практика по теме</h2>
          <ul className="space-y-2 text-sm">
            {topic.practices.map((practice) => (
              <li key={practice.id}>
                <Link href={`/practice/${practice.id}`} className="font-medium text-scratch-control hover:underline">{practice.title}</Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
