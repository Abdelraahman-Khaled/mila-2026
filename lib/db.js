import postgres from 'postgres';

// One pool per process. In dev, Next hot-reloads modules, so the pool is kept
// on globalThis to avoid opening a new set of connections on every edit.
//
// prepare:false keeps this compatible with transaction-mode poolers
// (Neon "-pooler" URLs, Supabase, PgBouncer on a cPanel/VPS box).
export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  globalThis.__milaSql ??= postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX || 5),
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 15,
    onnotice: () => {},
  });
  return globalThis.__milaSql;
}

export async function closeSql() {
  if (globalThis.__milaSql) {
    await globalThis.__milaSql.end({ timeout: 5 });
    globalThis.__milaSql = undefined;
  }
}
