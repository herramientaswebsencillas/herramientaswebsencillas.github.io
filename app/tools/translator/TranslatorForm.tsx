"use client";
import type { ReactNode } from "react";
import { useState, ChangeEvent } from "react";
import CopyButton from "@/components/CopyButton";
import ErrorMessage from "@/components/ErrorMessage";
import Panel from "@/components/Panel";
import ToolPage from "@/components/ToolPage";
import {
  ExternalServiceError,
  MYMEMORY_QUOTA_MESSAGE,
  fetchJson,
  isAbortError,
  parseMyMemoryTranslation,
} from "@/lib/external";
import { MAX_TRANSLATION_BYTES, byteSize, translationInputError } from "@/lib/translation";
import { useLatestRequest } from "@/lib/useLatestRequest";

const TRANSLATION_ERROR = "Error: No se pudo completar la traducción. Intenta de nuevo.";

const LANGUAGES = [
  { code: "es", label: "Español" },
  { code: "en", label: "Inglés" },
  { code: "fr", label: "Francés" },
  { code: "de", label: "Alemán" },
  { code: "it", label: "Italiano" },
  { code: "pt", label: "Portugués" },
  { code: "nl", label: "Neerlandés" },
  { code: "ru", label: "Ruso" },
  { code: "ja", label: "Japonés" },
  { code: "zh", label: "Chino" },
  { code: "ko", label: "Coreano" },
  { code: "ar", label: "Árabe" },
];

/** `header` y `guide` son la cabecera (ToolHeader) y la guía de uso
    (ToolGuide), que page.tsx renderiza en el servidor para que el catálogo y
    sus textos no lleguen al JavaScript. */
export default function TranslatorForm({ header, guide }: { header: ReactNode; guide: ReactNode }) {
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLang, setSourceLang] = useState("es");
  const [targetLang, setTargetLang] = useState("en");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const nextRequest = useLatestRequest();

  const charCount = sourceText.length;
  const byteCount = byteSize(sourceText);
  const isOverLimit = byteCount > MAX_TRANSLATION_BYTES;
  // Se avisa mientras se escribe, no al pulsar el botón, que queda deshabilitado.
  const inputError = translationInputError(sourceText);

  const handleSourceChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setSourceText(e.target.value);
    setError("");
  };

  // Sin traducción solo se intercambian los idiomas: copiar el resultado vacío
  // al texto original borraba lo que se había escrito.
  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    if (!translatedText) return;
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const translateText = async () => {
    if (!sourceText.trim() || inputError) return;

    setIsLoading(true);
    setError("");
    setTranslatedText("");

    try {
      const translation = await fetchJson(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          sourceText
        )}&langpair=${sourceLang}|${targetLang}`,
        parseMyMemoryTranslation,
        {
          signal: nextRequest(),
          errorMessage: TRANSLATION_ERROR,
          rateLimitMessage: MYMEMORY_QUOTA_MESSAGE,
        }
      );
      setTranslatedText(translation);
    } catch (e) {
      if (isAbortError(e)) return;
      setError(e instanceof ExternalServiceError ? e.message : TRANSLATION_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage header={header} guide={guide} width="5xl">
      {/* Selector de idiomas */}
      <div className="flex items-center justify-center gap-4 mb-6 flex-wrap">
        <select
          value={sourceLang}
          aria-label="Idioma original"
          onChange={(e) => setSourceLang(e.target.value)}
          className="px-4 py-2 bg-surface border border-slate-200 rounded-xl text-slate-700 font-medium shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>

        <button
          onClick={swapLanguages}
          title="Intercambiar idiomas"
          aria-label="Intercambiar idiomas"
          className="p-2 bg-slate-700 hover:bg-slate-600 rounded-full text-white transition-colors"
        >
          ⇄
        </button>

        <select
          value={targetLang}
          aria-label="Idioma de la traducción"
          onChange={(e) => setTargetLang(e.target.value)}
          className="px-4 py-2 bg-surface border border-slate-200 rounded-xl text-slate-700 font-medium shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Panel title="📝 Texto original" color="emerald">
          <textarea
            className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all resize-none text-slate-700 text-sm"
            placeholder="Escribe o pega el texto que deseas traducir..."
            value={sourceText}
            onChange={handleSourceChange}
          />
          <div className="flex items-center justify-between text-xs">
            <span className={isOverLimit ? "text-red-500 font-semibold" : "text-slate-500"}>
              {charCount} caracteres · {byteCount} / {MAX_TRANSLATION_BYTES} bytes
            </span>
          </div>
          <button
            onClick={translateText}
            disabled={isLoading || !sourceText.trim() || !!inputError}
            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors shadow-lg shadow-emerald-100"
          >
            {isLoading ? "Traduciendo..." : "Traducir"}
          </button>
          {(inputError || error) && (
            <ErrorMessage className="text-center">{inputError ?? error}</ErrorMessage>
          )}
        </Panel>

        <Panel title="🌐 Traducción" color="blue">
          <div className="relative">
            <textarea
              className="w-full h-48 p-4 bg-slate-100 border border-dashed border-slate-300 text-slate-700 rounded-xl text-sm resize-none"
              placeholder="La traducción aparecerá aquí..."
              value={translatedText}
              readOnly
            />
            {translatedText && (
              <CopyButton text={translatedText} className="absolute top-2 right-2" />
            )}
          </div>
          <p className="text-sm text-slate-500 italic text-center">
            Traducción automática vía{" "}
            <a
              href="https://mymemory.translated.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline-offset-2 hover:text-blue-600 hover:underline"
            >
              MyMemory API
            </a>{" "}
            · calidad variable. El texto que ingreses se comparte con este servicio, que lo
            conserva: no traduzcas datos personales ni confidenciales.
          </p>
        </Panel>
      </div>
    </ToolPage>
  );
}
