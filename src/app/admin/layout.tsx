import Link from "next/link";
import { requireTeacher } from "@/lib/auth";
import { roleLabel } from "@/lib/utils";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireTeacher();

  return (
    <div>
      <div className="mb-6 rounded-lg border bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-semibold">Админ-панель</div>
            <div className="text-sm text-slate-500">{user.name} · {roleLabel(user.role)}</div>
          </div>
          <nav className="flex flex-wrap gap-2 text-sm">
            <Link href="/admin" className="rounded border px-3 py-1 hover:bg-slate-100">Обзор</Link>
            <Link href="/admin/materials" className="rounded border px-3 py-1 hover:bg-slate-100">Материалы</Link>
            <Link href="/admin/practice" className="rounded border px-3 py-1 hover:bg-slate-100">Практика</Link>
            <Link href="/admin/tests" className="rounded border px-3 py-1 hover:bg-slate-100">Тесты</Link>
            <Link href="/admin/submissions" className="rounded border px-3 py-1 hover:bg-slate-100">Сдачи</Link>
            <Link href="/admin/users" className="rounded border px-3 py-1 hover:bg-slate-100">Пользователи</Link>
            <Link href="/" className="rounded border px-3 py-1 hover:bg-slate-100">На сайт</Link>
          </nav>
        </div>
      </div>
      {children}
    </div>
  );
}
