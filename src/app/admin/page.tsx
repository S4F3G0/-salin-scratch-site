import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [chapters, topics, practices, tests, submissions, users] = await Promise.all([
    prisma.chapter.count(),
    prisma.topic.count(),
    prisma.practice.count(),
    prisma.test.count(),
    prisma.submission.count(),
    prisma.user.count(),
  ]);

  const stats = [
    ["Глав", chapters, "/admin/materials"],
    ["Тем", topics, "/admin/materials"],
    ["Практик", practices, "/admin/practice"],
    ["Тестов", tests, "/admin/tests"],
    ["Сдач", submissions, "/admin/submissions"],
    ["Пользователей", users, "/admin/users"],
  ] as const;

  return (
    <div>
      <PageHeader title="Обзор" description="Сводка по учебному порталу." />
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href}>
            <Card className="hover:border-slate-400">
              <div className="text-3xl font-bold">{value}</div>
              <div className="text-slate-500">{label}</div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
