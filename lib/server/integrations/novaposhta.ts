import 'server-only';

const NP = 'https://api.novaposhta.ua/v2.0/json/';
const KYIV_REF = '8d5a980d-391c-11dd-90d9-001a92567626';

async function call<T>(modelName: string, calledMethod: string, methodProperties: Record<string, unknown>): Promise<T[]> {
  const res = await fetch(NP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: process.env.NP_API_KEY, modelName, calledMethod, methodProperties }),
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 3600 },
  });
  const json = (await res.json()) as { success: boolean; data: T[]; errors: string[] };
  if (!json.success) throw new Error(json.errors?.join('; ') || 'Nova Poshta error');
  return json.data;
}

export async function npCities(q: string) {
  const data = await call<{ Addresses: { Present: string; DeliveryCity: string; MainDescription: string; Area: string }[] }>('Address', 'searchSettlements', { CityName: q, Limit: 12, Page: 1 });
  return (data[0]?.Addresses ?? []).map((a) => ({ ref: a.DeliveryCity, name: a.MainDescription, label: a.Present }));
}

export async function npWarehouses(cityRef: string, q: string, kind: 'branch' | 'locker') {
  const data = await call<{ Ref: string; Description: string; Number: string; CategoryOfWarehouse: string }>('Address', 'getWarehouses', { CityRef: cityRef, FindByString: q, Limit: 30, Page: 1 });
  return data
    .filter((w) => (kind === 'locker' ? w.CategoryOfWarehouse === 'Postomat' : w.CategoryOfWarehouse !== 'Postomat'))
    .map((w) => ({ ref: w.Ref, name: w.Description, number: w.Number }));
}

export async function npPrice(cityRef: string, cost: number, kind: 'branch' | 'locker' | 'courier', weightKg = 1) {
  const data = await call<{ Cost: number }>('InternetDocument', 'getDocumentPrice', {
    CitySender: process.env.NP_SENDER_CITY_REF || KYIV_REF,
    CityRecipient: cityRef,
    Weight: weightKg,
    ServiceType: kind === 'courier' ? 'WarehouseDoors' : 'WarehouseWarehouse',
    Cost: Math.max(300, Math.round(cost)),
    CargoType: 'Parcel',
    SeatsAmount: 1,
  });
  return data[0]?.Cost;
}
