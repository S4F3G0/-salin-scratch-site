export default function EmptyState({ text = "Пока нет данных" }: { text?: string }) {
  return <div className="rounded-lg border border-dashed p-8 text-center text-slate-500">{text}</div>;
}
