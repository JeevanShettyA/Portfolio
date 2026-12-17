const root = document.documentElement;
const isEmbed = root.classList.contains('embed');

// Sync dark mode from parent or localStorage
try {
  if (localStorage.getItem('jeevan-mode') === 'dark') root.dataset.mode = 'dark';
} catch (_) {}

// Live Bengaluru clock
function updateClock() {
  const d = new Date();
  let time = '';
  let dshort = '';
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      day: 'numeric',
      month: 'short',
    }).formatToParts(d);
    const g = (t: string) => parts.find((p) => p.type === t)?.value || '';
    time = `${g('hour')}:${g('minute')}${g('dayPeriod').toLowerCase()}`;
    dshort = `${g('day')} ${g('month')}`;
  } catch (_) {
    time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  document.querySelectorAll('[data-ftime]').forEach((el) => (el.textContent = time));
  document.querySelectorAll('[data-fdate]').forEach((el) => (el.textContent = dshort));
}
updateClock();
setInterval(updateClock, 15000);

// Reveal cards on scroll
const cards = [...document.querySelectorAll<HTMLElement>('.card')];
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          (e.target as HTMLElement).classList.add('seen');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  cards.forEach((c) => io.observe(c));
} else {
  cards.forEach((c) => c.classList.add('seen'));
}

// Dim stacked cards as the next one scrolls over them
function updateStackDim() {
  for (let i = 0; i < cards.length - 1; i++) {
    const cur = cards[i];
    const next = cards[i + 1];
    const cr = cur.getBoundingClientRect();
    const nr = next.getBoundingClientRect();
    const overlap = Math.max(0, Math.min(1, (cr.bottom - nr.top) / Math.max(1, cr.height)));
    const dim = cur.querySelector<HTMLElement>('.card__dim');
    if (dim) dim.style.opacity = (overlap * 0.32).toFixed(3);
  }
}
addEventListener('scroll', updateStackDim, { passive: true });
updateStackDim();

// Navigation inside room (works both embedded in door iframe and standalone)
function navigate(to: string) {
  if (isEmbed && window.top !== window) {
    parent.postMessage({ wall: 'go', to }, location.origin === 'null' ? '*' : location.origin);
    return;
  }
  if (to === 'home') location.href = '/';
  else if (to === 'about') location.href = '/#about';
  else if (to === 'contact') location.href = '/#contact';
  else if (to.startsWith('door:')) {
    const slugs = ['full-stack', 'iot-edge-ai', 'core-systems', 'ai-ml-research'];
    const idx = +to.slice(5);
    location.href = `/${slugs[idx] || 'full-stack'}/`;
  }
}

document.querySelectorAll<HTMLElement>('[data-nav]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const to = btn.dataset.nav || 'home';
    panel?.classList.remove('open');
    navigate(to);
  });
});

// Back to the doors button (shown when embedded)
const backBtn = document.getElementById('backDoors');
if (backBtn) {
  if (isEmbed) {
    backBtn.classList.add('show');
    backBtn.addEventListener('click', (e) => {
      e.preventDefault();
      parent.postMessage({ wall: 'close' }, location.origin === 'null' ? '*' : location.origin);
    });
  } else {
    backBtn.classList.add('show');
  }
}

// Mobile menu panel
const menuBtn = document.getElementById('rnMenu');
const panel = document.getElementById('rnPanel');
const closeBtn = document.getElementById('rnClose');
menuBtn?.addEventListener('click', () => {
  panel?.classList.add('open');
  menuBtn.setAttribute('aria-expanded', 'true');
});
closeBtn?.addEventListener('click', () => {
  panel?.classList.remove('open');
  menuBtn?.setAttribute('aria-expanded', 'false');
});

// Parent iframe messages
addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.wall === 'mode') {
    if (d.mode === 'dark') root.dataset.mode = 'dark';
    else delete root.dataset.mode;
  } else if (d.wall === 'enter') {
    root.classList.remove('out');
    root.classList.add('in');
    scrollTo(0, 0);
  } else if (d.wall === 'exit') {
    root.classList.remove('in');
    root.classList.add('out');
  } else if (d.wall === 'reset') {
    root.classList.remove('in', 'out');
    scrollTo(0, 0);
  }
});
