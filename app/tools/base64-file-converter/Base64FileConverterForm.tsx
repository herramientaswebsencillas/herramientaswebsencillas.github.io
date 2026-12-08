"use client";
import type { ReactNode } from "react";
import { useState, ChangeEvent } from "react";
import CopyButton from "@/components/CopyButton";
import ErrorMessage from "@/components/ErrorMessage";
import Panel from "@/components/Panel";
import ToolPage from "@/components/ToolPage";
import {
  FileToolError,
  MAX_BASE64_FILE_BYTES,
  assertMaxSize,
  decodeBase64File,
  downloadBlob,
  formatBytes,
} from "@/lib/files";

/** `header` y `guide` son la cabecera (ToolHeader) y la guía de uso
    (ToolGuide), que page.tsx renderiza en el servidor para que el catálogo y
    sus textos no lleguen al JavaScript. */
export default function Base64FileConverterForm({
  header,
  guide,
}: {
  header: ReactNode;
  guide: ReactNode;
}) {
  const [base64Output, setBase64Output] = useState("");
  const [base64Input, setBase64Input] = useState("");
  const [fileName, setFileName] = useState("archivo_descargado");
  const [uploadError, setUploadError] = useState("");
  const [decodeError, setDecodeError] = useState("");

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setBase64Output("");
    try {
      assertMaxSize([file], MAX_BASE64_FILE_BYTES);
    } catch (error) {
      e.target.value = "";
      setUploadError(
        error instanceof FileToolError ? error.message : "No se pudo leer el archivo."
      );
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result as string;
      setBase64Output(result);
    };

    reader.onerror = () => {
      setUploadError("No se pudo leer el archivo.");
    };

    reader.readAsDataURL(file);
  };

  const downloadFileFromBase64 = () => {
    setDecodeError("");
    try {
      const { bytes, mimeType } = decodeBase64File(base64Input);
      downloadBlob(new Blob([bytes], { type: mimeType }), fileName || "archivo_recuperado");
    } catch (error) {
      setDecodeError(
        error instanceof FileToolError
          ? error.message
          : "El código Base64 no es válido o no tiene el formato correcto."
      );
    }
  };

  return (
    <ToolPage header={header} guide={guide} width="5xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Panel title="📁 Archivo a Base64" color="emerald">
          <input
            type="file"
            onChange={handleFileUpload}
            aria-label="Archivo a convertir"
            className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
          />
          <p className="text-xs text-slate-500">
            Máximo {formatBytes(MAX_BASE64_FILE_BYTES)} por archivo.
          </p>
          {uploadError && <ErrorMessage>{uploadError}</ErrorMessage>}
          <div className="relative">
            <textarea
              className="w-full h-48 p-4 bg-slate-100 border border-dashed border-slate-300 text-slate-700 rounded-xl font-mono text-xs resize-none"
              placeholder="El resultado Base64 aparecerá aquí..."
              value={base64Output}
              readOnly
            />
            {base64Output && <CopyButton text={base64Output} className="absolute top-2 right-2" />}
          </div>
        </Panel>

        <Panel title="🔗 Base64 a Archivo" color="blue">
          <textarea
            className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none text-slate-700 font-mono text-xs"
            placeholder="Pega el código Base64 (incluyendo 'data:image/...;base64,')"
            value={base64Input}
            onChange={(e) => {
              setBase64Input(e.target.value);
              setDecodeError("");
            }}
          />
          {decodeError && <ErrorMessage>{decodeError}</ErrorMessage>}
          <button
            onClick={downloadFileFromBase64}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-blue-200"
          >
            Descargar Archivo Reconstruido
          </button>
          <p className="text-xs text-slate-500 italic text-center">
            Nota: incluye la cabecera &quot;data:tipo/subtipo;base64,&quot; para que el archivo
            conserve su tipo.
          </p>
        </Panel>
      </div>
    </ToolPage>
  );
}
