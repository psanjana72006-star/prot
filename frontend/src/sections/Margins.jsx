import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { getChapter, education } from '../data/portfolio';
import ChapterHead from '../components/ChapterHead';
import './Margins.css';

/**
 * Chapter 03 — Margins (Education).
 * A timeline drawn as a notebook's red margin line. The line draws itself
 * as you scroll and each entry "stamps" into place.
 */
export default function Margins() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '.timeline__line',
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true } }
        );
        gsap.utils.toArray('.timeline__item').forEach((item) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 78%' } });
          tl.from(item.querySelector('.timeline__stamp'), { scale: 2.2, rotate: -25, autoAlpha: 0, duration: 0.45, ease: 'back.out(2.5)' })
            .from(item.querySelector('.timeline__body'), { x: 40, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, 0.1);
        });
      });
    },
    { scope: root }
  );

  return (
    <section id="margins" className="chapter margins" ref={root} aria-label="Education">
      <ChapterHead chapter={getChapter('margins')} title="Margins" intro="Where I've studied, written down the side of the page." />

      <div className="timeline-wrap">
      <span className="timeline__line" aria-hidden="true" />
      <ol className="timeline">
        {education.map((e, i) => (
          <li className={`timeline__item ${e.future ? 'timeline__item--future' : ''}`} key={e.title}>
            <span className="timeline__stamp label" aria-hidden="true" style={{ '--rot': `${(i % 2 ? 1 : -1) * 6}deg` }}>
              {e.stamp}
            </span>
            <div className="timeline__body">
              <h3 className="timeline__title">{e.title}</h3>
              <p className="timeline__place">{e.place}</p>
              <p className="timeline__detail serif">
                {e.detail}
                {e.year ? ` · ${e.year}` : ''}
              </p>
            </div>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}
