export function Stars({ value, size = 16, className = '' }: { value: number; size?: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const star = 'M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.5l6.1-.7L12 3.2z';
  const row = (fill: string) => (
    <svg width={size * 5 + 8} height={size} viewBox={`0 0 ${24 * 5 + 12} 24`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={star} transform={`translate(${i * 27} 0)`} fill={fill} />
      ))}
    </svg>
  );
  return (
    <span className={`relative inline-block align-middle leading-none ${className}`} role="img" aria-label={`${value.toFixed(1)} / 5`}>
      <span className="block text-milk-300">{row('currentColor')}</span>
      <span className="absolute inset-0 overflow-hidden text-graphite" style={{ width: `${pct}%` }}>
        {row('currentColor')}
      </span>
    </span>
  );
}
