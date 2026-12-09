import 'server-only';
import { db, tx } from '../db';
import { getProducts } from '../catalog';

export interface StockRow { sku: string; stock?: number; price?: number }

/** Apply rows keyed by variant SKU (stock) or product SKU (price). Returns counts. */
export function applyStockRows(rows: StockRow[], by = 'bas-sync') {
  const products = getProducts({ includeHidden: true });
  const bySku = new Map<string, { productId: string; variantId?: string }>();
  for (const p of products) {
    bySku.set(p.sku, { productId: p.id });
    for (const v of p.variants) bySku.set(v.sku, { productId: p.id, variantId: v.id });
  }
  let updated = 0;
  const unknown: string[] = [];
  tx((d) => {
    for (const r of rows) {
      const hit = bySku.get(String(r.sku).trim());
      if (!hit) {
        unknown.push(r.sku);
        continue;
      }
      const o = (d.productOverrides[hit.productId] ||= {});
      if (r.stock !== undefined && hit.variantId) (o.stock ||= {})[hit.variantId] = Math.max(0, Math.round(r.stock));
      if (r.price !== undefined && !hit.variantId && r.price > 0) o.price = Math.round(r.price);
      o.updatedAt = new Date().toISOString();
      o.updatedBy = by;
      updated++;
    }
  });
  return { updated, unknown };
}

/** Pull from BAS/1C HTTP service. Expected JSON: [{ sku, stock, price }]. */
export async function syncFromBas() {
  const url = process.env.BAS_SYNC_URL;
  const token = process.env.BAS_SYNC_TOKEN;
  if (!url || !token) return { ok: false as const, message: 'BAS_SYNC_URL / BAS_SYNC_TOKEN not set' };
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000), cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = (await res.json()) as StockRow[];
    const r = applyStockRows(rows);
    tx((d) => d.integrationsLog.unshift({ at: new Date().toISOString(), integration: 'bas', ok: true, message: `updated ${r.updated}, unknown ${r.unknown.length}` }));
    return { ok: true as const, ...r };
  } catch (e) {
    tx((d) => d.integrationsLog.unshift({ at: new Date().toISOString(), integration: 'bas', ok: false, message: String(e) }));
    return { ok: false as const, message: String(e) };
  }
}

export const lastSync = () => db().integrationsLog.find((l) => l.integration === 'bas');
