import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { getChapter, certifications } from '../data/portfolio';
import ChapterHead from '../components/ChapterHead';
import './Seals.css';

/**
 * Chapter 07 — Seals (Certifications). Added from the resume.
 * Each certification is a rotating wax-seal style badge that presses in on scroll.
 */
export default function Seals() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from('.seal', {
          scale: 1.8,
          autoAlpha: 0,
          rotate: -90,
          duration: 0.7,
          ease: 'back.out(1.6)',
          stagger: 0.15,
          scrollTrigger: { trigger: '.seals__row', start: 'top 75%' },
        });
        // the circular text on each seal slowly spins
        gsap.to('.seal__ring', { rotate: 360, duration: 24, ease: 'none', repeat: -1 });
      });
    },
    { scope: root }
  );

  return (
    <section id="seals" className="chapter seals" ref={root} aria-label="Certifications">
      <ChapterHead chapter={getChapter('seals')} intro="Certificates, pressed into the page." />

      <ul className="seals__row">
        {certifications.map((c, i) => (
          <li className="seal-card" key={c.title}>
            <div className="seal" style={{ '--seal': c.color }} aria-hidden="true">
              <svg className="seal__ring" viewBox="0 0 200 200">
                <defs>
                  <path id={`seal-path-${i}`} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
                </defs>
                <text fontFamily="var(--font-mono)" fontSize="13" fill="currentColor">
                  {/* textLength = circumference (2π × 74 ≈ 465) so the words fit the ring exactly */}
                  <textPath href={`#seal-path-${i}`} textLength="458" lengthAdjust="spacing">
                    CERTIFIED · {c.short} · CERTIFIED · {c.short} ·
                  </textPath>
                </text>
              </svg>
              <span className="seal__core" style={{ color: c.color === 'var(--purple)' ? 'var(--paper)' : undefined }}>
                {c.short}
              </span>
            </div>
            <h3 className="seal-card__title">{c.title}</h3>
            <p className="seal-card__issuer serif">{c.issuer}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
