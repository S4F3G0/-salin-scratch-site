export default function EmptyState({ text = "Пока нет данных" }: { text?: string }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-scratch-events/50 bg-white/60 p-8 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/cat.svg" alt="" className="mx-auto mb-3 h-16 w-16 opacity-80" />
      <div className="text-slate-500">{text}</div>
    </div>
  );
}
