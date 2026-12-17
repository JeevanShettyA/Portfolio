import { $, reduced } from './utils';

export function initCalendar() {
  const SKILLS = ['Full-Stack Dev', 'IoT & Edge AI', 'Java & Python', 'AI / ML Builder'];
  const HOLD = 1700;
  const FLIP = 1250;
  const cal = $('#cal');
  if (!cal) return;
  const body = $('.cal__body', cal) as HTMLElement;
  const leaf = $('.cal__leaf', cal) as HTMLElement;
  const under = $('[data-under]', cal) as HTMLElement;
  const face = $('.cal__face', cal) as HTMLElement;
  const measure = $('.cal__measure', cal) as HTMLElement;
  const rings = $('.cal__rings', cal) as HTMLElement;
  const n = SKILLS.length;
  let i = 0;
  let started = false;

  const paint = (page: HTMLElement, k: number) => {
    const word = $('.cal__word', page);
    const no = $('.cal__no', page);
    if (word) word.textContent = SKILLS[k];
    if (no) no.textContent = `${String(k + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  };
  paint(face, 0);
  paint(under, 1);

  let fitTimer = 0;
  function fit() {
    if (!cal) return;
    cal.style.fontSize = '';
    const fs = parseFloat(getComputedStyle(cal).fontSize) || 16;
    let max = 0;
    for (const w of SKILLS) {
      measure.textContent = w;
      max = Math.max(max, measure.getBoundingClientRect().width);
    }
    const wEm = max / fs + 0.8 + 0.06;
    body.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
    cal.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
    const h1 = cal.closest('.h1');
    const avail = (h1 ? h1.getBoundingClientRect().width : innerWidth) - fs * 0.25;
    const need = wEm * fs;
    if (need > avail && avail > 0) cal.style.fontSize = ((fs * avail) / need).toFixed(2) + 'px';
    const count = Math.max(5, Math.round((wEm - 0.64) / 0.7) + 1);
    rings.innerHTML = '<i></i>'.repeat(count);
    cal.querySelectorAll('.cal__holes').forEach((h) => {
      h.innerHTML = '<i></i>'.repeat(count);
    });
  }
  fit();
  document.fonts?.ready.then(fit);
  addEventListener('resize', () => {
    clearTimeout(fitTimer);
    fitTimer = window.setTimeout(fit, 120);
  });

  function flip() {
    if (document.hidden) {
      setTimeout(flip, 600);
      return;
    }
    const next = (i + 1) % n;
    if (reduced) {
      i = next;
      paint(face, i);
      paint(under, (i + 1) % n);
      setTimeout(flip, HOLD + 700);
      return;
    }
    const timing: KeyframeAnimationOptions = { duration: FLIP, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'forwards' };
    face.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.285 }, { opacity: 0, offset: 0.295 }, { opacity: 0 }],
      { duration: FLIP, easing: 'linear', fill: 'forwards' }
    );
    $('.cal__rear', leaf)?.animate(
      [
        { filter: 'brightness(1)' },
        { filter: 'brightness(1.02)', offset: 0.29 },
        { filter: 'brightness(.96)', offset: 0.45 },
        { filter: 'brightness(.9)' },
      ],
      { duration: FLIP, easing: 'linear', fill: 'forwards' }
    );
    const a = leaf.animate(
      [{ transform: 'translateZ(.004em) rotateX(0deg)' }, { transform: 'translateZ(.004em) rotateX(352deg)' }],
      timing
    );
    $('.cal__shade', face)?.animate(
      [{ opacity: 0 }, { opacity: 0.45, offset: 0.2 }, { opacity: 0, offset: 0.275 }, { opacity: 0 }],
      { duration: FLIP, easing: 'linear', fill: 'forwards' }
    );
    $('.cal__shade', under)?.animate(
      [{ opacity: 0.7 }, { opacity: 0 }],
      { duration: FLIP * 0.9, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }
    );
    a.onfinish = () => {
      i = next;
      paint(face, i);
      leaf.getAnimations({ subtree: true }).forEach((x) => x.cancel());
      cal?.querySelectorAll('.cal__shade').forEach((sh) => sh.getAnimations().forEach((x) => x.cancel()));
      paint(under, (i + 1) % n);
      setTimeout(flip, HOLD);
    };
  }

  const start = () => {
    if (started) return;
    started = true;
    setTimeout(flip, 1300);
  };
  if (document.body.classList.contains('ready')) start();
  else addEventListener('intro:ready', start, { once: true });
}
