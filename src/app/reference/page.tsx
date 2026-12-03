import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import Markdown from "@/components/Markdown";
import { chapterAccent } from "@/lib/utils";

export const dynamic = "force-dynamic";

const glossary = [
  ["Алгоритм", "Точная последовательность действий для решения задачи"],
  ["Спрайт", "Персонаж или объект на сцене"],
  ["Скрипт", "Набор блоков, собранных в программу"],
  ["Костюм", "Вариант внешности спрайта"],
  ["Сцена", "Рабочая область проекта с фоном и спрайтами"],
  ["Переменная", "Именованная ячейка для хранения значения"],
  ["Список", "Упорядоченный набор значений"],
  ["Клон", "Копия спрайта, управляемая отдельным скриптом"],
  ["Событие", "Сигнал, запускающий скрипт"],
  ["Сообщение", "Сигнал между спрайтами для синхронизации"],
  ["Процедура (свой блок)", "Именованная последовательность команд"],
];

const faq = [
  ["Где работать со Scratch?", "Онлайн на scratch.mit.edu или офлайн в Scratch Desktop."],
  ["Как сохранить проект?", "Файл → Сохранить на компьютере, формат .sb3."],
  ["Как опубликовать проект?", "Нажмите «Поделиться» в редакторе и заполните описание."],
  ["Какие файлы можно сдавать?", ".sb3, скриншоты, видео, PDF — до 25 МБ на файл."],
];

export default function ReferencePage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Справочник" description="Глоссарий, FAQ и полезные ссылки." />

      <Card>
        <h2 className="mb-4 text-lg font-semibold">Глоссарий</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {glossary.map(([term, definition], index) => {
            const accent = chapterAccent(index);
            return (
              <div key={term} className={`rounded-lg border border-l-4 bg-slate-50/60 p-3 ${accent.bar}`}>
                <div className="font-medium text-slate-800">{term}</div>
                <div className="text-sm text-slate-600">{definition}</div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-semibold">Частые вопросы</h2>
        <div className="space-y-3">
          {faq.map(([question, answer], index) => {
            const accent = chapterAccent(index + 2);
            return (
              <div key={question} className={`rounded-lg border-l-4 bg-slate-50/60 p-3 ${accent.bar}`}>
                <div className="font-medium">{question}</div>
                <Markdown>{answer}</Markdown>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-semibold">Полезные ссылки</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li><a className="font-medium text-scratch-motion hover:underline" href="https://scratch.mit.edu" target="_blank" rel="noreferrer">scratch.mit.edu</a> — официальный сайт Scratch</li>
          <li><a className="font-medium text-scratch-motion hover:underline" href="https://scratch-ru.info" target="_blank" rel="noreferrer">scratch-ru.info</a> — русскоязычное сообщество</li>
        </ul>
      </Card>
    </div>
  );
}
