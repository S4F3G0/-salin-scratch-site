import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { formatDate, statusLabel, statusTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role !== "STUDENT") redirect("/admin");

  const submissions = await prisma.submission.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { practice: true, test: true, files: { include: { file: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader title={`Кабинет: ${user.name}`} description={user.group ? `Группа: ${user.group}` : undefined} />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-t-4 border-t-scratch-motion"><div className="text-2xl font-bold text-scratch-motion">{submissions.length}</div><div className="text-slate-500">сдано работ</div></Card>
        <Card className="border-t-4 border-t-scratch-operators"><div className="text-2xl font-bold text-scratch-operators">{submissions.filter((s) => s.status === "ACCEPTED").length}</div><div className="text-slate-500">принято</div></Card>
        <Card className="border-t-4 border-t-scratch-control"><div className="text-2xl font-bold text-scratch-control">{submissions.filter((s) => s.status === "REVISION").length}</div><div className="text-slate-500">на доработку</div></Card>
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Мои работы и тесты</h2>
        {submissions.length === 0 ? <EmptyState text="Вы ещё ничего не сдавали" /> : (
          <ul className="space-y-3">
            {submissions.map((submission) => {
              const title = submission.practice?.title || submission.test?.title || "Работа";
              const href = submission.practice ? `/practice/${submission.practice.id}` : submission.test ? `/control/${submission.test.id}` : "#";
              return (
                <li key={submission.id} className="rounded border p-3">
                  <div className="flex items-center justify-between gap-3">
                    <Link href={href} className="font-medium text-scratch-motion hover:underline">{title}</Link>
                    <Badge tone={statusTone(submission.status)}>{statusLabel(submission.status)}</Badge>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{formatDate(submission.createdAt)}</div>
                  {submission.score !== null ? <div className="mt-1 text-sm">Автооценка: {submission.score}/{submission.maxScore}</div> : null}
                  {submission.grade !== null ? <div className="mt-1 text-sm">Оценка: {submission.grade}{submission.maxGrade ? `/${submission.maxGrade}` : ""}</div> : null}
                  {submission.comment ? <div className="mt-1 text-sm text-slate-600">Комментарий: {submission.comment}</div> : null}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
