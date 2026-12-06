import { useEffect, useRef, useState } from 'react';
import { gsap, MQ, prefersReducedMotion } from '../lib/gsap';
import './Cursor.css';

/**
 * Context-aware custom cursor: an ink dot plus a label.
 * Any element with data-cursor="word" shows that word while hovered.
 * Links show "read", buttons show "click" unless they set their own.
 * Only on mouse/trackpad devices; touch devices keep the normal behaviour.
 */
export default function Cursor() {
  const dot = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState('');

  useEffect(() => {
    setEnabled(window.matchMedia(MQ.finePointer).matches);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-custom-cursor');
    const el = dot.current;
    const speed = prefersReducedMotion() ? 0.01 : 0.35;
    const xTo = gsap.quickTo(el, 'x', { duration: speed, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: speed, ease: 'power3.out' });

    const onMove = (e) => {
      el.classList.add('is-visible');
      xTo(e.clientX);
      yTo(e.clientY);
    };
    const onOver = (e) => {
      const target = e.target.closest('[data-cursor], a, button, input, textarea');
      if (!target) return setLabel('');
      if (target.matches('input, textarea')) return setLabel('write');
      setLabel(target.dataset.cursor || (target.tagName === 'A' ? 'read' : 'click'));
    };
    const onLeaveWindow = () => el.classList.remove('is-visible');
    const onEnterWindow = () => el.classList.add('is-visible');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);
    document.documentElement.addEventListener('pointerenter', onEnterWindow);
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      document.documentElement.removeEventListener('pointerenter', onEnterWindow);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={dot} className={`cursor ${label ? 'cursor--active' : ''}`} aria-hidden="true">
      <span className="cursor__nib" />
      <span className="cursor__label label">{label}</span>
    </div>
  );
}
