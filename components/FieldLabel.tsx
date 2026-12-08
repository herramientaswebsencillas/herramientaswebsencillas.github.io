import type { ReactNode } from "react";

/* Etiqueta de un campo de formulario. Cada campo necesita una etiqueta
   asociada con htmlFor (lo comprueba axe en las pruebas E2E), y el gris
   slate-500 es el más claro que pasa el contraste sobre fondo claro. */
export default function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-bold text-slate-500 uppercase mb-1">
      {children}
    </label>
  );
}
