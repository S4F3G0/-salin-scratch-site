import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { roleLabel } from "@/lib/utils";

export default async function Header() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/cat.svg" alt="" className="h-9 w-9" />
          <span className="bg-gradient-to-r from-scratch-control via-scratch-sound to-scratch-looks bg-clip-text text-transparent">
            Scratch.Учеба
          </span>
        </Link>
        <nav className="flex items-center gap-3 text-sm flex-wrap">
          <Link href="/course" className="rounded px-2 py-1 text-slate-600 transition hover:bg-slate-100 hover:text-scratch-motion">Курс</Link>
          <Link href="/practice" className="rounded px-2 py-1 text-slate-600 transition hover:bg-slate-100 hover:text-scratch-control">Практика</Link>
          <Link href="/control" className="rounded px-2 py-1 text-slate-600 transition hover:bg-slate-100 hover:text-scratch-looks">Контроль</Link>
          <Link href="/reference" className="rounded px-2 py-1 text-slate-600 transition hover:bg-slate-100 hover:text-scratch-sensing">Справочник</Link>
          {user ? (
            <>
              <Link href={user.role === "STUDENT" ? "/dashboard" : "/admin"} className="rounded px-2 py-1 font-medium text-slate-700 transition hover:bg-slate-100">
                {user.role === "STUDENT" ? "Кабинет" : "Админка"}
              </Link>
              <span className="hidden text-slate-500 sm:inline">{user.name} · {roleLabel(user.role)}</span>
              <form action={logoutAction}>
                <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:border-scratch-control hover:text-scratch-control" type="submit">Выйти</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded px-2 py-1 text-slate-600 transition hover:bg-slate-100">Войти</Link>
              <Link href="/register" className="rounded-lg bg-gradient-to-r from-scratch-control to-scratch-sound px-4 py-1.5 font-medium text-white shadow-sm transition hover:opacity-90">Регистрация</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
