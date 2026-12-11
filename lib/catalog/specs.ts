import type { Dict } from '../i18n';
import type { Locale, Product } from '../types';

export interface SpecRow { key: string; label: string; value: string; hint?: string }

export function specRows(p: Product, d: Dict, locale: Locale): SpecRow[] {
  const s = p.specs;
  const L = d.product.specLabels as Record<string, string>;
  const H = d.product.specHints as Record<string, string>;
  const V = d.product.values as Record<string, string>;
  const uk = locale === 'uk';
  const g = uk ? 'г' : 'g';
  const rows: SpecRow[] = [];
  const add = (key: string, value: string | number | undefined, label?: string) => {
    if (value === undefined || value === '') return;
    rows.push({ key, label: label ?? L[key] ?? key, value: String(value), hint: H[key] });
  };
  switch (p.type) {
    case 'tennis-racket':
    case 'junior-racket':
      add('weight', `${s.weight} ${g}`);
      add('head', `${s.head} in² · ${s.headCm} ${uk ? 'см²' : 'cm²'}`);
      add('balance', `${s.balance} ${uk ? 'см' : 'cm'}`);
      add('length', `${s.length} ${uk ? 'см' : 'cm'}${p.type === 'junior-racket' ? ` · ${Math.round(Number(s.length) / 2.54)}"` : ''}`);
      add('pattern', String(s.pattern).replace('x', '×'));
      add('stiffness', `RA ${s.stiffness}`);
      add('beam', s.beam);
      add('swingweight', s.swingweight);
      add('composition', uk ? 'Графіт' : 'Graphite');
      add('strung', V[String(s.strung)]);
      if (p.ages) add('ages', `${p.ages[0]}–${p.ages[1]} ${V.years}`);
      break;
    case 'padel-racket':
      add('shape', V[String(s.shape)] ?? s.shape);
      add('weight', s.weight);
      add('balance', V[String(s.balance)] ?? s.balance);
      add('core', s.core);
      add('face', s.face);
      add('thickness', s.thickness);
      break;
    case 'string-set':
    case 'string-reel':
      add('material', V[String(s.material)] ?? s.material);
      add('gauge', `${Number(s.gauge).toFixed(2)} mm`);
      add('stringLength', `${s.stringLength} ${uk ? 'м' : 'm'}`);
      add('color', V[String(s.color)] ?? s.color);
      break;
    case 'balls':
    case 'stage-balls':
    case 'padel-balls':
      add('count', `${s.count} ${d.common.pcs}`);
      add('ballSurface', V[String(s.ballSurface)] ?? s.ballSurface);
      if (s.stage) add('stage', V[String(s.stage)]);
      break;
    case 'shoes':
      add('surface', V[String(s.surface)] ?? s.surface);
      add('gender', V[String(s.gender)] ?? s.gender);
      add('shoeWeight', `${s.shoeWeight} ${g}`);
      add('drop', `${s.drop} mm`);
      add('colorName', p.colorName ? p.colorName[locale] : s.colorName);
      break;
    case 'racket-bag':
    case 'backpack':
      add('capacity', `${s.capacity} ${V.rackets}`);
      add('thermo', V[String(s.thermo)]);
      break;
    case 'gift-card':
      add('validity', `${s.validity} ${V.months}`);
      break;
    default:
      if (p.gender) add('gender', V[p.gender]);
      if (s.fabric) add('fabric', uk ? s.fabric : (s.fabricEn ?? s.fabric));
      if (s.count) add('count', `${s.count} ${d.common.pcs}`);
      add('thickness', s.thickness);
      add('volume', s.volume);
      add('size', s.size);
      if (p.colorName) add('colorName', p.colorName[locale]);
  }
  if (p.levels?.length && p.type !== 'junior-racket') add('levels', p.levels.map((l) => d.levels[l]).join(', '));
  return rows;
}
