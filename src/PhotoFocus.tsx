import { useState, type ReactNode } from "react";
import { ArrowLeft, Check, ChevronRight, MapPin, Undo2, X } from "lucide-react";

const button = "flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-extrabold disabled:opacity-50";

export function PhotoFocus({ title, where, action, index, completed, done, saving,
  onToggle, onNext, onResults, onExit, onChoose, detail }: {
  title: string; where: string; action: string; index: number; completed: number;
  done: boolean; saving: boolean;
  onToggle: () => void; onNext?: () => void; onResults: () => void; onExit: () => void;
  onChoose: (index: number) => void; detail: ReactNode;
}) {
  const [min, setMin] = useState(false);
  return (
    <section aria-label="Modo foco: navegação entre itens"
      className="fixed inset-x-2 bottom-safe-offset-17 z-40 max-h-[46svh] overflow-y-auto overscroll-contain rounded-[20px] border border-[var(--accent)] bg-[var(--surface)] p-3 shadow-2xl sm:static sm:max-h-none sm:shadow-none lg:max-h-[calc(100svh-170px)]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <button className={button} onClick={onResults} type="button"><ArrowLeft className="h-4 w-4 shrink-0" aria-hidden /> Voltar aos resultados</button>
        <button className={button} type="button" onClick={onExit} aria-label="Sair do foco e voltar ao mapa"><X className="h-4 w-4" aria-hidden /></button>
      </div>
      <button type="button" onClick={() => setMin(!min)} aria-expanded={!min}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg py-1 text-left">
        <span><span className="block text-xs font-extrabold text-[var(--accent)]">INVESTIGUE AS FOTOS</span>
          <span className="block text-base font-black leading-tight">{title}</span></span>
        <span className="shrink-0 text-xs font-bold text-[var(--dim)]">{min ? "Expandir" : "Recolher"}</span>
      </button>
      {!min && <>
        <div className="mt-1 space-y-2 text-sm leading-snug">
          <p><MapPin className="mr-1 inline h-4 w-4 text-[var(--accent)]" aria-hidden /><strong>Onde ir: </strong>{where}</p>
          <p><strong>O que fazer: </strong>{action}</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className={`${button} flex-1 border-[var(--accent)] ${done ? "text-[var(--accent)]" : "bg-[var(--accent)] text-[var(--on-accent)]"}`}
            type="button" onClick={onToggle} disabled={saving}>{done ? <Undo2 className="h-4 w-4 shrink-0" aria-hidden /> : <Check className="h-4 w-4 shrink-0" aria-hidden />}{done ? "Desmarcar pista" : "Marcar pista"}</button>
          {onNext && <button className={`${button} flex-1`} type="button" onClick={onNext}>Próxima pista desta missão <ChevronRight className="h-4 w-4 shrink-0" aria-hidden /></button>}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
          <p aria-live="polite" className="text-xs font-bold text-[var(--dim)]">{completed} de 3 pistas marcadas</p>
          <div role="group" aria-label="Ir para uma das três pistas" className="flex gap-1">
            {[0, 1, 2].map((i) => <button key={i} aria-pressed={i === index} className={`${button} aria-pressed:border-[var(--accent)] aria-pressed:text-[var(--accent)]`} type="button" onClick={() => onChoose(i)}>Foto {i + 1}</button>)}
          </div>
        </div>
        <details className="mt-2"><summary className="cursor-pointer py-2 text-sm font-bold">Ver ficha da missão</summary>{detail}</details>
      </>}
    </section>
  );
}
