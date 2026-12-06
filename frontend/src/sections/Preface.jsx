import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { getChapter, preface } from '../data/portfolio';
import ChapterHead from '../components/ChapterHead';
import { Tape } from '../components/Doodles';
import './Preface.css';

/** Turn "some *highlighted* words" into React nodes with <mark> for the *starred* parts. */
function renderMarked(text) {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith('*') ? (
      <mark className="highlight" key={i}>
        {part.slice(1, -1)}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

/**
 * Chapter 02 — Preface (About me).
 * A journal entry. As you scroll, a highlighter sweeps across key words
 * and a pen circles and underlines parts of the page.
 */
export default function Preface() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Paragraphs fade up one by one
        gsap.from('.preface__p', {
          y: 40,
          autoAlpha: 0,
          stagger: 0.15,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.preface__page', start: 'top 75%' },
        });
        // Highlighter: background-size grows from 0% to 100%, scrubbed with scroll
        gsap.utils.toArray('.highlight').forEach((mark) => {
          gsap.fromTo(
            mark,
            { backgroundSize: '0% 100%' },
            { backgroundSize: '100% 100%', ease: 'none', scrollTrigger: { trigger: mark, start: 'top 85%', end: 'top 55%', scrub: true } }
          );
        });
        // Pen annotations draw themselves
        gsap.utils.toArray('.preface__pen path').forEach((path) => {
          const len = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: path, start: 'top 80%', end: 'top 45%', scrub: true } }
          );
        });
      });
    },
    { scope: root }
  );

  return (
    <section id="preface" className="chapter preface" ref={root} aria-label="About me">
      <ChapterHead chapter={getChapter('preface')} intro="A short letter, in place of an introduction." />

      <article className="preface__page">
        <Tape className="preface__tape" color="var(--pink)" />
        <p className="preface__greeting serif">{preface.greeting}</p>
        {preface.paragraphs.map((p, i) => (
          <p className="preface__p" key={i}>
            {renderMarked(p)}
          </p>
        ))}
        <p className="preface__sign serif">{preface.signOff}</p>

        {/* Hand-drawn pen marks (decorative) */}
        <svg className="preface__pen preface__pen--circle" viewBox="0 0 220 90" aria-hidden="true">
          <path d="M20 50 C 20 10, 200 5, 205 45 C 210 85, 30 90, 15 55 C 8 35, 60 15, 120 18" />
        </svg>
        <svg className="preface__pen preface__pen--arrow" viewBox="0 0 160 120" aria-hidden="true">
          <path d="M150 10 C 110 30, 60 50, 30 100 M30 100 L 28 72 M30 100 L 56 90" />
        </svg>
      </article>

      <aside className="preface__margin serif" aria-hidden="true">
        <p>note to self: keep building things that matter.</p>
      </aside>
    </section>
  );
}
