import type Lenis from 'lenis';

export const root = document.documentElement;
export const $ = <T extends Element = HTMLElement>(s: string, p: ParentNode = document): T | null => p.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, p: ParentNode = document): T[] => [...p.querySelectorAll<T>(s)];

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

export const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

let lenisInstance: Lenis | null = null;
let scrollEnabled = true;

export function setLenis(l: Lenis) {
  lenisInstance = l;
  if (!scrollEnabled) l.stop();
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function stopScroll() {
  scrollEnabled = false;
  lenisInstance?.stop();
  document.body.style.overflow = 'hidden';
}

export function startScroll() {
  scrollEnabled = true;
  document.body.style.overflow = '';
  lenisInstance?.start();
}

export function spring(
  { tension = 300, friction = 22 }: { tension?: number; friction?: number },
  onChange: (x: number) => void
) {
  let x = 0;
  let v = 0;
  let target = 0;
  let raf = 0;
  let last = 0;

  function step(now: number) {
    const dt = Math.min(0.032, (now - last) / 1000) || 0.016;
    last = now;
    v += (-tension * (x - target) - friction * v) * dt;
    x += v * dt;
    if (Math.abs(x - target) < 0.0005 && Math.abs(v) < 0.001) {
      x = target;
      v = 0;
      onChange(x);
      raf = 0;
      return;
    }
    onChange(x);
    raf = requestAnimationFrame(step);
  }

  return {
    set(t: number) {
      target = t;
      if (reduced) {
        x = t;
        v = 0;
        onChange(x);
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    },
    snap(t: number) {
      cancelAnimationFrame(raf);
      raf = 0;
      x = target = t;
      v = 0;
      onChange(x);
    },
    get() {
      return x;
    },
  };
}

const MODE_KEY = 'jeevan-mode';
const themeMeta = document.querySelector('meta[name="theme-color"]');

export function getMode(): 'light' | 'dark' {
  return root.dataset.mode === 'dark' ? 'dark' : 'light';
}

export function setMode(m: 'light' | 'dark', animate = true) {
  if (animate && !reduced && document.startViewTransition) {
    document.startViewTransition(() => setMode(m, false));
    return;
  }
  if (m === 'dark') root.dataset.mode = 'dark';
  else delete root.dataset.mode;
  themeMeta?.setAttribute('content', m === 'dark' ? '#1A1818' : '#EEEAE6');
  $('#cordHit')?.setAttribute('aria-checked', String(m === 'dark'));
  try {
    localStorage.setItem(MODE_KEY, m);
  } catch (_) {}
}

export function toggleMode() {
  setMode(getMode() === 'dark' ? 'light' : 'dark');
}
