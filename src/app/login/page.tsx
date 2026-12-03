import Card from "@/components/Card";
import { LoginForm } from "@/components/AuthForms";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-scratch-motion via-scratch-looks to-scratch-control p-5 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/cat.svg" alt="" className="h-16 w-16 shrink-0 drop-shadow" />
        <div>
          <h1 className="text-2xl font-bold">С возвращением!</h1>
          <p className="mt-1 text-sm text-white/85">Войдите, чтобы открыть практики, тесты и личный кабинет.</p>
        </div>
      </div>
      <Card>
        <LoginForm />
      </Card>
    </div>
  );
}
