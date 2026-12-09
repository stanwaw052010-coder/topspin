const S = '/tmp/claude-0/s/803997937044/scratchpad/renders/';
const v = (o={}) => ({ size: [600, 600], passes: 10, ...o });
export const jobs = [
  { out: S + 'u_tee.png', kind: 'garment2', params: { kind: 'polo', color: '#1e4d3a', trim: '#f5f3ec', patch: '#d7f24a' }, view: v() },
  { out: S + 'u_tee2.png', kind: 'garment2', params: { kind: 'tee', color: '#f5f3ec', trim: '#1e4d3a', patch: '#1e4d3a' }, view: v() },
  { out: S + 'u_skirt.png', kind: 'garment2', params: { kind: 'skirt', color: '#f5f3ec', trim: '#1e4d3a' }, view: v() },
  { out: S + 'u_shorts.png', kind: 'garment2', params: { kind: 'shorts', color: '#1c1f1e', trim: '#2a2e2c' }, view: v() },
  { out: S + 'u_hoodie.png', kind: 'garment2', params: { kind: 'hoodie', color: '#2d3a33' }, view: v() },
  { out: S + 'u_cap.png', kind: 'garment2', params: { kind: 'cap', color: '#f5f3ec', trim: '#1e4d3a' }, view: v({tilt: 10}) },
  { out: S + 'u_shoe.png', kind: 'shoe2', params: { upper: '#f5f3ec', accent: '#1e4d3a', sole: '#1e4d3a', accent2: '#d7f24a' }, view: v() },
  { out: S + 'u_bag.png', kind: 'bag2', params: { color: '#1e4d3a', panel: '#1c1f1e', stripe: '#d7f24a' }, view: v({ tilt: 20 }) },
  { out: S + 'u_bp.png', kind: 'bag2', params: { kind: 'backpack', color: '#1c1f1e', panel: '#2a2e2c' }, view: v({ tilt: 15 }) },
  { out: S + 'u_wb.png', kind: 'wristband2', params: { color: '#f5f3ec', stripe: '#1e4d3a' }, view: v({ tilt: 35 }) },
  { out: S + 'u_dress.png', kind: 'garment2', params: { kind: 'dress', color: '#f5f3ec', trim: '#1e4d3a', stripe: '#1e4d3a', stripeY: 25 }, view: v() },
  { out: S + 'u_socks.png', kind: 'garment2', params: { kind: 'socks', color: '#f5f3ec', trim: '#1e4d3a' }, view: v() },
];
