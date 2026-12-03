/**
 * Cache persistente em localStorage com envelope versionado e expiração.
 * Usado para stale-while-revalidate nas seções pesadas (Ciclos Ativos,
 * Minha Evolução): exibe o último dado conhecido instantaneamente enquanto
 * a rede revalida em background.
 */

const PREFIX = "aquaria:cache:";

interface CacheEnvelope<T> {
  v: T;
  expiresAt: number | null;
}

export function getPersisted<T>(key: string): { data: T; stale: boolean } | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const envelope = JSON.parse(raw) as CacheEnvelope<T>;
    if (envelope == null || typeof envelope !== "object" || !("v" in envelope)) return null;
    const stale = envelope.expiresAt != null && Date.now() >= envelope.expiresAt;
    return { data: envelope.v, stale };
  } catch {
    return null;
  }
}

export function setPersisted<T>(key: string, value: T, expiresAt?: number | Date | null): void {
  try {
    const envelope: CacheEnvelope<T> = {
      v: value,
      expiresAt: expiresAt == null ? null : new Date(expiresAt).getTime(),
    };
    localStorage.setItem(PREFIX + key, JSON.stringify(envelope));
  } catch {
    // Quota/cheio ou modo privado — cache é best-effort.
  }
}

export function removePersisted(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}
