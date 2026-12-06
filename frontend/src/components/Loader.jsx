import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import './Loader.css';

/**
 * "Printing…" loader.
 * Colour plates print one after another while a counter runs 000 → 100,
 * then the whole sheet lifts away to reveal the cover.
 * Calls onDone() when finished. Skipped instantly for reduced motion.
 */
export default function Loader({ onDone }) {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        onDone();
        return;
      }
      const counter = { value: 0 };
      const out = root.current.querySelector('.loader__count');

      gsap
        .timeline({ onComplete: onDone })
        .to(counter, {
          value: 100,
          duration: 1.9,
          ease: 'power2.inOut',
          onUpdate: () => (out.textContent = String(Math.round(counter.value)).padStart(3, '0')),
        })
        .from('.loader__plate', { yPercent: 100, duration: 0.6, stagger: 0.32, ease: 'power3.out' }, 0)
        .from('.loader__glyph', { scale: 0.6, autoAlpha: 0, duration: 0.8, ease: 'back.out(2)' }, 0.2)
        // plates jitter out of register, then settle
        .to('.loader__plate', { x: () => gsap.utils.random(-14, 14), duration: 0.12, stagger: 0.04, yoyo: true, repeat: 1 }, '-=0.3')
        .to(root.current, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '+=0.1');
    },
    { scope: root }
  );

  return (
    <div className="loader" ref={root} role="status" aria-label="Loading the notebook">
      <div className="loader__plates" aria-hidden="true">
        <span className="loader__plate" style={{ background: 'var(--yellow)' }} />
        <span className="loader__plate" style={{ background: 'var(--pink)' }} />
        <span className="loader__plate" style={{ background: 'var(--purple)' }} />
        <span className="loader__plate" style={{ background: 'var(--ink)' }} />
      </div>
      <span className="loader__glyph kannada" aria-hidden="true">
        ಸ
      </span>
      <div className="loader__meta label">
        <span>printing the notebook…</span>
        <span className="loader__count">000</span>
      </div>
    </div>
  );
}
