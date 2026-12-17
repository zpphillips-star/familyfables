// Minimal server-only Supabase REST helper (no extra dependency).
// Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY set in Vercel env vars.

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function supabaseConfigured(): boolean {
  return Boolean(url && key);
}

function headers(extra: Record<string, string> = {}) {
  return {
    apikey: key as string,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

export async function insertRow(table: string, row: Record<string, unknown>): Promise<boolean> {
  if (!supabaseConfigured()) return false;
  const res = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: headers({ Prefer: "return=minimal,resolution=ignore-duplicates" }),
    body: JSON.stringify(row),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error(`[supabase] insert into ${table} failed`, res.status, await res.text());
  }
  return res.ok;
}

export async function selectRows<T>(table: string, query: string): Promise<T[]> {
  if (!supabaseConfigured()) return [];
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error(`[supabase] select from ${table} failed`, res.status, await res.text());
    return [];
  }
  return (await res.json()) as T[];
}
