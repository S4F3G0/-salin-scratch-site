export default function Footer() {
  return (
    <footer className="mt-14 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-slate-300">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm">
        <div>
          <div className="font-semibold text-white">Scratch.Учеба</div>
          <div className="mt-1">Учебный портал по Scratch 3.0 · материалы для дополнительного образования школьников</div>
        </div>
        <div className="flex gap-2" aria-hidden>
          <span className="h-3 w-3 rounded-full bg-scratch-motion" />
          <span className="h-3 w-3 rounded-full bg-scratch-control" />
          <span className="h-3 w-3 rounded-full bg-scratch-looks" />
          <span className="h-3 w-3 rounded-full bg-scratch-sound" />
          <span className="h-3 w-3 rounded-full bg-scratch-operators" />
          <span className="h-3 w-3 rounded-full bg-scratch-events" />
        </div>
      </div>
    </footer>
  );
}
