import { $, reduced } from './utils';

export function initPortrait() {
  const stage = $('#fig');
  const canvas = $<HTMLCanvasElement>('#figCanvas');
  if (!stage || !canvas) return;

  if (matchMedia('(max-width: 1023.98px), (hover: none)').matches || reduced) {
    canvas.remove();
    return;
  }

  const base = stage.querySelector('img') as HTMLImageElement;
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const mk = (): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const c = document.createElement('canvas');
    return [c, c.getContext('2d')!];
  };
  const [bwC, bwX] = mk();
  const [colC, colX] = mk();
  const [mask, mX] = mk();
  const [tmp, tX] = mk();

  const img = new Image();
  img.src = base.currentSrc || base.src;

  const brushRadius = 143;
  const decay = 0.016;
  let W = 1;
  let H = 1;
  let radius = brushRadius * dpr;
  const points: { x: number; y: number }[] = [];
  let last: { x: number; y: number } | null = null;
  let idle = 999;
  let running = false;
  let showing = false;

  function fitDraw(x: CanvasRenderingContext2D, im: HTMLImageElement, gray: boolean) {
    x.clearRect(0, 0, W, H);
    if (!im.naturalWidth) return;
    x.save();
    if (gray) x.filter = 'grayscale(1) contrast(1.06)';
    const s = Math.min(W / im.naturalWidth, H / im.naturalHeight);
    const dw = im.naturalWidth * s;
    const dh = im.naturalHeight * s;
    x.drawImage(im, (W - dw) / 2, H - dh, dw, dh);
    x.restore();
  }

  function measure() {
    const r = stage!.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * dpr));
    H = Math.max(1, Math.round(r.height * dpr));
    for (const c of [canvas!, bwC, colC, mask, tmp]) {
      c.width = W;
      c.height = H;
    }
    radius = brushRadius * dpr;
    fitDraw(bwX, img, true);
    fitDraw(colX, img, false);
    hide();
  }

  img.onload = () => {
    fitDraw(bwX, img, true);
    fitDraw(colX, img, false);
  };

  function stamp(x: number, y: number) {
    const g = mX.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,.82)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    mX.globalCompositeOperation = 'source-over';
    mX.fillStyle = g;
    mX.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function render() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bwC, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(mask, 0, 0);
    tX.globalCompositeOperation = 'source-over';
    tX.clearRect(0, 0, W, H);
    tX.drawImage(colC, 0, 0);
    tX.globalCompositeOperation = 'destination-in';
    tX.drawImage(mask, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(tmp, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  }

  function show() {
    if (!showing) {
      showing = true;
      render();
      base.style.visibility = 'hidden';
    }
  }

  function hide() {
    showing = false;
    base.style.visibility = '';
    ctx.clearRect(0, 0, W, H);
    mX.clearRect(0, 0, W, H);
  }

  function frame() {
    const drawing = points.length > 0;
    if (drawing) idle = 0;
    else idle++;
    if (idle >= 120) {
      hide();
      running = false;
      return;
    }
    const fade = drawing ? decay : Math.min(decay + idle * 0.004, 0.5);
    mX.globalCompositeOperation = 'destination-out';
    mX.fillStyle = `rgba(0,0,0,${fade})`;
    mX.fillRect(0, 0, W, H);
    if (drawing) {
      for (const p of points) stamp(p.x, p.y);
      points.length = 0;
    }
    render();
    show();
    requestAnimationFrame(frame);
  }

  addEventListener(
    'pointermove',
    (e) => {
      if (!img.naturalWidth) return;
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) * dpr;
      const y = (e.clientY - r.top) * dpr;
      if (x < -radius || y < -radius || x > W + radius || y > H + radius) {
        last = null;
        return;
      }
      if (last) {
        const dx = x - last.x;
        const dy = y - last.y;
        const dist = Math.hypot(dx, dy);
        const step = Math.max(radius * 0.3, 1);
        const n = Math.min(Math.ceil(dist / step), 60);
        for (let i = 1; i <= n; i++) points.push({ x: last.x + (dx * i) / n, y: last.y + (dy * i) / n });
      } else {
        points.push({ x, y });
      }
      last = { x, y };
      if (!running) {
        running = true;
        idle = 0;
        requestAnimationFrame(frame);
      }
    },
    { passive: true }
  );

  new ResizeObserver(measure).observe(stage);
  measure();
}
