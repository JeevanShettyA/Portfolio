import { $, $$, canHover, FOCUSABLE, getLenis, reduced, root, spring, startScroll, stopScroll } from './utils';

export function initClock() {
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const tick = () => {
    const d = new Date();
    let time = '';
    let date = '';
    let dshort = '';
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).formatToParts(d);
      const g = (t: string) => parts.find((p) => p.type === t)?.value || '';
      time = `${g('hour')}:${g('minute')}${g('dayPeriod').toLowerCase()}`;
      date = `${g('day')} ${g('month')}, ${g('year')}`;
      dshort = `${g('day')} ${g('month').slice(0, 3)}`;
    } catch (_) {
      let h = d.getHours();
      const m = d.getMinutes();
      const ap = h >= 12 ? 'pm' : 'am';
      h = h % 12 || 12;
      time = `${h}:${m < 10 ? '0' : ''}${m}${ap}`;
      date = `${d.getDate()} ${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
      dshort = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
    }
    $$('[data-time]').forEach((el) => (el.textContent = time));
    $$('[data-date]').forEach((el) => (el.textContent = date));
    $$('[data-dshort]').forEach((el) => (el.textContent = dshort));
    $$('[data-ftime]').forEach((el) => (el.textContent = time));
    $$('[data-navtime]').forEach((el) => (el.textContent = `${time} · ${dshort}`));
  };
  tick();
  setInterval(tick, 15000);
}

export function initHoverSprings() {
  if (!canHover || reduced) return;
  $$<HTMLElement>('[data-h]').forEach((el) => {
    const spec = (el.dataset.h || '').split('|').map((s) => {
      const [k, a, b] = s.trim().split(/\s+/);
      return { k, a: +a, b: +b };
    });
    const [tension = 300, friction = 20] = (el.dataset.hs || '').split(/\s+/).map(Number);
    const trigger = el.closest(el.dataset.ht || '') || el;
    const s = spring({ tension, friction }, (v) => {
      const t: string[] = [];
      for (const p of spec) {
        const val = p.a + (p.b - p.a) * v;
        if (p.k === 'x') t.push(`translateX(${val.toFixed(2)}px)`);
        else if (p.k === 'y') t.push(`translateY(${val.toFixed(2)}px)`);
        else if (p.k === 's') t.push(`scale(${val.toFixed(4)})`);
        else if (p.k === 'o') el.style.opacity = val.toFixed(3);
      }
      if (t.length) el.style.transform = t.join(' ');
    });
    trigger.addEventListener('pointerenter', () => s.set(1));
    trigger.addEventListener('pointerleave', () => s.set(0));
  });
}

export function initStickyHeader() {
  const hdr = $('.hdr');
  if (!hdr) return;
  const check = () => hdr.classList.toggle('stuck', pageYOffset > 12);
  addEventListener('scroll', check, { passive: true });
  check();
}

export function initBackToTop(scrollToId: (id: string) => void) {
  const btn = $<HTMLElement>('.totop');
  const ring = $<SVGCircleElement>('.totop .ring circle');
  if (!btn || !ring) return;
  const r = parseFloat(ring.getAttribute('r') || '24');
  const len = 2 * Math.PI * r;
  btn.style.setProperty('--len', len.toFixed(2));

  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = Math.min(1, Math.max(0, pageYOffset / max));
    btn.style.setProperty('--p', p.toFixed(4));
    btn.classList.toggle('show', pageYOffset > innerHeight * 0.45);
    btn.dataset.on = root.dataset.mode === 'dark' ? 'dark' : 'light';
  };
  addEventListener('scroll', update, { passive: true });
  new MutationObserver(update).observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  update();

  $$('[data-go]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = (el as HTMLElement).dataset.go;
      if (!id) return;
      e.preventDefault();
      scrollToId(id);
    });
  });
}

export function initModal() {
  const modal = $('#modal') as HTMLElement | null;
  const panel = $('#mPanel') as HTMLElement | null;
  const form = $<HTMLFormElement>('#reqForm');
  if (!modal || !panel || !form) return { openModal: () => {} };

  const steps = $$<HTMLElement>('.qz', form);
  const qzStep = $('#qzStep')!;
  const qzBar = $('#qzBar') as HTMLElement;
  const qzErr = $('#qzErr')!;
  const mBack = $('#mBack') as HTMLButtonElement;
  const mSendLbl = $('#mSendLbl')!;
  const mForm = $('#mForm')!;
  const mSuccess = $('#mSuccess')!;
  let step = 0;
  let backEl: Element | null = null;

  function showStep(i: number) {
    step = i;
    steps.forEach((s, k) => (s.hidden = k !== i));
    qzStep.textContent = `${i + 1} of ${steps.length}`;
    qzBar.style.width = `${((i + 1) / steps.length) * 100}%`;
    mBack.hidden = i === 0;
    mSendLbl.textContent = i === steps.length - 1 ? 'Write the email' : 'Continue';
    qzErr.textContent = '';
  }

  function openModal() {
    backEl = document.activeElement;
    mForm.hidden = false;
    mSuccess.hidden = true;
    showStep(0);
    modal!.hidden = false;
    stopScroll();
    requestAnimationFrame(() => modal!.classList.add('on'));
  }

  function closeModal() {
    modal!.classList.remove('on');
    setTimeout(() => {
      modal!.hidden = true;
      startScroll();
      (backEl as HTMLElement | null)?.focus?.({ preventScroll: true });
    }, 320);
  }

  steps.forEach((fs, idx) => {
    fs.querySelectorAll('input[type="radio"]').forEach((inp) => {
      inp.addEventListener('change', () => {
        if (idx < steps.length - 1) setTimeout(() => showStep(idx + 1), 180);
      });
    });
  });

  mBack.addEventListener('click', () => {
    if (step > 0) showStep(step - 1);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    qzErr.textContent = '';
    if (step < steps.length - 1) {
      const checked = steps[step].querySelector('input:checked');
      if (!checked) {
        qzErr.textContent = 'Please choose an option to continue.';
        return;
      }
      showStep(step + 1);
      return;
    }
    const name = ($<HTMLInputElement>('#f-name')?.value || '').trim();
    const email = ($<HTMLInputElement>('#f-email')?.value || '').trim();
    const company = ($<HTMLInputElement>('#f-site')?.value || '').trim();
    const msg = ($<HTMLTextAreaElement>('#f-project')?.value || '').trim();
    if (!name || !email || !msg) {
      qzErr.textContent = 'Please fill in your name, email, and message.';
      return;
    }
    const service = ($<HTMLInputElement>('input[name="service"]:checked')?.value || 'General Inquiry');
    const timeline = ($<HTMLInputElement>('input[name="timeline"]:checked')?.value || 'Flexible');
    const subject = encodeURIComponent(`[Portfolio] ${service} — ${name}`);
    const body = encodeURIComponent(
      `Hi Jeevan,\n\nTopic: ${service}\nTimeline: ${timeline}\nName: ${name}\nEmail: ${email}${company ? `\nCompany: ${company}` : ''}\n\n${msg}`
    );
    window.location.href = `mailto:imjeevv@gmail.com?subject=${subject}&body=${body}`;
    mForm.hidden = true;
    mSuccess.hidden = false;
  });

  $('#mClose')?.addEventListener('click', closeModal);
  $('#mDone')?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  $$('[data-contact]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  return { openModal };
}

export function initNavMenu(openModal: () => void, openDoor: (i: number) => void, scrollToId: (id: string) => void) {
  const navm = $('#navm') as HTMLElement | null;
  const navList = $('#navList');
  const menuBtn = $('#menuBtn');
  const navClose = $('#navClose');
  const navStart = $('#navStart');
  if (!navm || !navList || !menuBtn) return;

  const ITEMS: { label: string; action: () => void }[] = [
    { label: 'Home', action: () => scrollToId('home') },
    { label: 'Full-Stack Web', action: () => openDoor(0) },
    { label: 'IoT & Edge AI', action: () => openDoor(1) },
    { label: 'Core Java & Systems', action: () => openDoor(2) },
    { label: 'AI / ML & Research', action: () => openDoor(3) },
    { label: 'My story', action: () => scrollToId('about') },
  ];

  navList.innerHTML = ITEMS.map((it, i) => `<li><button data-ni="${i}"><span>${it.label}</span></button></li>`).join('');

  let backEl: Element | null = null;
  function open() {
    backEl = document.activeElement;
    navm!.hidden = false;
    stopScroll();
    requestAnimationFrame(() => navm!.classList.add('on'));
  }
  function close(cb?: () => void) {
    navm!.classList.remove('on');
    setTimeout(() => {
      navm!.hidden = true;
      startScroll();
      if (cb) cb();
      else (backEl as HTMLElement | null)?.focus?.({ preventScroll: true });
    }, 320);
  }

  menuBtn.addEventListener('click', open);
  navClose?.addEventListener('click', () => close());
  navStart?.addEventListener('click', () => close(openModal));
  $$<HTMLElement>('[data-ni]', navList).forEach((b) => {
    b.addEventListener('click', () => {
      const idx = +(b.dataset.ni || 0);
      close(() => ITEMS[idx]?.action());
    });
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !navm.hidden) close();
  });

  $$<HTMLElement>('[data-door]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openDoor(+(el.dataset.door || 0));
    });
  });
}

export function initHoloCard() {
  const layer = $('#holo') as HTMLElement | null;
  const open = $('#holoOpen');
  const fig = $('#fig');
  const ld = $('#holoLd') as HTMLElement | null;
  const pct = $('#holoPct');
  const lite = $('#holoLite') as HTMLElement | null;
  const hc = $('#hc') as HTMLElement | null;
  if (!layer || !open || !fig || !ld || !pct || !lite || !hc) return;

  let isOpen = false;
  let back: Element | null = null;
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let held = false;
  let loop = 0;
  let t0 = 0;
  const RX = 11;
  const RY = 14;

  function step(now: number) {
    const sway = held || reduced ? 0 : 1;
    const t = (now - t0) / 1000;
    cx += (tx + sway * Math.sin(t * 0.62) * 0.34 - cx) * 0.12;
    cy += (ty + sway * Math.sin(t * 0.47 + 1.1) * 0.22 - cy) * 0.12;
    const S = hc!.style;
    S.setProperty('--px', cx.toFixed(4));
    S.setProperty('--py', cy.toFixed(4));
    S.setProperty('--ry', (cx * RY).toFixed(2) + 'deg');
    S.setProperty('--rx', (-cy * RX).toFixed(2) + 'deg');
    S.setProperty('--lift', Math.min(1, Math.hypot(cx, cy) * 1.3).toFixed(3));
    loop = requestAnimationFrame(step);
  }

  const spin = (on: boolean) => {
    cancelAnimationFrame(loop);
    loop = 0;
    if (on) {
      t0 = performance.now();
      loop = requestAnimationFrame(step);
    }
  };

  function show() {
    if (isOpen) return;
    isOpen = true;
    back = document.activeElement;
    layer!.hidden = false;
    stopScroll();
    ld!.classList.remove('out', 'gone');
    ld!.style.setProperty('--p', '1');
    pct!.textContent = '100%';
    lite!.hidden = false;
    lite!.classList.remove('in');
    requestAnimationFrame(() => layer!.classList.add('on'));
    setTimeout(() => {
      if (!isOpen) return;
      lite!.classList.add('in');
      ld!.classList.add('out');
      hc!.classList.remove('flip', 'live');
      spin(true);
      setTimeout(() => hc!.focus({ preventScroll: true }), 260);
    }, 360);
  }

  function hide() {
    if (!isOpen) return;
    isOpen = false;
    spin(false);
    held = false;
    tx = ty = 0;
    layer!.classList.remove('on');
    setTimeout(() => {
      lite!.hidden = true;
      lite!.classList.remove('in');
      layer!.hidden = true;
    }, 360);
    startScroll();
    (back as HTMLElement | null)?.focus?.({ preventScroll: true });
  }

  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  lite.addEventListener(
    'pointermove',
    (e) => {
      const r = hc.getBoundingClientRect();
      if (!r.width) return;
      const u = (e.clientX - r.left) / r.width;
      const v = (e.clientY - r.top) / r.height;
      if (u < -0.4 || u > 1.4 || v < -0.35 || v > 1.35) {
        held = false;
        tx = ty = 0;
        return;
      }
      held = true;
      hc.classList.add('live');
      tx = clamp((u - 0.5) * 2);
      ty = clamp((v - 0.5) * 2);
    },
    { passive: true }
  );
  lite.addEventListener('pointerleave', () => {
    held = false;
    tx = ty = 0;
  });

  let from: [number, number] | null = null;
  hc.addEventListener('pointerdown', (e) => {
    from = [e.clientX, e.clientY];
    try {
      hc.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  hc.addEventListener('pointerup', (e) => {
    if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 9) hc.classList.toggle('flip');
    from = null;
  });
  hc.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      hc.classList.toggle('flip');
    }
  });

  open.addEventListener('click', (e) => {
    e.stopPropagation();
    show();
  });
  fig.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.fig__card')) show();
  });
  $('#holoClose')?.addEventListener('click', hide);
  addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') return hide();
    if (e.key !== 'Tab') return;
    const f = $$<HTMLElement>(FOCUSABLE, layer).filter((n) => n.offsetWidth || n.offsetHeight || n.getClientRects().length);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (!layer.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
      return;
    }
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}

export function initLoader(openModal: () => void) {
  const loader = $('#loader');
  if (!loader) {
    document.body.classList.add('ready');
    dispatchEvent(new Event('intro:ready'));
    return;
  }

  if (['#works', '#about', '#contact'].includes(location.hash)) {
    loader.remove();
    document.body.classList.add('ready');
    const wantContact = location.hash === '#contact';
    requestAnimationFrame(() => {
      if (wantContact) setTimeout(openModal, 400);
      const el = $(location.hash === '#about' ? '#about' : '#works');
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + pageYOffset);
      dispatchEvent(new Event('intro:ready'));
    });
    return;
  }

  stopScroll();
  let introDone = false;
  const bailOut = () => {
    if (introDone) return;
    introDone = true;
    try {
      loader.remove();
    } catch (_) {}
    document.body.classList.add('ready');
    startScroll();
    dispatchEvent(new Event('intro:ready'));
  };
  setTimeout(bailOut, 6000);

  const num = $('#ldCount');
  const pills = $$('.ld__pill', loader);
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let ready = 0.6;
  document.fonts?.ready.then(() => {
    ready = Math.max(ready, 0.85);
  });
  const loaded = () => {
    ready = 1;
  };
  if (document.readyState === 'complete') loaded();
  else addEventListener('load', loaded, { once: true });
  setTimeout(loaded, 2200);

  const paint = (p: number) => {
    loader.style.setProperty('--p', p.toFixed(3));
    pills.forEach((el, k) => el.classList.toggle('on', p >= k / 6 + 0.02 || p >= 1));
  };

  const FILL = 1400;
  let t0: number | null = null;
  let shown = 0;

  function finish() {
    loader!.classList.add('out');
    setTimeout(() => document.body.classList.add('ready'), 240);
    setTimeout(bailOut, 1100);
  }

  function loadTick(now: number) {
    if (t0 === null) t0 = now;
    const want = Math.min(ease(Math.min(1, (now - t0) / FILL)), ready);
    shown += (want - shown) * 0.2;
    if (want - shown < 0.002) shown = want;
    paint(shown);
    if (num) num.textContent = String(Math.round(shown * 100)).padStart(3, '0');
    if (shown < 1) requestAnimationFrame(loadTick);
    else setTimeout(finish, 420);
  }

  if (reduced) {
    if (num) num.textContent = '100';
    paint(1);
    setTimeout(finish, 400);
  } else {
    requestAnimationFrame(loadTick);
  }
}

export function initLenisScrollTo() {
  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = id === 'home' ? 0 : el.getBoundingClientRect().top + pageYOffset;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { duration: 1.0, easing: (x) => 1 - Math.pow(1 - x, 3) });
    else scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };

  (window as unknown as { __snapTo?: (y: number) => void }).__snapTo = (top: number) => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { duration: 0.5 });
    else scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };

  return { scrollToId };
}
