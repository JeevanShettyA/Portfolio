import { $, $$, canHover, getLenis, reduced, root, spring, startScroll } from './utils';

export function initDoors(openModal: () => void, scrollToId: (id: string) => void) {
  const ROUTES = ['/full-stack/', '/iot-edge-ai/', '/core-systems/', '/ai-ml-research/', '/ai-ml-research/'];
  const SLUGS = ['full-stack', 'iot-edge-ai', 'core-systems', 'ai-ml-research', 'credentials'];
  const TITLES = ['Full-Stack Web', 'IoT & Edge AI', 'Core Java & Systems', 'AI / ML & Research', 'Credentials'];

  const secRaw = $('#works') as HTMLElement | null;
  if (!secRaw) return;
  const sec: HTMLElement = secRaw;
  const units = $$<HTMLElement>('.unit', sec);
  const veil = $('#veil') as HTMLElement;
  const ANG = 70;
  const ANG_WALK = 70;
  let busy = false;

  const doorsState = units.map((u) => {
    const door = $('.door', u) as HTMLElement;
    const s = spring({ tension: 120, friction: 14 }, (o) => {
      door.style.transform = `rotateY(${Math.max(0, o) * ANG}deg)`;
      u.style.setProperty('--o', Math.max(0, o).toFixed(4));
    });
    return { u, door, s, way: $('.doorway', u) as HTMLElement };
  });

  if ('IntersectionObserver' in window && !reduced) {
    sec.classList.add('pre');
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          sec.classList.add('in');
          requestAnimationFrame(() => sec.classList.remove('pre'));
          io.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    io.observe(sec);
  }

  const badge = $('#doorCursor') as HTMLElement;
  let over = false;
  const place = (e: PointerEvent) => {
    badge.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
  };
  const showBadge = (on: boolean) => {
    over = on;
    badge.classList.toggle('on', on);
  };
  if (canHover) {
    addEventListener(
      'pointermove',
      (e) => {
        if (over) place(e);
      },
      { passive: true }
    );
    units.forEach((u) => {
      const w = $('.doorway', u)!;
      w.addEventListener('pointerenter', (e) => {
        place(e as PointerEvent);
        if (!busy) showBadge(true);
      });
      w.addEventListener('pointerleave', () => showBadge(false));
    });
  }

  const wallv = $('#wallv') as HTMLElement;
  const frames: (HTMLIFrameElement | null)[] = [];
  const ready: boolean[] = [];
  const warmed = new Set<number>();
  let frame: HTMLIFrameElement | null = null;
  let frameReady = false;
  let cur = 0;
  let inWall = false;
  let pushed = false;

  function loadRoom(i: number) {
    if (frames[i]) return;
    if ((window as unknown as { __modest?: boolean }).__modest) {
      frames.forEach((f, k) => {
        if (f && k !== i && k !== cur) {
          f.remove();
          frames[k] = null;
          ready[k] = false;
          warmed.delete(k);
        }
      });
    }
    const f = document.createElement('iframe');
    f.src = ROUTES[i] + '?embed';
    f.title = TITLES[i];
    f.tabIndex = -1;
    f.addEventListener(
      'load',
      () => {
        ready[i] = true;
        if (i === cur) frameReady = true;
        f.contentWindow?.postMessage(
          { wall: 'mode', mode: root.dataset.mode === 'dark' ? 'dark' : 'light' },
          location.origin === 'null' ? '*' : location.origin
        );
      },
      { once: true }
    );
    frames[i] = f;
    wallv.appendChild(f);
  }

  const warm = (i: number) => {
    if (warmed.has(i)) return;
    warmed.add(i);
    loadRoom(i);
  };

  const pick = (i: number) => {
    cur = i;
    frame = frames[i];
    frameReady = !!ready[i];
    frames.forEach((f, k) => f && f.classList.toggle('cur', k === i));
  };

  const toWall = (msg: unknown) => {
    try {
      frame?.contentWindow?.postMessage(msg, location.origin === 'null' ? '*' : location.origin);
    } catch (_) {}
  };

  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          near.disconnect();
          if ((window as unknown as { __modest?: boolean }).__modest) return;
          setTimeout(() => {
            let k = 0;
            const step = () => {
              if (k > 3) return;
              warm(k++);
              setTimeout(step, 900);
            };
            step();
          }, 500);
        }
      },
      { rootMargin: '200px' }
    );
    near.observe(sec);
  }

  const lift = () => {
    if (!sec.classList.contains('lift')) sec.classList.add('lift');
  };
  sec.addEventListener('pointerenter', lift);
  doorsState.forEach((d, i) => {
    d.way.addEventListener('focus', lift);
    d.way.addEventListener('pointerenter', () => warm(i));
    d.way.addEventListener('focus', () => warm(i));
    if (canHover) {
      d.way.addEventListener('mouseenter', () => {
        if (!busy) d.s.set(0.1);
      });
      d.way.addEventListener('mouseleave', () => {
        if (!busy) d.s.set(0);
      });
    }
    d.way.addEventListener('click', () => enter(i));
  });

  const INFO: [string, string, string[]][] = [
    [
      'Full-Stack Web',
      'End to end, from database schema to live UI',
      ['React.js & Express.js', 'Python (Django) & REST APIs', 'MySQL, PostgreSQL & MongoDB', 'JWT Auth & Real-Time SSE', 'EduPlans & SVARKS Internships'],
    ],
    [
      'IoT & Edge AI',
      'Real-time inference on embedded & edge hardware',
      ['ESP32-C3, IMU & Temp Sensors', 'NVIDIA Jetson Orin Nano', 'YOLOv11 & OpenCV Video Analytics', 'FlockSense Livestock Wearable', 'CCTV Snake Detection + Telegram'],
    ],
    [
      'Core Java & Systems',
      'Strong CS fundamentals, OOP and SDLC',
      ['Core Java & Object-Oriented Design', 'Data Structures & Algorithms', 'DBMS, MySQL & PostgreSQL', 'Edutainer JSD Internship (SDLC)', 'Git, GitHub, IntelliJ & Ubuntu'],
    ],
    [
      'AI / ML & Research',
      'Deep learning, computer vision and leadership',
      ['Machine Learning & Deep Learning', 'SRC 2025: "AI Powered Shield"', 'NPTEL, SVARKS & InternPe Certified', 'Abhyuday Vol 9.0 Coordinator', '3rd Place — MCA Coding Club Quiz'],
    ],
    [
      'Credentials',
      'Certifications, research and leadership',
      ['Edutainer & SVARKS Internships', 'SRC 2025 Research Presenter', 'MCA 8.54 CGPA · BCA 8.29 CGPA'],
    ],
  ];

  const dinfo = $('#dinfo') as HTMLElement;
  const wallEl = $('.doors__wall', sec) as HTMLElement;
  const MOB = matchMedia('(max-width: 639.98px)');
  units.forEach((u, i) => $('.doorway', u)?.setAttribute('aria-description', INFO[i][1] + ': ' + INFO[i][2].join(', ')));

  const setInfo = (i: number) => {
    const h = dinfo.querySelector('.dinfo__h');
    const t = dinfo.querySelector('.dinfo__t');
    const p = dinfo.querySelector('.dinfo__p');
    if (h) h.textContent = INFO[i][0];
    if (t) t.textContent = INFO[i][1];
    if (p) p.innerHTML = INFO[i][2].map((s) => `<li>${s}</li>`).join('');
  };

  let doorHoverFn: ((i: number) => void) | null = null;
  if (canHover) {
    let active = -1;
    let token = 0;
    let px = -1;
    let py = -1;
    const show = (i: number) => {
      const my = ++token;
      units.forEach((u, k) => u.classList.toggle('on', k === i));
      sec.classList.add('focus');
      const visible = units.filter((u) => getComputedStyle(u).visibility !== 'hidden');
      const vi = visible.indexOf(units[i]);
      if (vi < 0) return;
      const wr = wallEl.getBoundingClientRect();
      const r = units[i].getBoundingClientRect();
      const toRight = vi < 2 && visible[vi + 2];
      const a = toRight ? visible[vi + 1].getBoundingClientRect() : (visible[vi - 2] || visible[vi - 1]).getBoundingClientRect();
      const b = toRight ? visible[vi + 2].getBoundingClientRect() : visible[vi - 1].getBoundingClientRect();
      const left = Math.min(a.left, b.left);
      const right = Math.max(a.right, b.right);
      const placeInfo = () => {
        if (my !== token || active !== i) return;
        setInfo(i);
        const w = Math.min(right - left, 22 * 16);
        dinfo.style.width = w + 'px';
        dinfo.style.left = left - wr.left + (right - left - w) / 2 + 'px';
        dinfo.style.top = r.top - wr.top + r.height * 0.5 - dinfo.offsetHeight / 2 + 'px';
        dinfo.classList.add('on');
      };
      if (dinfo.classList.contains('on')) {
        dinfo.classList.remove('on');
        setTimeout(placeInfo, 130);
      } else placeInfo();
    };
    const hide = () => {
      token++;
      sec.classList.remove('focus');
      units.forEach((u) => u.classList.remove('on'));
      dinfo.classList.remove('on');
    };
    const set = (i: number) => {
      if (busy) i = -1;
      if (i === active) return;
      active = i;
      if (i < 0) hide();
      else show(i);
    };
    const under = (el: EventTarget | null) => {
      const w = el instanceof Element ? el.closest('.doorway') : null;
      return w ? units.findIndex((u) => u.contains(w)) : -1;
    };
    addEventListener(
      'pointermove',
      (e) => {
        px = e.clientX;
        py = e.clientY;
        set(under(e.target));
      },
      { passive: true }
    );
    addEventListener(
      'scroll',
      () => {
        if (px >= 0) set(under(document.elementFromPoint(px, py)));
      },
      { passive: true }
    );
    document.documentElement.addEventListener('pointerleave', () => set(-1));
    addEventListener('blur', () => set(-1));
    units.forEach((u, i) => {
      const w = $('.doorway', u)!;
      w.addEventListener('focus', () => {
        if (w.matches(':focus-visible')) set(i);
      });
      w.addEventListener('blur', () => {
        if (px < 0 || under(document.elementFromPoint(px, py)) !== i) set(-1);
      });
    });
    doorHoverFn = set;
  } else if (!MOB.matches) {
    dinfo.style.display = 'none';
  }

  const mRow = $('.doors__row', sec) as HTMLElement;
  let mIdx = 0;
  let mForce = -1;
  let mShown = -1;
  const mSpan = () => Math.max(1, sec.offsetHeight - innerHeight);
  const mobY = (i: number) => sec.getBoundingClientRect().top + pageYOffset + (Math.min(3, Math.max(0, i)) / 3) * mSpan();
  const mDots = $('.doors__dots', sec);
  let mCur = 0;
  let mRaf = 0;
  let mLast = 0;
  let mSettle = 0;
  let swipeLock = 0;

  const mDwell = (f: number) => {
    const i = Math.floor(f);
    const t = f - i;
    const u = Math.min(1, Math.max(0, (t - 0.2) / 0.6));
    return i + u * u * (3 - 2 * u);
  };
  const mProgress = () => Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / mSpan()));
  const mTarget = () => (mForce >= 0 ? mForce : mDwell(mProgress() * 3));

  function mShow(i: number) {
    if (i === mShown) return;
    mShown = i;
    setInfo(i);
    mDots?.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === Math.min(3, i)));
    dinfo.getAnimations().forEach((a) => a.cancel());
    if (!reduced) {
      dinfo.animate([{ opacity: 0, transform: 'translateY(.4rem)' }, { opacity: 1, transform: 'none' }], {
        duration: 360,
        easing: 'cubic-bezier(.16,1,.3,1)',
      });
    }
  }

  function mFrame(now: number) {
    mRaf = 0;
    if (!MOB.matches) {
      mRow.style.transform = '';
      return;
    }
    const dt = Math.min(64, now - (mLast || now));
    mLast = now;
    const t = mTarget();
    mCur = reduced ? t : mCur + (t - mCur) * Math.min(1, (dt / 1000) * 10);
    mCur = Math.max(t - 1, Math.min(t + 1, mCur));
    if (Math.abs(t - mCur) < 0.001) mCur = t;
    const step = units[1].offsetLeft - units[0].offsetLeft;
    mRow.style.transform = `translate3d(${(-mCur * step).toFixed(2)}px,0,0)`;
    mIdx = Math.round(t);
    mShow(mForce >= 0 ? mForce : mIdx);
    if (mCur !== t) mRaf = requestAnimationFrame(mFrame);
  }

  function mApply() {
    if (!mRaf) mRaf = requestAnimationFrame(mFrame);
  }

  const mPin = $('.doors__pin', sec) as HTMLElement;
  function mSize() {
    if (!MOB.matches) {
      mPin.style.removeProperty('--uw');
      sec.classList.remove('compact');
      return;
    }
    const fit = () => {
      const pr = mPin.getBoundingClientRect();
      const rr = mRow.getBoundingClientRect();
      const avail = pr.bottom - rr.top - parseFloat(getComputedStyle(mRow).paddingTop) - 2;
      return Math.min(innerWidth * 0.6, avail / 2.25);
    };
    sec.classList.remove('compact');
    let w = fit();
    if (w < 150) {
      sec.classList.add('compact');
      w = fit();
    }
    mPin.style.setProperty('--uw', Math.max(110, w).toFixed(1) + 'px');
    mApply();
  }
  mSize();
  addEventListener('resize', mSize);
  document.fonts?.ready.then(mSize);

  const mGo = (top: number) => (window as unknown as { __snapTo?: (y: number) => void }).__snapTo?.(top);
  function mFromScroll() {
    if (!MOB.matches || busy) return;
    mApply();
    clearTimeout(mSettle);
    mSettle = window.setTimeout(function settle() {
      if ((window as unknown as { __touching?: boolean }).__touching) {
        mSettle = window.setTimeout(settle, 120);
        return;
      }
      if (busy || mForce >= 0 || performance.now() < swipeLock) return;
      const r = sec.getBoundingClientRect();
      if (r.top > 0 || r.bottom < innerHeight) return;
      const want = mobY(Math.round(mProgress() * 3));
      if (Math.abs(pageYOffset - want) > 2) mGo(want);
    }, 220);
  }

  addEventListener('scroll', mFromScroll, { passive: true });
  addEventListener('resize', () => {
    mFromScroll();
    mApply();
  });

  let tx0 = 0;
  let ty0 = 0;
  let i0 = 0;
  sec.addEventListener(
    'touchstart',
    (e) => {
      tx0 = e.touches[0].clientX;
      ty0 = e.touches[0].clientY;
      i0 = Math.round(mProgress() * 3);
    },
    { passive: true }
  );
  sec.addEventListener(
    'touchend',
    (e) => {
      if (!MOB.matches || busy || mForce >= 0) return;
      const dx = e.changedTouches[0].clientX - tx0;
      const dy = e.changedTouches[0].clientY - ty0;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const to = Math.min(3, Math.max(0, i0 + (dx < 0 ? 1 : -1)));
      swipeLock = performance.now() + 700;
      mGo(mobY(to));
    },
    { passive: true }
  );
  if (MOB.matches) {
    mShown = -1;
    mShow(0);
    dinfo.classList.add('on');
    mCur = mTarget();
    mApply();
  }
  MOB.addEventListener?.('change', () => {
    mForce = -1;
    mShown = -1;
    mFromScroll();
    mApply();
    if (MOB.matches) dinfo.classList.add('on');
  });

  const SECRET = 4;
  const secretUnit = units[SECRET];
  function reveal(on: boolean) {
    sec!.classList.toggle('reveal', on);
    if (on) secretUnit.removeAttribute('inert');
    else secretUnit.setAttribute('inert', '');
  }

  const openDoor = (i: number) => {
    if (busy || inWall) return;
    const lenis = getLenis();
    const top = MOB.matches ? mobY(Math.min(i, 3)) : sec.getBoundingClientRect().top + pageYOffset;
    const far = Math.abs(pageYOffset - top) > 4;
    if (far) {
      if (lenis) lenis.scrollTo(top, { duration: 0.9, easing: (x) => 1 - Math.pow(1 - x, 3) });
      else scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }
    const t0 = performance.now();
    warm(i);
    const settle = () => {
      if (Math.abs(pageYOffset - top) > 24 && performance.now() - t0 < 1500) return requestAnimationFrame(settle);
      if (!ready[i] && performance.now() - t0 < 4000) return requestAnimationFrame(settle);
      let wait = 0;
      if (MOB.matches) {
        const want = i === SECRET ? SECRET : i;
        const before = mForce >= 0 ? mForce : mIdx;
        if (i === SECRET) {
          reveal(true);
          mForce = SECRET;
        } else mIdx = i;
        mApply();
        if (want !== before) wait = reduced ? 0 : 560;
      } else if (i === SECRET && !sec.classList.contains('reveal')) {
        reveal(true);
        wait = reduced ? 0 : 850;
      }
      setTimeout(() => enter(i), wait);
    };
    requestAnimationFrame(settle);
  };
  (window as unknown as { openDoor?: (i: number) => void }).openDoor = openDoor;

  const HASH_DOOR = SLUGS.indexOf(decodeURIComponent(location.hash.slice(1)));
  if (HASH_DOOR >= 0) {
    try {
      history.replaceState(null, '', location.pathname + location.search + '#works');
    } catch (_) {}
    addEventListener(
      'intro:ready',
      () => {
        warm(HASH_DOOR);
        setTimeout(() => openDoor(HASH_DOOR), 650);
      },
      { once: true }
    );
  }

  function enter(i: number) {
    if (busy) return;
    busy = true;
    warm(i);
    lift();
    showBadge(false);
    doorHoverFn?.(-1);
    sec!.classList.remove('focus');
    units.forEach((u) => u.classList.remove('on'));
    dinfo.classList.remove('on');
    const d = doorsState[i];
    doorsState.forEach((o, k) => {
      if (k !== i) o.s.set(0);
    });
    d.u.classList.add('press');
    setTimeout(() => d.u.classList.remove('press'), 380);
    setTimeout(() => d.s.set(ANG_WALK / ANG), reduced ? 0 : 170);
    setTimeout(() => through(i), reduced ? 0 : 760);
  }

  let walkRaf = 0;
  const dark = $('#passage') as HTMLElement;
  const shade = $('#shade') as HTMLElement;
  const swallow = (e: Event) => e.preventDefault();
  const keysStop = (e: KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key) && !inWall) e.preventDefault();
  };
  function holdScroll(on: boolean) {
    const lenis = getLenis();
    if (on) {
      lenis?.stop();
      addEventListener('wheel', swallow, { passive: false });
      addEventListener('touchmove', swallow, { passive: false });
      addEventListener('keydown', keysStop);
    } else {
      lenis?.start();
      removeEventListener('wheel', swallow);
      removeEventListener('touchmove', swallow);
      removeEventListener('keydown', keysStop);
    }
  }

  const DOC_TITLE = document.title;
  function through(i: number) {
    const u = units[i];
    const r = $('.opening', u)!.getBoundingClientRect();
    const dr = $('.door', u)!.getBoundingClientRect();
    const gapL = Math.min(Math.max(dr.right, r.left), r.right - 6);
    const gw = Math.max(r.right - gapL, 10);
    const gh = r.height;
    const cx = (gapL + r.right) / 2;
    const cy = r.top + gh * 0.5;
    holdScroll(true);
    $('#cord')?.classList.add('away');
    $('.hdr')?.classList.add('away');
    const sr = sec!.getBoundingClientRect();
    sec!.style.transformOrigin = `${cx - sr.left}px ${cy - sr.top}px`;
    sec!.classList.add('through');
    const tx = innerWidth / 2 - cx;
    const ty = innerHeight / 2 - cy;
    const sEnd = Math.max(innerWidth / gw, innerHeight / gh) * 1.15;
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const zoomOf = (e: number) => Math.exp(Math.log(sEnd) * e);
    const t0 = performance.now();
    const D = reduced ? 1 : 1500;
    let handed = false;

    const handoff = () => {
      pick(i);
      if (frameReady && frame) {
        wallv.classList.add('on');
        setTimeout(() => {
          inWall = true;
          wallv.classList.add('live');
          try {
            history.pushState({ wall: 1 }, '', ROUTES[i]);
            pushed = true;
          } catch (_) {
            pushed = false;
          }
          document.title = TITLES[i] + ' — Jeevan A';
          toWall({ wall: 'enter' });
          try {
            frame?.contentWindow?.focus();
          } catch (_) {}
        }, 0);
      } else {
        veil.innerHTML = '';
        veil.className = 'veil veil--glow';
        veil.style.clipPath = 'none';
        veil.style.transition = 'none';
        veil.hidden = false;
        requestAnimationFrame(() => {
          location.href = ROUTES[i];
        });
      }
    };

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / D);
      const e = ease(p);
      const sc = zoomOf(e);
      const f = Math.min(1, e * 1.6);
      sec!.style.transform = `translate(${tx * f}px, ${ty * f}px) scale(${sc})`;
      if (!handed && (sc >= sEnd / 1.15 || p >= 1)) {
        handed = true;
        handoff();
      }
      if (p < 1) walkRaf = requestAnimationFrame(step);
    };
    walkRaf = requestAnimationFrame(step);
  }

  let afterLeave: (() => void) | null = null;
  function leaveWall() {
    if (!inWall) return;
    inWall = false;
    wallv.classList.remove('live');
    document.title = DOC_TITLE;
    const d = doorsState[cur];
    toWall({ wall: 'exit' });
    setTimeout(() => {
      wallv.classList.remove('on');
      setTimeout(() => {
        cancelAnimationFrame(walkRaf);
        const from = sec!.style.transform;
        const backFinished = new Promise<void>((res) => {
          const m = /translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([\d.]+)\)/.exec(from) || ['0', '0', '0', '1'];
          const X = +m[1];
          const Y = +m[2];
          const S = +m[3];
          const t0 = performance.now();
          const D = reduced ? 1 : 1300;
          const ease = (x: number) => 1 - Math.pow(1 - x, 3);
          const step = (now: number) => {
            const p = Math.min(1, (now - t0) / D);
            const e = ease(p);
            const sc = Math.exp(Math.log(S) * (1 - e));
            sec!.style.transform = `translate(${X * (1 - e)}px, ${Y * (1 - e)}px) scale(${sc})`;
            if (p < 1) requestAnimationFrame(step);
            else {
              sec!.style.transform = '';
              res();
            }
          };
          requestAnimationFrame(step);
        });
        backFinished.then(() => {
          cancelAnimationFrame(walkRaf);
          sec!.style.transform = '';
          dark.hidden = true;
          shade.hidden = true;
          sec!.classList.remove('through', 'lift');
          sec!.style.transformOrigin = '';
          d.s.set(0);
          $('#cord')?.classList.remove('away');
          $('.hdr')?.classList.remove('away');
          busy = false;
          holdScroll(false);
          toWall({ wall: 'reset' });
          if (afterLeave) {
            const f = afterLeave;
            afterLeave = null;
            setTimeout(f, 60);
          }
          if (cur === SECRET) {
            if (MOB.matches) {
              mForce = -1;
              mFromScroll();
              mApply();
              setTimeout(() => reveal(false), reduced ? 0 : 580);
            } else setTimeout(() => reveal(false), reduced ? 0 : 500);
            (units[SECRET - 1].querySelector('.doorway') as HTMLElement)?.focus({ preventScroll: true });
          } else d.way.focus({ preventScroll: true });
        });
      }, reduced ? 0 : 360);
    }, reduced ? 0 : 520);
  }

  addEventListener('message', (e) => {
    if (e.source !== frame?.contentWindow || !e.data) return;
    if (e.data.wall === 'go') {
      const to = String(e.data.to || '');
      if (to === 'contact') {
        openModal();
        return;
      }
      const n = to.startsWith('door:') ? +to.slice(5) : -1;
      if (n === cur) return;
      afterLeave = () => {
        if (n >= 0) openDoor(n);
        else scrollToId(to === 'about' ? 'about' : 'home');
      };
    } else if (e.data.wall !== 'close') return;
    if (pushed) {
      pushed = false;
      history.back();
    } else leaveWall();
  });

  addEventListener('popstate', () => {
    if (inWall && !(history.state && history.state.wall)) {
      pushed = false;
      leaveWall();
    }
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && inWall && $('#modal')?.hidden && $('#navm')?.hidden) {
      if (pushed) {
        pushed = false;
        history.back();
      } else leaveWall();
    }
  });

  new MutationObserver(() =>
    frames.forEach((f) => {
      try {
        f?.contentWindow?.postMessage(
          { wall: 'mode', mode: root.dataset.mode === 'dark' ? 'dark' : 'light' },
          location.origin === 'null' ? '*' : location.origin
        );
      } catch (_) {}
    })
  ).observe(root, { attributes: true, attributeFilter: ['data-mode'] });

  addEventListener('pageshow', (e) => {
    if (!busy && !e.persisted) return;
    cancelAnimationFrame(walkRaf);
    dark.hidden = true;
    shade.hidden = true;
    sec!.classList.remove('through');
    sec!.style.transform = '';
    sec!.style.transformOrigin = '';
    reveal(false);
    veil.classList.remove('on');
    veil.hidden = true;
    veil.style.clipPath = '';
    veil.innerHTML = '';
    wallv.classList.remove('on', 'live');
    wallv.style.clipPath = '';
    $('#cord')?.classList.remove('away');
    $('.hdr')?.classList.remove('away');
    doorsState.forEach((d) => d.s.set(0));
    if (busy) {
      busy = false;
      startScroll();
    }
  });

  return { openDoor };
}
