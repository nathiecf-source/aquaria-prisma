/**
 * Wrapper global de fetch para o WebView nativo (Capacitor).
 *
 * Reescreve apenas chamadas para `/api*` (a API do Cloud Run). Assets locais
 * como `/logo.png`, `/icons/*` e `index.html` continuam sendo servidos pelo
 * servidor local do Capacitor. Na web `getApiBase()` retorna "" e nada muda.
 *
 * Instalar uma única vez, no bootstrap (main.tsx), antes de qualquer fetch.
 */
import { getApiBase } from "./apiBase";

export function installNativeFetch() {
  if (typeof window === "undefined" || typeof window.fetch !== "function") return;
  if ((window.fetch as any).__aquariaPatched) return;

  const original = window.fetch.bind(window);

  window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    try {
      const base = getApiBase();
      if (base) {
        if (typeof input === "string" && input.startsWith("/api")) {
          input = base + input;
        } else if (input instanceof Request) {
          const local = window.location.origin + "/api";
          if (input.url.startsWith(local)) {
            input = new Request(base + input.url.slice(window.location.origin.length), input);
          }
        }
      }
    } catch {
      // falha na reescrita nunca deve impedir a requisição
    }
    return original(input, init);
  }) as typeof fetch;

  (window.fetch as any).__aquariaPatched = true;
}
