import type { SVGProps } from 'react';

/** TOPSPIN line icon set — 24px grid, 1.6 stroke, round caps. */
const paths = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>,
  bag: <><path d="M5 8.5h14l-1 11.5H6L5 8.5z" /><path d="M9 8.5V7a3 3 0 016 0v1.5" /></>,
  heart: <path d="M12 20s-7.5-4.4-7.5-10.2A4.3 4.3 0 0112 7.2a4.3 4.3 0 017.5 2.6C19.5 15.6 12 20 12 20z" />,
  heartFill: <path d="M12 20s-7.5-4.4-7.5-10.2A4.3 4.3 0 0112 7.2a4.3 4.3 0 017.5 2.6C19.5 15.6 12 20 12 20z" fill="currentColor" />,
  user: <><circle cx="12" cy="8.5" r="3.7" /><path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" /></>,
  compare: <><path d="M7 4v16M17 4v16" /><path d="M4 8h6M14 15h6" /><circle cx="7" cy="8" r="2.2" /><circle cx="17" cy="15" r="2.2" /></>,
  menu: <><path d="M4 8.5h16M4 15.5h11" /></>,
  close: <><path d="M6 6l12 12M18 6L6 18" /></>,
  arrowRight: <><path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5" /></>,
  arrowLeft: <><path d="M19.5 12h-15M10 6.5L4.5 12l5.5 5.5" /></>,
  arrowUpRight: <><path d="M7 17L17 7M8.5 7H17v8.5" /></>,
  chevronDown: <path d="M6 9.5l6 6 6-6" />,
  chevronRight: <path d="M9.5 6l6 6-6 6" />,
  chevronLeft: <path d="M14.5 6l-6 6 6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.2L19 7.5" />,
  star: <path d="M12 3.8l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.4l-5.1 2.8 1.1-5.6-4.2-3.9 5.7-.7L12 3.8z" />,
  starFill: <path d="M12 3.8l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.4l-5.1 2.8 1.1-5.6-4.2-3.9 5.7-.7L12 3.8z" fill="currentColor" />,
  filter: <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>,
  sort: <><path d="M8 5v14M8 19l-3-3M8 19l3-3M16 19V5M16 5l-3 3M16 5l3 3" /></>,
  phone: <path d="M6.5 4h3l1.5 4-2 1.3a9.5 9.5 0 005.7 5.7L16 13l4 1.5v3A2 2 0 0118 19.5 15.5 15.5 0 014.5 6 2 2 0 016.5 4z" />,
  pin: <><path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0113 0C18.5 14.8 12 21 12 21z" /><circle cx="12" cy="9.8" r="2.3" /></>,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>,
  truck: <><path d="M3 6.5h10.5v9.5H3zM13.5 10h4l3 3.2v2.8h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  shield: <><path d="M12 3.5l7 2.7v5.3c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6.2l7-2.7z" /><path d="M8.8 12l2.2 2.2 4.3-4.4" /></>,
  refresh: <><path d="M19 8a7.5 7.5 0 00-13.4-1.3M5 4v3h3M5 16a7.5 7.5 0 0013.4 1.3M19 20v-3h-3" /></>,
  card: <><rect x="3.5" y="6" width="17" height="12" rx="2" /><path d="M3.5 10h17M7 14.5h3" /></>,
  gift: <><rect x="4" y="9" width="16" height="11" rx="1" /><path d="M3 9h18v3H3zM12 9v11" /><path d="M12 9c-1.5-3.5-5-3.8-5-1.5S10 9 12 9zM12 9c1.5-3.5 5-3.8 5-1.5S14 9 12 9z" /></>,
  telegram: <path d="M20.5 4.5L3.6 11.1c-.8.3-.8 1.4.1 1.6l4.2 1.3 1.6 5c.2.7 1.1.9 1.6.4l2.4-2.3 4.4 3.2c.6.4 1.4.1 1.6-.6l2.9-13.2c.2-.9-.7-1.6-1.9-1zM8 14l9-6.4-6.6 7.5" />,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><circle cx="16.8" cy="7.2" r="0.6" fill="currentColor" /></>,
  viber: <><path d="M12 3.5c4.7 0 8 2.5 8 7.5s-3.3 7.3-8 7.3c-.8 0-1.6-.1-2.3-.2L6 20.5v-3.4c-1.5-1.4-2-3.4-2-6.1 0-5 3.3-7.5 8-7.5z" /><path d="M9.6 8.5c.4 2.8 2.7 5.2 5.4 5.6l.8-1.2-1.6-1-.8.6c-.9-.4-1.6-1.1-2-2l.6-.8-1-1.6-1.4.4z" /></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></>,
  racket: <><ellipse cx="13.5" cy="9" rx="5.5" ry="6.3" transform="rotate(35 13.5 9)" /><path d="M9.9 13.6L4 20" /><path d="M10.5 6.5l6 5M12.8 4.6l5 4.4M9.2 9l5 4.3" opacity=".55" /></>,
  ball: <><circle cx="12" cy="12" r="8" /><path d="M5.6 7.2c3.2 1.2 4.8 3.4 4.8 4.8s-1.6 3.6-4.8 4.8M18.4 7.2c-3.2 1.2-4.8 3.4-4.8 4.8s1.6 3.6 4.8 4.8" /></>,
  strings: <><rect x="5" y="4" width="14" height="16" rx="7" /><path d="M9 4.6v14.8M12 4v16M15 4.6v14.8M5.3 9h13.4M5 12h14M5.3 15h13.4" opacity=".7" /></>,
  shoe: <path d="M3.5 16.5V9.8c0-.6.6-1 1.1-.8l2.6 1.1 2.6-2.3c.4-.3.9-.3 1.2.1l1.8 2.3 5.5 2.1c1.5.6 2.2 1.6 2.2 3v1.2c0 .6-.4 1-1 1h-15c-.6 0-1-.4-1-1zM3.5 14.5h17" />,
  shirt: <path d="M8.5 4.5L4 7l1.8 3.8 1.9-.9V19.5h8.6V9.9l1.9.9L20 7l-4.5-2.5c-.5 1.6-1.9 2.6-3.5 2.6S9 6.1 8.5 4.5z" />,
  backpack: <><path d="M7 8.5a5 5 0 0110 0v11H7z" /><path d="M9.5 4.5h5M7 13h10M10 13v2.5h4V13" /></>,
  grip: <><rect x="8.5" y="3.5" width="7" height="17" rx="2" /><path d="M8.5 7l7 2.5M8.5 11l7 2.5M8.5 15l7 2.5" /></>,
  padel: <><path d="M12 3.5c3.9 0 6.5 2.7 6.5 6.4 0 3.4-2.5 6-5 6.6V20.5h-3v-4c-2.5-.6-5-3.2-5-6.6 0-3.7 2.6-6.4 6.5-6.4z" /><circle cx="10" cy="8.5" r=".6" fill="currentColor" /><circle cx="14" cy="8.5" r=".6" fill="currentColor" /><circle cx="12" cy="11" r=".6" fill="currentColor" /></>,
  kids: <><circle cx="12" cy="6.5" r="2.8" /><path d="M7.5 20v-4.5a4.5 4.5 0 019 0V20M4.5 12.5l3.5 1.5M19.5 12.5L16 14" /></>,
  tag: <><path d="M3.5 12.3V4.5a1 1 0 011-1h7.8l8.2 8.2a1 1 0 010 1.4l-7.4 7.4a1 1 0 01-1.4 0l-8.2-8.2z" /><circle cx="8" cy="8" r="1.5" /></>,
  wrench: <path d="M14.7 6.3a4 4 0 015 5L18 13l-1.5-.4L9 20.1a1.8 1.8 0 01-2.6 0l-.5-.5a1.8 1.8 0 010-2.6L13.4 9.5 13 8z" />,
  tension: <><path d="M4 12h16" /><path d="M7 8l-3 4 3 4M17 8l3 4-3 4" /><circle cx="12" cy="12" r="2" /></>,
  calendar: <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.8v.2" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.3 3.4 8.5S14.4 18.1 12 20.5C9.6 18.1 8.6 15.2 8.6 12S9.6 5.9 12 3.5z" /></>,
  logout: <><path d="M14 4.5H6.5a1 1 0 00-1 1v13a1 1 0 001 1H14M10.5 12H20M16.5 8.5L20 12l-3.5 3.5" /></>,
  trash: <><path d="M5 7h14M9.5 7V5h5v2M7 7l.8 12.5h8.4L17 7" /></>,
  eye: <><path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z" /><circle cx="12" cy="12" r="2.8" /></>,
  zoom: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2M11 8.3v5.4M8.3 11h5.4" /></>,
  bolt: <path d="M13 3.5L5.5 13.5H11l-1 7 7.5-10H12l1-7z" />,
  medal: <><circle cx="12" cy="14.5" r="5" /><path d="M8.5 3.5l2.5 6M15.5 3.5l-2.5 6M12 12.5v4" /></>,
  sparkle: <path d="M12 4l1.6 4.6L18 10l-4.4 1.4L12 16l-1.6-4.6L6 10l4.4-1.4L12 4zM18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z" />,
  dashboard: <><rect x="4" y="4" width="7" height="8" rx="1.2" /><rect x="13" y="4" width="7" height="5" rx="1.2" /><rect x="4" y="14" width="7" height="6" rx="1.2" /><rect x="13" y="11" width="7" height="9" rx="1.2" /></>,
  box: <><path d="M4 7.5l8-4 8 4v9l-8 4-8-4z" /><path d="M4 7.5l8 4 8-4M12 11.5v9" /></>,
  list: <path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.5M4.5 12h.5M4.5 17.5h.5" />,
  percent: <><path d="M18 6L6 18" /><circle cx="7.5" cy="7.5" r="2.5" /><circle cx="16.5" cy="16.5" r="2.5" /></>,
  image: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M20.5 15.5l-4.5-4.5-8 8" /></>,
  doc: <><path d="M6.5 3.5h7l4 4v13h-11z" /><path d="M13.5 3.5v4h4M9 12h6M9 15.5h6" /></>,
  chat: <path d="M4.5 6a2 2 0 012-2h11a2 2 0 012 2v8.5a2 2 0 01-2 2h-6.5l-4.5 3.5v-3.5h0a2 2 0 01-2-2z" />,
  bell: <><path d="M6.5 16.5V11a5.5 5.5 0 0111 0v5.5l1.5 1.5h-14z" /><path d="M10 20h4" /></>,
  users: <><circle cx="9" cy="9" r="3.2" /><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8M15 6a3 3 0 010 6M17.5 14.6c1.6.6 2.7 2.1 3 4.4" /></>,
  plug: <><path d="M9 3.5v4M15 3.5v4M6.5 7.5h11v3a5.5 5.5 0 01-11 0zM12 16v4.5" /></>,
  upload: <><path d="M12 15.5V4.5M7.5 9L12 4.5 16.5 9M4.5 15v4.5h15V15" /></>,
  external: <><path d="M14 4.5h5.5V10M19.5 4.5L11 13M17 14v5.5H4.5V7H10" /></>,
  edit: <><path d="M14.5 5.5l4 4M4.5 19.5l1-4.5L15.8 4.7a1.8 1.8 0 012.5 0l1 1a1.8 1.8 0 010 2.5L9 18.5z" /></>,
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 22, strokeWidth = 1.6, className, ...rest }: { name: IconName; size?: number; strokeWidth?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}

export const iconNames = Object.keys(paths) as IconName[];
