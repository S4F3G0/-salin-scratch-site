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

export type BadgeTone =
  | "slate"
  | "blue"
  | "purple"
  | "pink"
  | "yellow"
  | "orange"
  | "green"
  | "cyan"
  | "coral";

export const badgeTones: Record<BadgeTone, string> = {
  slate: "bg-slate-100 text-slate-700",
  blue: "bg-scratch-motion/15 text-scratch-motion",
  purple: "bg-scratch-looks/15 text-scratch-looks",
  pink: "bg-scratch-sound/15 text-scratch-sound",
  yellow: "bg-scratch-events/20 text-yellow-700",
  orange: "bg-scratch-control/15 text-scratch-control",
  green: "bg-scratch-operators/15 text-scratch-operators",
  cyan: "bg-scratch-sensing/20 text-cyan-700",
  coral: "bg-scratch-variables/15 text-scratch-variables",
};

export function statusTone(status: SubmissionStatus): BadgeTone {
  if (status === "ACCEPTED") return "green";
  if (status === "REVISION") return "coral";
  if (status === "IN_REVIEW") return "yellow";
  return "blue";
}

export function questionTypeTone(type: QuestionType): BadgeTone {
  if (type === "SINGLE") return "blue";
  if (type === "MULTI") return "purple";
  if (type === "MATCH") return "green";
  return "orange";
}

export function blockTypeTone(type: string): BadgeTone {
  const tones: Record<string, BadgeTone> = {
    heading: "slate",
    text: "blue",
    code: "purple",
    iframe: "cyan",
    image: "pink",
    video: "orange",
    link: "green",
    minitask: "coral",
  };
  return tones[type] || "slate";
}

const chapterAccents: { bar: string; chip: string }[] = [
  { bar: "border-l-scratch-motion", chip: "bg-scratch-motion/10 text-scratch-motion" },
  { bar: "border-l-scratch-control", chip: "bg-scratch-control/10 text-scratch-control" },
  { bar: "border-l-scratch-looks", chip: "bg-scratch-looks/10 text-scratch-looks" },
  { bar: "border-l-scratch-sound", chip: "bg-scratch-sound/10 text-scratch-sound" },
  { bar: "border-l-scratch-operators", chip: "bg-scratch-operators/10 text-scratch-operators" },
  { bar: "border-l-scratch-sensing", chip: "bg-scratch-sensing/15 text-cyan-700" },
];

export function chapterAccent(index: number) {
  return chapterAccents[index % chapterAccents.length];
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
