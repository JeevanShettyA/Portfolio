import Lenis from 'lenis';
import { initCalendar } from './scripts/calendar';
import { initCord } from './scripts/cord';
import { initDoors } from './scripts/doors';
import {
  initBackToTop,
  initClock,
  initHoloCard,
  initHoverSprings,
  initLenisScrollTo,
  initLoader,
  initModal,
  initNavMenu,
  initStickyHeader,
} from './scripts/overlays';
import { initPortrait } from './scripts/portrait';
import { initStory } from './scripts/story';
import { getMode, root, setLenis, setMode } from './scripts/utils';

// Adaptive rem grid scale-up above 1920px
const scaleRem = () => {
  if (innerWidth > 1920) root.style.fontSize = (innerWidth / 120).toFixed(2) + 'px';
  else root.style.fontSize = '';
};
scaleRem();
addEventListener('resize', scaleRem);

// Mode initialization
setMode(getMode(), false);

// Scroll & Navigation helpers
const { scrollToId } = initLenisScrollTo();
const { openModal } = initModal();
const doorsApi = initDoors(openModal, scrollToId);

// Core UI & Physics modules
initClock();
initStickyHeader();
initHoverSprings();
initBackToTop(scrollToId);
initNavMenu(openModal, (i) => doorsApi?.openDoor(i), scrollToId);
initHoloCard();
initCalendar();
initPortrait();
initCord();
initStory();
initLoader(openModal);

// Lenis smooth scroll (desktop fine pointer)
if (!matchMedia('(hover: none), (pointer: coarse)').matches && !root.classList.contains('lite')) {
  try {
    const lenis = new Lenis({ smoothWheel: true });
    setLenis(lenis);
    const raf = (t: number) => {
      lenis.raf(t);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  } catch (_) {}
}
