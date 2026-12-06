import { useEffect } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { SQUIGGLES } from './Doodles';
import './EasterEggs.css';

const INKS = ['#FFD60A', '#FF4FA3', '#6B2BFF', '#B8F23A', '#FF5B1F'];
const SECRET = 'sanjana';
const IDLE_MS = 20000;

/**
 * The small surprises:
 *  1. Double-click anywhere → a riso ink blot that fades away.
 *  2. Type "sanjana" → colour-plate confetti.
 *  3. Stay idle ~20s → doodles slowly appear in the margins.
 *  4. Switch tabs → the tab title asks you to come back.
 * Renders nothing itself; it just adds elements to a layer when needed.
 */
export default function EasterEggs() {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const layer = document.createElement('div');
    layer.className = 'eggs';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);

    // 1. Ink blot
    const onDblClick = (e) => {
      if (e.target.closest('input, textarea, button, a')) return;
      const blot = document.createElement('span');
      blot.className = 'eggs__blot';
      blot.style.left = `${e.clientX}px`;
      blot.style.top = `${e.clientY}px`;
      blot.style.background = gsap.utils.random(INKS);
      blot.style.borderRadius = Array.from({ length: 4 }, () => `${gsap.utils.random(35, 65, 1)}%`).join(' ');
      layer.appendChild(blot);
      gsap
        .timeline({ onComplete: () => blot.remove() })
        .fromTo(blot, { scale: 0, rotate: gsap.utils.random(-40, 40) }, { scale: 1, duration: reduce ? 0 : 0.35, ease: 'back.out(3)' })
        .to(blot, { autoAlpha: 0, scale: 1.3, duration: 1.6, ease: 'power1.in' }, '+=0.8');
    };

    // 2. Secret word
    let typed = '';
    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      typed = (typed + e.key.toLowerCase()).slice(-SECRET.length);
      if (typed === SECRET && !reduce) confetti();
    };
    const confetti = () => {
      for (let i = 0; i < 70; i++) {
        const bit = document.createElement('span');
        bit.className = 'eggs__bit';
        bit.style.background = gsap.utils.random(INKS);
        bit.style.left = `${window.innerWidth / 2}px`;
        bit.style.top = `${window.innerHeight / 2}px`;
        if (i % 3 === 0) bit.style.borderRadius = '50%';
        layer.appendChild(bit);
        gsap.to(bit, {
          x: gsap.utils.random(-window.innerWidth / 2, window.innerWidth / 2),
          y: gsap.utils.random(-window.innerHeight / 2, window.innerHeight / 1.5),
          rotate: gsap.utils.random(-540, 540),
          duration: gsap.utils.random(1.2, 2.2),
          ease: 'power3.out',
          onComplete: () => gsap.to(bit, { autoAlpha: 0, duration: 0.6, onComplete: () => bit.remove() }),
        });
      }
    };

    // 3. Idle doodles
    let idleTimer;
    let doodleTimer;
    const drawDoodle = () => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 160 80');
      svg.classList.add('eggs__doodle');
      const left = Math.random() < 0.5;
      svg.style.left = left ? `${gsap.utils.random(1, 8)}vw` : 'auto';
      svg.style.right = left ? 'auto' : `${gsap.utils.random(3, 10)}vw`;
      svg.style.top = `${gsap.utils.random(15, 80)}vh`;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', gsap.utils.random(SQUIGGLES));
      path.setAttribute('stroke', gsap.utils.random(INKS));
      svg.appendChild(path);
      layer.appendChild(svg);
      const len = path.getTotalLength();
      gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut' });
      doodleTimer = setTimeout(drawDoodle, 2500);
    };
    const clearDoodles = () => {
      clearTimeout(doodleTimer);
      layer.querySelectorAll('.eggs__doodle').forEach((d) =>
        gsap.to(d, { autoAlpha: 0, duration: 0.4, onComplete: () => d.remove() })
      );
    };
    const resetIdle = () => {
      clearTimeout(idleTimer);
      clearDoodles();
      if (!reduce) idleTimer = setTimeout(drawDoodle, IDLE_MS);
    };
    const activity = ['pointermove', 'keydown', 'scroll', 'touchstart'];
    activity.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));
    resetIdle();

    // 4. Tab title
    const originalTitle = document.title;
    const onVisibility = () => {
      document.title = document.hidden ? "come back, the chapter isn't over" : originalTitle;
    };

    window.addEventListener('dblclick', onDblClick);
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearTimeout(idleTimer);
      clearTimeout(doodleTimer);
      activity.forEach((ev) => window.removeEventListener(ev, resetIdle));
      window.removeEventListener('dblclick', onDblClick);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
      document.title = originalTitle;
      layer.remove();
    };
  }, []);

  return null;
}
