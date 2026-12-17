import { $, $$, reduced, root } from './utils';

export function initStory() {
  const sec = $('.story') as HTMLElement | null;
  if (!sec) return;
  const line = $('.story__line', sec) as HTMLElement;
  const list = $('.story__list', sec) as HTMLElement;
  const chs = $$<HTMLElement>('.ch', list);
  const N = chs.length;
  const cols = $$<HTMLElement>('.dg__c', sec);
  const when = $('.story__when', sec) as HTMLElement;
  const count = $('.story__count', sec) as HTMLElement;
  const rail = $('.story__rail', sec) as HTMLElement;
  const cv = $<HTMLCanvasElement>('.story__bg', sec);
  if (!cv) return;
  const ctx = cv.getContext('2d')!;

  let shownYear = '';
  let shown = -1;
  const setYear = (y: string) => {
    if (y === shownYear) return;
    shownYear = y;
    String(y)
      .split('')
      .forEach((d, k) => cols[k] && cols[k].style.setProperty('--d', d));
  };
  const show = (i: number) => {
    if (i === shown) return;
    shown = i;
    chs.forEach((c, k) => c.classList.toggle('on', k === i));
    setYear(chs[i].dataset.y || '2026');
    when.textContent = chs[i].dataset.when || '';
    count.textContent = String(i + 1).padStart(2, '0');
    sec.classList.toggle('is-now', i === 0);
    sec.dataset.ch = String(i);
  };

  let W = 0;
  let H = 0;
  let dpr = 1;
  let rgb = '26,24,24';
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
  };
  const readRgb = () => {
    rgb = (getComputedStyle(root).getPropertyValue('--fg-rgb') || '26,24,24').trim();
  };
  new MutationObserver(readRgb).observe(root, { attributes: true, attributeFilter: ['data-mode'] });

  const RINGS = 16;
  const GAP = 340;
  const FOCAL = 520;
  const R = 620;
  const TICKS = 60;
  const dust = Array.from({ length: 70 }, () => ({
    a: Math.random() * Math.PI * 2,
    r: 120 + Math.random() * 760,
    z: Math.random() * RINGS * GAP,
    s: 0.6 + Math.random() * 1.4,
  }));

  function tunnel(p: number, t: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx = W * 0.5;
    const cy = H * 0.55;
    const k = Math.min(W, H) / 900;
    const camZ = p * (N - 1) * GAP * 1.6 + t * 18;
    const spin = -p * Math.PI * 1.5 - t * 0.02;
    const len = RINGS * GAP;
    ctx.lineCap = 'round';
    for (let i = 0; i < RINGS; i++) {
      const z = (((i * GAP - camZ) % len) + len) % len + 60;
      const s = (FOCAL / z) * k;
      const fog = Math.min(1, Math.max(0, (z - 260) / 1100)) * Math.max(0, 1 - z / len);
      if (fog <= 0.01) continue;
      const rr = R * s;
      const rot = spin + i * 0.21;
      ctx.strokeStyle = `rgba(${rgb},${(fog * 0.12).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.5, 1.2 * s);
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();

      const T = W < 768 ? 36 : TICKS;
      const every = T / 12;
      for (const hour of [false, true]) {
        const l = (hour ? 46 : 18) * s;
        ctx.beginPath();
        for (let j = 0; j < T; j++) {
          if ((j % every === 0) !== hour) continue;
          const a = rot + (j / T) * Math.PI * 2;
          const c = Math.cos(a);
          const d = Math.sin(a);
          ctx.moveTo(cx + c * (rr - l), cy + d * (rr - l));
          ctx.lineTo(cx + c * rr, cy + d * rr);
        }
        ctx.strokeStyle = `rgba(${rgb},${(fog * (hour ? 0.3 : 0.14)).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.5, (hour ? 3 : 1.4) * s);
        ctx.stroke();
      }
      const ha = rot * 3 + i;
      ctx.strokeStyle = `rgba(${rgb},${(fog * 0.16).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.5, 2 * s);
      if (rr < Math.min(W, H) * 0.45) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ha) * rr * 0.55, cy + Math.sin(ha) * rr * 0.55);
        ctx.stroke();
      }
    }
    for (const q of dust) {
      const z = (((q.z - camZ * 1.1) % len) + len) % len + 40;
      const s = (FOCAL / z) * k;
      const fog = Math.min(1, Math.max(0, (z - 300) / 900)) * Math.max(0, 1 - z / len);
      const a = q.a + spin * 0.3;
      ctx.fillStyle = `rgba(${rgb},${(fog * 0.35).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * q.r * s, cy + Math.sin(a) * q.r * s, Math.max(0.4, q.s * s * 2.2), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let firstY = 0;
  let lastY = 0;
  let endY = 0;
  const measure = () => {
    const mark = (c: HTMLElement) => list.offsetTop + c.offsetTop + ((c.firstElementChild as HTMLElement)?.offsetTop || 0) + 8;
    firstY = mark(chs[0]);
    lastY = mark(chs[N - 1]);
    const last = chs[N - 1];
    endY = list.offsetTop + last.offsetTop + last.offsetHeight - parseFloat(getComputedStyle(last).paddingBottom);
    for (const el of [rail, $('.story__dtrack', sec), $('.story__ttrack', sec)]) {
      if (el) {
        (el as HTMLElement).style.setProperty('--r0', firstY + 'px');
        (el as HTMLElement).style.setProperty('--rh', endY - firstY + 'px');
      }
    }
    if (innerWidth >= 768) size();
  };

  let raf = 0;
  let p = 0;
  function update() {
    raf = 0;
    const lr = line.getBoundingClientRect();
    const mid = innerHeight * 0.5;
    const y = Math.min(lastY, Math.max(firstY, mid - lr.top));
    p = (y - firstY) / Math.max(1, lastY - firstY);
    sec!.style.setProperty('--p', p.toFixed(4));
    sec!.style.setProperty('--warm', p.toFixed(3));
    sec!.classList.toggle('at-start', p < 0.002);
    let i = 0;
    for (let k = 0; k < N; k++) if (lr.top + list.offsetTop + chs[k].offsetTop < mid + 40) i = k;
    show(i);
    if (innerWidth >= 768 && !reduced && !root.classList.contains('lite')) tunnel(p, 0);
  }

  const q = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  addEventListener('scroll', q, { passive: true });
  addEventListener('resize', () => {
    measure();
    q();
  });
  new MutationObserver(() => {
    readRgb();
    q();
  }).observe(root, { attributes: true, attributeFilter: ['data-mode'] });

  readRgb();
  measure();
  show(0);
  update();
  document.fonts?.ready.then(() => {
    measure();
    q();
  });
  addEventListener('load', () => {
    measure();
    q();
  });
}
