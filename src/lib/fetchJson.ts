/**
 * fetch JSON com timeout (AbortController) e retry automático.
 * Retenta apenas falhas de rede/timeout e respostas 5xx — erros 4xx
 * (acesso negado, payload inválido) falham imediatamente.
 */

import { resolveApiUrl } from "./apiBase";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

interface FetchJsonOptions {
  timeoutMs?: number;
  retries?: number;
}

export async function fetchJson<T = any>(
  url: string,
  init?: RequestInit,
  { timeoutMs = 60000, retries = 1 }: FetchJsonOptions = {},
): Promise<T> {
  url = resolveApiUrl(url);
  let lastErr: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      if (!res.ok) {
        if (res.status >= 500 && attempt < retries) {
          lastErr = new HttpError(res.status, `HTTP ${res.status}`);
          await new Promise(r => window.setTimeout(r, 800));
          continue;
        }
        throw new HttpError(res.status, `HTTP ${res.status}`);
      }
      return (await res.json()) as T;
    } catch (err: any) {
      if (err instanceof HttpError) throw err;
      lastErr = err;
      if (attempt < retries) {
        await new Promise(r => window.setTimeout(r, 800));
        continue;
      }
      throw err;
    } finally {
      window.clearTimeout(timer);
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error("Falha na requisição.");
}
