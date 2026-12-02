/**
 * The repair report asks every engine twice: run 2 uses the `<id>_run2` aliases (geox_repair preset),
 * so its answers get their own folders and the pipeline sees 8 bots. Scores and report tables group
 * them back under the base engine: 4 engines, each counted over both runs.
 */
export const RUN2_SUFFIX = '_run2';

export const baseEngineId = (id: string): string => (id.endsWith(RUN2_SUFFIX) ? id.slice(0, -RUN2_SUFFIX.length) : id);

// "Diana Pitei" was named in run 1 and run 2: mentions add up, an appearance order is the mean of the runs
// that named her, percentages and influence are the mean of all the engine's runs (a run without her counts
// as 0), excerpts are kept from both.
function mergeByModel(key: string, map: Record<string, any>, runs: Map<string, number>): Record<string, any> {
  const groups = new Map<string, any[]>();
  for (const [id, value] of Object.entries(map)) {
    const base = baseEngineId(id);
    groups.set(base, [...(groups.get(base) ?? []), value]);
  }
  const order = /order/i.test(key);
  const share = /percent|influence/i.test(key);
  const out: Record<string, any> = {};
  for (const [base, values] of groups) {
    const sum = values.reduce((a, b) => a + (Number(b) || 0), 0);
    if (values.every(Array.isArray)) out[base] = values.flat();
    else if (order) {
      const present = values.map(Number).filter(n => Number.isFinite(n) && n > 0);
      out[base] = present.length ? present.reduce((a, b) => a + b, 0) / present.length : 0;
    } else if (share) out[base] = sum / Math.max(runs.get(base) ?? 1, values.length);
    else out[base] = sum;
  }
  return out;
}

function mergeItem(item: any, runs: Map<string, number>): any {
  if (!item || typeof item !== 'object') return item;
  const out: any = { ...item };
  for (const [key, value] of Object.entries(item)) {
    if (key.endsWith('ByModel') && value && typeof value === 'object' && !Array.isArray(value)) out[key] = mergeByModel(key, value as Record<string, any>, runs);
  }
  if (Array.isArray(item.sources)) {
    out.sources = item.sources.map((s: any) => (s && typeof s === 'object' && typeof s.bots === 'string'
      ? { ...s, bots: [...new Set(s.bots.split(',').map((b: string) => baseEngineId(b.trim())).filter(Boolean))].join(',') }
      : s));
  }
  if (typeof item.bots === 'string') out.bots = [...new Set(item.bots.split(',').map((b: string) => baseEngineId(b.trim())).filter(Boolean))].join(',');
  return out;
}

/** Same data with run-2 bots folded into their base engine. Data without `_run2` bots comes back as it was. */
export function mergeRuns<T extends Record<string, any>>(data: T): T {
  const bots: any[] = Array.isArray(data?.bots) ? data.bots : [];
  if (!bots.some(b => String(b?.id ?? '').endsWith(RUN2_SUFFIX))) return data;
  // How many runs each engine has in this data: the denominator of a mean share.
  const runs = new Map<string, number>();
  for (const b of bots) runs.set(baseEngineId(String(b.id)), (runs.get(baseEngineId(String(b.id))) ?? 0) + 1);
  const seen = new Set<string>();
  const merged = bots.flatMap(b => {
    const id = baseEngineId(String(b.id));
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ ...b, id, name: String(b.name ?? id).replace(/, run 2$/, '') }];
  });
  const list = (v: any) => (Array.isArray(v) ? v.map(item => mergeItem(item, runs)) : v);
  return { ...data, bots: merged, brands: list(data.brands), links: list(data.links), linkDomains: list(data.linkDomains) };
}
