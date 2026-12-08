"use client";

import { copyLabel, useCopy } from "@/lib/useCopy";

/* Botón "Copiar" que va sobre un resultado (un <textarea> o un <input> de
   solo lectura). Cada botón lleva su propio useCopy, así que dos botones de la
   misma herramienta no se pisan la etiqueta. `className` lo coloca: por
   ejemplo "absolute top-2 right-2" dentro de un contenedor relative. */
export default function CopyButton({ text, className = "" }: { text: string; className?: string }) {
  const { copy, statusOf } = useCopy();

  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={[
        "p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs text-white transition-colors",
        className,
      ]
        .join(" ")
        .trim()}
    >
      {copyLabel(statusOf())}
    </button>
  );
}
