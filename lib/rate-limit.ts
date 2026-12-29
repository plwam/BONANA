// Limiteur de débit en mémoire, sans dépendance externe : suffisant pour
// protéger l'envoi anonyme contre les rafales sur une instance donnée.
// En environnement serverless, chaque instance possède son propre compteur.
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Consomme une unité pour `key` si la fenêtre glissante le permet.
 * Le stockage associe chaque clé à la liste des dates d'envoi conservées.
 */
export function consumeRateLimit(
  store: Map<string, number[]>,
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): RateLimitResult {
  if (limit <= 0) {
    return { allowed: false, remaining: 0, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  const threshold = now - windowMs;
  const hits = (store.get(key) ?? []).filter((timestamp) => timestamp > threshold);

  if (hits.length >= limit) {
    store.set(key, hits);
    const oldest = hits[0] ?? now;
    const waitMs = Math.max(0, oldest + windowMs - now);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil(waitMs / 1000)),
    };
  }

  hits.push(now);
  store.set(key, hits);
  return { allowed: true, remaining: limit - hits.length, retryAfterSeconds: 0 };
}

/** Purge les clés dont toutes les entrées sont expirées pour limiter la mémoire. */
export function pruneRateLimitStore(
  store: Map<string, number[]>,
  windowMs: number,
  now: number = Date.now(),
): void {
  const threshold = now - windowMs;
  for (const [key, hits] of store) {
    if (hits.length === 0 || hits[hits.length - 1] <= threshold) {
      store.delete(key);
    }
  }
}

/** Compteur quotidien global, remis à zéro au changement de jour UTC. */
export interface DailyCounter {
  day: string;
  count: number;
}

export function consumeDailyQuota(
  counter: DailyCounter,
  limit: number,
  day: string,
): { allowed: boolean; remaining: number } {
  if (counter.day !== day) {
    counter.day = day;
    counter.count = 0;
  }
  if (limit <= 0) return { allowed: false, remaining: 0 };
  if (counter.count >= limit) return { allowed: false, remaining: 0 };
  counter.count += 1;
  return { allowed: true, remaining: limit - counter.count };
}
