/**
 * Smooth scrolling with Lenis, kept in sync with GSAP ScrollTrigger.
 * Lenis is skipped for reduced-motion users and touch devices
 * (native scrolling feels better there).
 */
import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap';

let lenis = null;

export function startSmoothScroll() {
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (prefersReducedMotion() || isTouch) return () => {};

  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);

  const raf = (time) => lenis.raf(time * 1000); // GSAP time is in seconds
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(raf);
    lenis.destroy();
    lenis = null;
  };
}

/** Pause/resume page scrolling (used while the menu or loader is open). */
export function lockScroll(locked) {
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.documentElement.classList.toggle('is-locked', locked);
}

/** Scroll to a section id, smoothly when possible. */
export function scrollToId(id, { immediate = false } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { immediate, duration: 1.4 });
  } else {
    el.scrollIntoView({ behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' });
  }
  // Move keyboard focus to the section for screen-reader and keyboard users.
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}
