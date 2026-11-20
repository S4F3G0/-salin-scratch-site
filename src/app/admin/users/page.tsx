import { prisma } from "@/lib/prisma";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { createUser, deleteUser, resetUserPassword, updateUserRole } from "@/lib/actions/admin";
import { formatDate, roleLabel } from "@/lib/utils";
import type { Role } from "@prisma/client";

export const dynamic = "force-dynamic";

const roles: { value: Role; label: string }[] = [
  { value: "STUDENT", label: "Учащийся" },
  { value: "TEACHER", label: "Преподаватель" },
  { value: "ADMIN", label: "Администратор" },
];

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { submissions: true } } } });

  return (
    <div className="space-y-6">
      <PageHeader title="Пользователи" description="Аккаунты учащихся и преподавателей." />

      <Card>
        <h2 className="mb-3 font-semibold">Новый пользователь</h2>
        <form action={createUser} className="grid gap-3 md:grid-cols-3">
          <input name="name" required placeholder="Имя" className="rounded border px-3 py-2" />
          <input name="email" type="email" required placeholder="Email" className="rounded border px-3 py-2" />
          <input name="password" type="password" minLength={6} required placeholder="Пароль" className="rounded border px-3 py-2" />
          <input name="group" placeholder="Группа" className="rounded border px-3 py-2" />
          <select name="role" className="rounded border px-3 py-2">
            {roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
          </select>
          <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Создать</button>
        </form>
      </Card>

      <div className="space-y-4">
        {users.length === 0 ? <EmptyState text="Пользователей нет" /> : null}
        {users.map((user) => (
          <Card key={user.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{user.name}</div>
                <div className="text-sm text-slate-600">{user.email}{user.group ? ` · ${user.group}` : ""}</div>
                <div className="text-xs text-slate-500">Создан: {formatDate(user.createdAt)} · Сдач: {user._count.submissions}</div>
              </div>
              <Badge>{roleLabel(user.role)}</Badge>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <form action={updateUserRole} className="flex gap-2">
                <input type="hidden" name="id" value={user.id} />
                <select name="role" defaultValue={user.role} className="rounded border px-2 py-2 text-sm">
                  {roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
                </select>
                <button className="rounded border px-3 py-2 text-sm hover:bg-slate-100">Роль</button>
              </form>

              <form action={resetUserPassword} className="flex gap-2">
                <input type="hidden" name="id" value={user.id} />
                <input name="password" type="password" minLength={6} required placeholder="Новый пароль" className="rounded border px-2 py-2 text-sm" />
                <button className="rounded border px-3 py-2 text-sm hover:bg-slate-100">Сброс</button>
              </form>

              <form action={deleteUser}>
                <input type="hidden" name="id" value={user.id} />
                <button className="rounded border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50">Удалить</button>
              </form>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
