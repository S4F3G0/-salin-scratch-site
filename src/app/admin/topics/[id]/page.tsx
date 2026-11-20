import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import Markdown from "@/components/Markdown";
import { createBlock, deleteBlock, deleteTopic, updateBlock, updateTopic } from "@/lib/actions/admin";
import { blockTypeLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

const blockTypes = ["heading", "text", "code", "iframe", "image", "video", "link", "minitask"];

export default async function AdminTopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: { chapter: true, blocks: { orderBy: { order: "asc" }, include: { media: true } } },
  });
  if (!topic) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title={topic.title} description={topic.chapter.title} />

      <Card>
        <h2 className="mb-3 font-semibold">Редактировать тему</h2>
        <form action={updateTopic} className="grid gap-3 md:grid-cols-4">
          <input type="hidden" name="id" value={topic.id} />
          <input name="title" defaultValue={topic.title} required className="rounded border px-3 py-2" />
          <input name="slug" defaultValue={topic.slug || ""} placeholder="Slug" className="rounded border px-3 py-2" />
          <input name="order" type="number" defaultValue={topic.order} className="rounded border px-3 py-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked={topic.isPublished} /> Опубликовано
          </label>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Сохранить</button>
        </form>
        <form action={deleteTopic} className="mt-3">
          <input type="hidden" name="id" value={topic.id} />
          <input type="hidden" name="chapterId" value={topic.chapterId} />
          <button className="text-sm text-red-600 hover:underline">Удалить тему</button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Новый блок контента</h2>
        <form action={createBlock} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="topicId" value={topic.id} />
          <select name="type" className="rounded border px-3 py-2">
            {blockTypes.map((type) => <option key={type} value={type}>{blockTypeLabel(type)}</option>)}
          </select>
          <input name="title" placeholder="Заголовок блока" className="rounded border px-3 py-2" />
          <textarea name="body" rows={4} placeholder="Текст / код / URL iframe / ссылка" className="rounded border px-3 py-2 md:col-span-2" />
          <input name="order" type="number" placeholder="Порядок" className="rounded border px-3 py-2" />
          <input name="file" type="file" className="rounded border px-3 py-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked /> Опубликовано
          </label>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Добавить блок</button>
        </form>
      </Card>

      <div className="space-y-4">
        {topic.blocks.length === 0 ? <EmptyState text="Блоки не добавлены" /> : null}
        {topic.blocks.map((block) => (
          <Card key={block.id}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Badge>{blockTypeLabel(block.type)}</Badge>
                {block.title ? <span className="font-medium">{block.title}</span> : null}
                {!block.isPublished ? <Badge>Черновик</Badge> : null}
              </div>
              <span className="text-xs text-slate-400">#{block.order}</span>
            </div>

            {block.type === "text" || block.type === "minitask" ? <Markdown>{block.body || ""}</Markdown> : null}
            {block.type === "heading" ? <h3 className="text-lg font-semibold">{block.body}</h3> : null}
            {block.type === "code" ? <pre className="overflow-x-auto rounded bg-slate-900 p-3 text-sm text-slate-100"><code>{block.body}</code></pre> : null}
            {block.type === "iframe" ? <div className="text-sm text-slate-600">{block.body}</div> : null}
            {block.type === "link" ? <div className="text-sm"><a href={block.body || "#"} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline">{block.body}</a></div> : null}
            {(block.type === "image" || block.type === "video") && block.media ? (
              <div className="text-sm text-slate-600">Файл: {block.media.filename}</div>
            ) : null}

            <details className="mt-4 rounded border p-3">
              <summary className="cursor-pointer text-sm font-medium">Редактировать блок</summary>
              <form action={updateBlock} className="mt-3 grid gap-3 md:grid-cols-2">
                <input type="hidden" name="id" value={block.id} />
                <input type="hidden" name="topicId" value={topic.id} />
                <select name="type" defaultValue={block.type} className="rounded border px-3 py-2">
                  {blockTypes.map((type) => <option key={type} value={type}>{blockTypeLabel(type)}</option>)}
                </select>
                <input name="title" defaultValue={block.title || ""} placeholder="Заголовок" className="rounded border px-3 py-2" />
                <textarea name="body" rows={4} defaultValue={block.body || ""} className="rounded border px-3 py-2 md:col-span-2" />
                <input name="order" type="number" defaultValue={block.order} className="rounded border px-3 py-2" />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="isPublished" defaultChecked={block.isPublished} /> Опубликовано
                </label>
                <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 md:col-span-2">Сохранить блок</button>
              </form>
            </details>

            <form action={deleteBlock} className="mt-3">
              <input type="hidden" name="id" value={block.id} />
              <input type="hidden" name="topicId" value={topic.id} />
              <button className="text-sm text-red-600 hover:underline">Удалить блок</button>
            </form>
          </Card>
        ))}
      </div>
    </div>
  );
}
