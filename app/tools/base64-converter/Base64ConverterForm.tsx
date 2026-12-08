"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import ErrorMessage from "@/components/ErrorMessage";
import Panel from "@/components/Panel";
import ToolPage from "@/components/ToolPage";
import { base64ToText, textToBase64 } from "@/lib/base64";

/** `header` y `guide` son la cabecera (ToolHeader) y la guía de uso
    (ToolGuide), que page.tsx renderiza en el servidor para que el catálogo y
    sus textos no lleguen al JavaScript. */
export default function Base64ConverterForm({
  header,
  guide,
}: {
  header: ReactNode;
  guide: ReactNode;
}) {
  const [textInput, setTextInput] = useState("");
  const [base64Output, setBase64Output] = useState("");
  const [base64Input, setBase64Input] = useState("");
  const [textOutput, setTextOutput] = useState("");
  // Los errores van aparte del resultado: un texto decodificado que contenga
  // "Error" es un resultado válido y debe poder copiarse.
  const [encodeError, setEncodeError] = useState("");
  const [decodeError, setDecodeError] = useState("");

  const encodeToBase64 = () => {
    try {
      setBase64Output(textToBase64(textInput));
      setEncodeError("");
    } catch {
      setBase64Output("");
      setEncodeError("No se pudo codificar el texto.");
    }
  };

  const decodeFromBase64 = () => {
    try {
      setTextOutput(base64ToText(base64Input.trim()));
      setDecodeError("");
    } catch {
      setTextOutput("");
      setDecodeError("El código Base64 no es válido o no corresponde a un texto UTF-8.");
    }
  };

  return (
    <ToolPage header={header} guide={guide} width="5xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Panel
          title={
            <>
              <span className="text-emerald-400">{"<>"}</span> Texto a Base64
            </>
          }
        >
          <textarea
            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-slate-700 font-mono text-sm"
            placeholder="Ingresa el texto normal aquí..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
          />
          <button
            onClick={encodeToBase64}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-indigo-200"
          >
            Codificar
          </button>
          <div className="relative">
            <textarea
              className="w-full h-32 p-4 bg-slate-100 border border-dashed border-slate-300 text-slate-700 rounded-xl font-mono text-sm resize-none"
              placeholder="Resultado en Base64..."
              value={base64Output}
              readOnly
            />
            {base64Output && <CopyButton text={base64Output} className="absolute top-2 right-2" />}
          </div>
          {encodeError && <ErrorMessage>{encodeError}</ErrorMessage>}
        </Panel>

        <Panel
          title={
            <>
              <span className="text-blue-400">{"</>"}</span> Base64 a Texto
            </>
          }
        >
          <textarea
            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none text-slate-700 font-mono text-sm"
            placeholder="Pega el código Base64 aquí..."
            value={base64Input}
            onChange={(e) => setBase64Input(e.target.value)}
          />
          <button
            onClick={decodeFromBase64}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-blue-200"
          >
            Decodificar
          </button>
          <div className="relative">
            <textarea
              className="w-full h-32 p-4 bg-slate-100 border border-dashed border-slate-300 text-slate-700 rounded-xl font-mono text-sm resize-none"
              placeholder="Texto original..."
              value={textOutput}
              readOnly
            />
            {textOutput && <CopyButton text={textOutput} className="absolute top-2 right-2" />}
          </div>
          {decodeError && <ErrorMessage>{decodeError}</ErrorMessage>}
        </Panel>
      </div>

      <div className="mt-12 text-center text-slate-500 text-sm">
        <p>Herramienta procesada localmente en tu navegador para mayor privacidad.</p>
        <p>
          Base64 es codificación, no cifrado. No protege datos sensibles como contraseñas o tokens.
        </p>
      </div>
    </ToolPage>
  );
}
