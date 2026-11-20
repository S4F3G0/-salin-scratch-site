import type { SubmissionStatus, Role, QuestionType } from "@prisma/client";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(value: Date | string) {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function roleLabel(role: Role) {
  if (role === "ADMIN") return "Администратор";
  if (role === "TEACHER") return "Преподаватель";
  return "Учащийся";
}

export function statusLabel(status: SubmissionStatus) {
  if (status === "ACCEPTED") return "Принято";
  if (status === "REVISION") return "На доработку";
  if (status === "IN_REVIEW") return "На проверке";
  return "Сдано";
}

export function questionTypeLabel(type: QuestionType) {
  if (type === "SINGLE") return "Один ответ";
  if (type === "MULTI") return "Несколько ответов";
  if (type === "MATCH") return "Соответствие";
  return "Открытый ответ";
}

export function blockTypeLabel(type: string) {
  const labels: Record<string, string> = {
    heading: "Заголовок",
    text: "Текст",
    code: "Код / скрипт",
    iframe: "Scratch-проект",
    image: "Изображение",
    video: "Видео",
    link: "Ссылка",
    minitask: "Мини-задание",
  };
  return labels[type] || type;
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function toJson(value: unknown) {
  return JSON.stringify(value);
}
