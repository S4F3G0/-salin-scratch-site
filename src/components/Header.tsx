import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { roleLabel } from "@/lib/utils";

export default async function Header() {
  const user = await getSessionUser();

  return (
    <header className="border-b bg-white">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <Link href="/" className="font-bold text-lg">
          Scratch.Учеба
        </Link>
        <nav className="flex items-center gap-3 text-sm flex-wrap">
          <Link href="/course" className="hover:underline">Курс</Link>
          <Link href="/practice" className="hover:underline">Практика</Link>
          <Link href="/control" className="hover:underline">Контроль</Link>
          <Link href="/reference" className="hover:underline">Справочник</Link>
          {user ? (
            <>
              <Link href={user.role === "STUDENT" ? "/dashboard" : "/admin"} className="hover:underline">
                {user.role === "STUDENT" ? "Кабинет" : "Админка"}
              </Link>
              <span className="text-slate-500">{user.name} · {roleLabel(user.role)}</span>
              <form action={logoutAction}>
                <button className="rounded border px-2 py-1 hover:bg-slate-100" type="submit">Выйти</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">Войти</Link>
              <Link href="/register" className="rounded bg-slate-900 px-3 py-1 text-white hover:bg-slate-700">Регистрация</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
