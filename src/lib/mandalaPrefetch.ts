/**
 * Prefetch silencioso de leituras da mandala (casas por seção e planetas).
 * Dedup por sessão via `inflight`/`done`; falhas são silenciosas (warn only)
 * e nunca quebram a UI — o pior caso é o fetch normal acontecer depois.
 */

const inflight = new Map<string, Promise<any>>();
const done = new Set<string>();

export function takeInflight(key: string): Promise<any> | undefined {
  return inflight.get(key);
}

// Dedup genérico: chamadas simultâneas com a mesma chave compartilham a Promise
// em voo em vez de disparar um segundo request. Não marca `done` — falha libera retry.
export function dedupRequest<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const existing = inflight.get(key);
  if (existing) return existing as Promise<T>;
  const p = fn().finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

interface HouseSectionPrefetchInput {
  houseId: string;
  section: "tropical" | "vedic" | "sintese";
  profile: any;
  userId?: string | null;
  alreadyLoaded: boolean;
  onDone: (reading: any) => void;
}

export function prefetchHouseSection({
  houseId,
  section,
  profile,
  userId,
  alreadyLoaded,
  onDone,
}: HouseSectionPrefetchInput): Promise<any> | undefined {
  const key = `house:${houseId}:${section}`;
  if (alreadyLoaded || done.has(key)) return undefined;

  const existing = inflight.get(key);
  if (existing) return existing;

  const t0 = performance.now();
  const promise = fetch("/api/generate-house-reading", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, houseId, section, userId }),
  })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((result) => {
      const ms = Math.round(performance.now() - t0);
      console.info(`[Prefetch] ${houseId}/${section} → ${ms}ms cached:${!!result?.cached}`);
      if (result?.reading) {
        done.add(key);
        onDone(result.reading);
      }
      return result;
    })
    .catch((err) => {
      console.warn(`[Prefetch] ${houseId}/${section} falhou:`, err?.message || err);
      return undefined;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}
