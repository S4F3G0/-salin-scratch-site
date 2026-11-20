import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import { LoginForm } from "@/components/AuthForms";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Вход" description="Войдите, чтобы открыть практики, тесты и личный кабинет." />
      <Card>
        <LoginForm />
      </Card>
    </div>
  );
}
