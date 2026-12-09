'use client';
/** Tennis ball arcs from the clicked button into the cart icon. */
export function flyToCart(from: HTMLElement | null) {
  if (!from || typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = [...document.querySelectorAll<HTMLElement>('[data-cart-target]')].filter((el) => el.offsetParent !== null);
  const to = targets[0];
  if (!to) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const ball = document.createElement('div');
  ball.className = 'fly-ball';
  document.body.appendChild(ball);
  const sx = a.left + a.width / 2 - 17, sy = a.top + a.height / 2 - 17;
  const ex = b.left + b.width / 2 - 17, ey = b.top + b.height / 2 - 17;
  const peak = Math.min(sy, ey) - 140;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = sx + (ex - sx) * t;
    const y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * peak + t * t * ey;
    const s = 1 - t * 0.55;
    frames.push({ transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${t * 720}deg)`, opacity: t > 0.92 ? 0 : 1 });
  }
  const anim = ball.animate(frames, { duration: 780, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' });
  anim.onfinish = () => {
    ball.remove();
    to.classList.remove('pop');
    void to.offsetWidth;
    to.classList.add('pop');
  };
}
