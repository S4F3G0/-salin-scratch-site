import Card from "@/components/Card";
import { RegisterForm } from "@/components/AuthForms";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-scratch-control via-scratch-sound to-scratch-looks p-5 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/cat.svg" alt="" className="h-16 w-16 shrink-0 drop-shadow" />
        <div>
          <h1 className="text-2xl font-bold">Начните обучение</h1>
          <p className="mt-1 text-sm text-white/85">Создайте аккаунт учащегося для доступа к материалам курса.</p>
        </div>
      </div>
      <Card>
        <RegisterForm />
      </Card>
    </div>
  );
}
