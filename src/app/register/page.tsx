import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import { RegisterForm } from "@/components/AuthForms";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Регистрация" description="Создайте аккаунт учащегося для доступа к материалам курса." />
      <Card>
        <RegisterForm />
      </Card>
    </div>
  );
}
