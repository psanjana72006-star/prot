import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { chapters } from '../data/portfolio';
import { scrollToId, lockScroll } from '../lib/scroll';
import { turnPage } from '../lib/pageTurn';
import MagneticButton from './MagneticButton';
import './Menu.css';

/**
 * Top bar + full-screen "Table of contents" menu.
 * Hovering a chapter washes the page in that chapter's ink.
 * Choosing a chapter plays the page-turn transition and jumps there.
 */
export default function Menu() {
  const [open, setOpen] = useState(false);
  const panel = useRef(null);
  const toggle = useRef(null);
  const tl = useRef(null);

  // Build the open/close animation once. useGSAP reverts it cleanly on unmount
  // (important in React StrictMode, which mounts components twice in development).
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      tl.current = gsap
        .timeline({ paused: true })
        .set(panel.current, { visibility: 'visible' })
        .fromTo(panel.current, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: reduce ? 0 : 0.7, ease: 'power4.inOut' })
        .fromTo('.toc__row', { yPercent: reduce ? 0 : 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: reduce ? 0 : 0.04, duration: reduce ? 0 : 0.5, ease: 'power3.out' }, '-=0.25')
        .eventCallback('onReverseComplete', () => gsap.set(panel.current, { visibility: 'hidden' }));
    },
    { scope: panel }
  );

  useEffect(() => {
    if (!tl.current) return;
    lockScroll(open);
    if (open) {
      tl.current.timeScale(1).play();
      panel.current.querySelector('a')?.focus();
    } else {
      tl.current.timeScale(1.6).reverse();
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    turnPage(() => scrollToId(id, { immediate: true }));
  };

  const setWash = (ink) => panel.current.style.setProperty('--wash', ink);

  // Hide the top bar while reading down the page; bring it back when scrolling up.
  // (Keeps it from sitting on top of text, especially on phones.)
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      setHidden(y > lastY && y > 120);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`topbar ${hidden && !open ? 'topbar--hidden' : ''}`}>
        <a href="#cover" className="topbar__mark" onClick={(e) => go(e, 'cover')} data-cursor="cover" aria-label="Back to the cover">
          S<span>.</span>
        </a>
        <span className="topbar__note label">the open notebook · vol. 1</span>
        <span ref={toggle}>
          <MagneticButton
            className="topbar__toggle label"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="toc"
            cursor={open ? 'close' : 'contents'}
          >
            <span className="topbar__lines" aria-hidden="true" data-open={open} />
            {open ? 'close' : 'contents'}
          </MagneticButton>
        </span>
      </header>

      <nav id="toc" ref={panel} className="toc" aria-label="Table of contents" aria-hidden={!open}>
        <div className="toc__inner">
          <p className="toc__heading label">table of contents · ಪರಿವಿಡಿ</p>
          <ol className="toc__list">
            {chapters.map((c) => (
              <li className="toc__row" key={c.id}>
                <a
                  href={`#${c.id}`}
                  tabIndex={open ? 0 : -1}
                  onClick={(e) => go(e, c.id)}
                  onPointerEnter={() => setWash(c.ink)}
                  onFocus={() => setWash(c.ink)}
                  data-cursor="turn to"
                >
                  <span className="toc__title">{c.title}</span>
                  <span className="toc__dots" aria-hidden="true" />
                  <span className="toc__kn kannada" aria-hidden="true">
                    {c.kannada}
                  </span>
                  <span className="toc__num label">p.{c.num}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>
    </>
  );
}
