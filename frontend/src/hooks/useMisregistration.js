import { useEffect } from 'react';
import { ScrollTrigger, prefersReducedMotion } from '../lib/gsap';

/**
 * The site's signature effect.
 * Writes two CSS variables on <html>:
 *   --mx / --my : pointer position, from -0.5 to 0.5
 *   --sv        : scroll speed, from -1 to 1
 * <PlateText> layers read these in CSS to drift out of register.
 * It's all CSS transforms, so it's cheap. Disabled for reduced motion.
 */
export function useMisregistration() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = document.documentElement.style;
    let frame = 0;
    let mx = 0;
    let my = 0;

    const onPointer = (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (!frame) {
        frame = requestAnimationFrame(() => {
          root.setProperty('--mx', mx.toFixed(3));
          root.setProperty('--my', my.toFixed(3));
          frame = 0;
        });
      }
    };

    // Track scroll velocity and let it ease back to 0 when scrolling stops.
    let sv = 0;
    let target = 0;
    let rafId = 0;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        target = Math.max(-1, Math.min(1, self.getVelocity() / 3000));
      },
    });
    const tick = () => {
      sv += (target - sv) * 0.12;
      target *= 0.9;
      root.setProperty('--sv', sv.toFixed(3));
      rafId = requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointer);
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(frame);
      st.kill();
    };
  }, []);
}
