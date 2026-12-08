import type { ReactNode } from "react";

/* Estructura común de las herramientas: fondo, márgenes, cabecera
   (ToolHeader), contenido con su ancho máximo y guía de uso (ToolGuide).
   `header` y `guide` llegan ya renderizados desde page.tsx, en el servidor,
   así que este componente no importa el catálogo y se puede usar desde un
   formulario "use client".

   La cabecera va fuera del contenedor del contenido para que mida lo mismo en
   todas las herramientas, aunque el contenido sea más estrecho. Las clases
   están escritas completas porque Tailwind solo genera las que encuentra
   literales en el código. */
const WIDTHS = {
  md: "max-w-md",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
} as const;

/* `tone="dark"` es para las herramientas de fondo oscuro; su ToolHeader y su
   ToolGuide llevan el mismo tono desde page.tsx. */
const TONES = {
  light: "bg-slate-50",
  dark: "bg-slate-950 text-slate-200",
} as const;

export default function ToolPage({
  header,
  guide,
  width,
  tone = "light",
  children,
}: {
  header: ReactNode;
  guide: ReactNode;
  width: keyof typeof WIDTHS;
  tone?: keyof typeof TONES;
  children: ReactNode;
}) {
  return (
    <main className={`min-h-screen px-4 py-12 md:px-8 ${TONES[tone]}`}>
      {header}
      <div className={`${WIDTHS[width]} mx-auto`}>{children}</div>
      {guide}
    </main>
  );
}
