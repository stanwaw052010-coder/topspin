// Generated wordmark (Unbounded 700 outlines) with ball mark in place of the O.
import type { SVGProps } from 'react';

export const WORDMARK_PATH = 'M30.50 0L30.50-65.90L51.30-65.90L51.30 0L30.50 0ZM1.90-56.60L1.90-75L79.90-75L79.90-56.60L1.90-56.60Z M181.30-75L223.40-75Q232.80-75 239.65-71.80Q246.50-68.60 250.10-62.75Q253.70-56.90 253.70-49.10L253.70-49.10Q253.70-41.40 250.10-35.55Q246.50-29.70 239.65-26.50Q232.80-23.30 223.40-23.30L223.40-23.30L190.90-23.30L190.90-39.90L222.10-39.90Q227.10-39.90 229.90-42.35Q232.70-44.80 232.70-49.10L232.70-49.10Q232.70-53.50 229.90-55.95Q227.10-58.40 222.10-58.40L222.10-58.40L192.70-58.40L202-68L202 0L181.30 0L181.30-75Z M257.30-24.60L257.30-24.60L278.40-24.60Q278.90-21.50 281.30-19.20Q283.70-16.90 287.75-15.65Q291.80-14.40 297.30-14.40L297.30-14.40Q304.90-14.40 309.30-16.35Q313.70-18.30 313.70-22.10L313.70-22.10Q313.70-25 311.20-26.60Q308.70-28.20 301.60-28.90L301.60-28.90L287.60-30.20Q272.10-31.60 265.10-37.25Q258.10-42.90 258.10-52.50L258.10-52.50Q258.10-60.30 262.65-65.70Q267.20-71.10 275.45-73.85Q283.70-76.60 294.70-76.60L294.70-76.60Q305.50-76.60 313.90-73.55Q322.30-70.50 327.25-64.90Q332.20-59.30 332.60-51.90L332.60-51.90L311.60-51.90Q311.20-54.60 309.05-56.55Q306.90-58.50 303.20-59.55Q299.50-60.60 294.30-60.60L294.30-60.60Q287.30-60.60 283.20-58.75Q279.10-56.90 279.10-53.30L279.10-53.30Q279.10-50.70 281.55-49.10Q284-47.50 290.40-46.90L290.40-46.90L305.30-45.40Q316-44.40 322.40-41.95Q328.80-39.50 331.70-35.20Q334.60-30.90 334.60-24.50L334.60-24.50Q334.60-16.60 329.90-10.75Q325.20-4.90 316.70-1.65Q308.20 1.60 296.90 1.60L296.90 1.60Q285.30 1.60 276.45-1.65Q267.60-4.90 262.60-10.85Q257.60-16.80 257.30-24.60Z M343-75L385.10-75Q394.50-75 401.35-71.80Q408.20-68.60 411.80-62.75Q415.40-56.90 415.40-49.10L415.40-49.10Q415.40-41.40 411.80-35.55Q408.20-29.70 401.35-26.50Q394.50-23.30 385.10-23.30L385.10-23.30L352.60-23.30L352.60-39.90L383.80-39.90Q388.80-39.90 391.60-42.35Q394.40-44.80 394.40-49.10L394.40-49.10Q394.40-53.50 391.60-55.95Q388.80-58.40 383.80-58.40L383.80-58.40L354.40-58.40L363.70-68L363.70 0L343 0L343-75Z M422.40 0L422.40-75L443.10-75L443.10 0L422.40 0Z M481.90-75L524.60-14.50L518.20-13.20L518.20-75L538.30-75L538.30 0L512.20 0L468.90-61.70L475.20-63L475.20 0L455.10 0L455.10-75L481.90-75Z';
export const BALL = { cx: 128.1, cy: -37.5, r: 38.5 };

export function Logo({ ballColor = 'var(--color-ball)', seamColor = 'var(--color-court)', className, title = 'TOPSPIN', ...rest }: { ballColor?: string; seamColor?: string; title?: string } & SVGProps<SVGSVGElement>) {
  const { cx, cy, r } = BALL;
  return (
    <svg viewBox="0 -77 548 79" fill="currentColor" role="img" aria-label={title} className={className} {...rest}>
      <path d={WORDMARK_PATH} />
      <g className="logo-ball" style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' }}>
        <circle cx={cx} cy={cy} r={r} fill={ballColor} />
        <path d={`M${cx - r * 0.86} ${cy - r * 0.5} C${cx - r * 0.25} ${cy - r * 0.3} ${cx - r * 0.25} ${cy + r * 0.3} ${cx - r * 0.86} ${cy + r * 0.5}`} fill="none" stroke={seamColor} strokeWidth={6.5} strokeLinecap="round" />
        <path d={`M${cx + r * 0.86} ${cy - r * 0.5} C${cx + r * 0.25} ${cy - r * 0.3} ${cx + r * 0.25} ${cy + r * 0.3} ${cx + r * 0.86} ${cy + r * 0.5}`} fill="none" stroke={seamColor} strokeWidth={6.5} strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Standalone ball mark (favicon, avatars, loaders). */
export function BallMark({ ballColor = 'var(--color-ball)', seamColor = 'var(--color-court)', className, ...rest }: { ballColor?: string; seamColor?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" {...rest}>
      <circle cx="24" cy="24" r="22" fill={ballColor} />
      <path d="M5 13.5C13 16 13 32 5 34.5M43 13.5C35 16 35 32 43 34.5" fill="none" stroke={seamColor} strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  );
}
