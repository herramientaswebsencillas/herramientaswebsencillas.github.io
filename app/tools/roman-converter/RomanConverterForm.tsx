"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import ErrorMessage from "@/components/ErrorMessage";
import Panel from "@/components/Panel";
import ToolPage from "@/components/ToolPage";
import { MAX_VALUE, MIN_VALUE, RomanError, decimalToRoman, romanToDecimal } from "@/lib/roman";

const errorMessage = (e: unknown) => (e instanceof RomanError ? e.message : "Entrada inválida.");

/* -------------------------------- Página -------------------------------- */

/** `header` y `guide` son la cabecera (ToolHeader) y la guía de uso
    (ToolGuide), que page.tsx renderiza en el servidor para que el catálogo y
    sus textos no lleguen al JavaScript. */
export default function RomanConverterForm({
  header,
  guide,
}: {
  header: ReactNode;
  guide: ReactNode;
}) {
  const [decimalInput, setDecimalInput] = useState("");
  const [romanOutput, setRomanOutput] = useState("");
  const [romanInput, setRomanInput] = useState("");
  const [decimalOutput, setDecimalOutput] = useState("");
  const [romanError, setRomanError] = useState("");
  const [decimalError, setDecimalError] = useState("");

  const convertToRoman = () => {
    try {
      setRomanOutput(decimalToRoman(Number(decimalInput)));
      setRomanError("");
    } catch (e) {
      setRomanOutput("");
      setRomanError(errorMessage(e));
    }
  };

  const convertToDecimal = () => {
    try {
      setDecimalOutput(romanToDecimal(romanInput).toString());
      setDecimalError("");
    } catch (e) {
      setDecimalOutput("");
      setDecimalError(errorMessage(e));
    }
  };

  return (
    <ToolPage header={header} guide={guide} width="5xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Panel
          title={
            <>
              <span className="text-emerald-400 font-mono">123</span> Decimal a Romano
            </>
          }
        >
          <input
            type="text"
            inputMode="numeric"
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-700 font-mono text-sm"
            placeholder="Ej. 1994"
            value={decimalInput}
            onChange={(e) => setDecimalInput(e.target.value)}
          />
          <button
            onClick={convertToRoman}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-indigo-200"
          >
            Convertir
          </button>
          <div className="relative">
            <input
              type="text"
              className="w-full p-4 bg-slate-100 border border-dashed border-slate-300 text-slate-700 rounded-xl font-mono text-sm"
              placeholder="Resultado en números romanos..."
              value={romanOutput}
              readOnly
            />
            {romanOutput && (
              <CopyButton
                text={romanOutput}
                className="absolute top-1/2 -translate-y-1/2 right-2"
              />
            )}
          </div>
          {romanError && <ErrorMessage>{romanError}</ErrorMessage>}
        </Panel>

        <Panel
          title={
            <>
              <span className="text-blue-400 font-mono">MD</span> Romano a Decimal
            </>
          }
        >
          <input
            type="text"
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-slate-700 font-mono text-sm uppercase"
            placeholder="Ej. MCMXCIV"
            value={romanInput}
            onChange={(e) => setRomanInput(e.target.value)}
          />
          <button
            onClick={convertToDecimal}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-blue-200"
          >
            Convertir
          </button>
          <div className="relative">
            <input
              type="text"
              className="w-full p-4 bg-slate-100 border border-dashed border-slate-300 text-slate-700 rounded-xl font-mono text-sm"
              placeholder="Resultado en número decimal..."
              value={decimalOutput}
              readOnly
            />
            {decimalOutput && (
              <CopyButton
                text={decimalOutput}
                className="absolute top-1/2 -translate-y-1/2 right-2"
              />
            )}
          </div>
          {decimalError && <ErrorMessage>{decimalError}</ErrorMessage>}
        </Panel>
      </div>

      <div className="mt-12 text-center text-slate-500 text-sm">
        <p>Herramienta procesada localmente en tu navegador para mayor privacidad.</p>
        <p>
          Rango válido: del {MIN_VALUE} al {MAX_VALUE} (el sistema romano clásico no representa
          números mayores).
        </p>
      </div>
    </ToolPage>
  );
}
