"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction, type AuthState } from "@/lib/actions/auth";

const initialState: AuthState = null;

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{state.error}</div> : null}
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Email</span>
        <input name="email" type="email" required className="w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Пароль</span>
        <input name="password" type="password" required className="w-full rounded border px-3 py-2" />
      </label>
      <button disabled={pending} className="w-full rounded-lg bg-gradient-to-r from-scratch-motion to-scratch-looks px-4 py-2.5 font-medium text-white shadow-sm transition hover:opacity-90 disabled:opacity-60">
        {pending ? "Вход…" : "Войти"}
      </button>
      <p className="text-sm text-slate-500">
        Нет аккаунта? <Link href="/register" className="underline">Зарегистрироваться</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{state.error}</div> : null}
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Имя</span>
        <input name="name" required className="w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Email</span>
        <input name="email" type="email" required className="w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Группа / класс (необязательно)</span>
        <input name="group" className="w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Пароль</span>
        <input name="password" type="password" minLength={6} required className="w-full rounded border px-3 py-2" />
      </label>
      <button disabled={pending} className="w-full rounded-lg bg-gradient-to-r from-scratch-control to-scratch-sound px-4 py-2.5 font-medium text-white shadow-sm transition hover:opacity-90 disabled:opacity-60">
        {pending ? "Регистрация…" : "Создать аккаунт"}
      </button>
      <p className="text-sm text-slate-500">
        Уже есть аккаунт? <Link href="/login" className="underline">Войти</Link>
      </p>
    </form>
  );
}
