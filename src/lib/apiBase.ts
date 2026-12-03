/**
 * Resolução da URL base da API.
 *
 * No WebView nativo (Capacitor) a página roda em `capacitor://localhost`
 * (Android) ou `https://localhost` (iOS) — paths relativos como `/api/...`
 * iriam para o servidor local do Capacitor e receberiam index.html de volta.
 * Aqui, fora da web, toda chamada `/api/*` é reescrita para a origem real.
 */
import { Capacitor } from "@capacitor/core";

const PROD_API_ORIGIN = "https://aquar-ia.app";

export function getApiBase(): string {
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (typeof envUrl === "string" && envUrl.length > 0) {
    return envUrl.replace(/\/+$/, "");
  }
  try {
    if (Capacitor.isNativePlatform()) return PROD_API_ORIGIN;
  } catch {
    // fora de ambiente Capacitor — segue para a checagem de origem
  }
  try {
    if (typeof window !== "undefined" && !/^https?:$/.test(window.location.protocol)) {
      return PROD_API_ORIGIN;
    }
  } catch {
    // sem window (SSR/teste) — usa origem vazia
  }
  return "";
}

/** Prefixa a origem da API em paths `/api*`. Na web (ou fora de /api) retorna como está. */
export function resolveApiUrl(path: string): string {
  const base = getApiBase();
  if (!base || !path.startsWith("/api")) return path;
  return base + path;
}
