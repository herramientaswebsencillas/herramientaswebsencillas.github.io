import type { ReactNode } from "react";

/* Tarjeta con cabecera de color: la sección de una herramienta (p. ej.
   "Texto a Base64" y "Base64 a Texto"). `title` puede llevar un icono o un
   emoji delante del texto. Los colores están escritos completos porque
   Tailwind solo genera las clases que encuentra literales en el código. */
const HEADER_COLORS = {
  slate: "bg-slate-800",
  emerald: "bg-emerald-700",
  blue: "bg-blue-700",
  teal: "bg-teal-700",
  rose: "bg-rose-700",
  indigo: "bg-indigo-700",
} as const;

export default function Panel({
  title,
  color = "slate",
  as: Tag = "div",
  className = "",
  children,
}: {
  title: ReactNode;
  color?: keyof typeof HEADER_COLORS;
  as?: "div" | "section";
  /** Márgenes hacia fuera (mb-8, mt-12…); el interior es igual en todas. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={[
        "bg-surface rounded-2xl shadow-sm border border-slate-200 overflow-hidden",
        className,
      ]
        .join(" ")
        .trim()}
    >
      <div className={`${HEADER_COLORS[color]} p-4`}>
        <h2 className="text-white font-semibold flex items-center gap-2">{title}</h2>
      </div>
      <div className="p-6 space-y-4">{children}</div>
    </Tag>
  );
}
