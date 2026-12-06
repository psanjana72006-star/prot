import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { profile } from '../data/portfolio';
import { scrollToId } from '../lib/scroll';
import PlateText from './PlateText';
import './Footer.css';

/**
 * "The end… for now" — the animated footer.
 * The letters of the name drop in and bounce when the footer appears,
 * then the colour plates settle back into register.
 */
export default function Footer() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from('.plate__char', {
          yPercent: -160,
          rotate: () => gsap.utils.random(-40, 40),
          duration: 1.1,
          ease: 'bounce.out',
          stagger: { each: 0.05, from: 'random' },
          scrollTrigger: { trigger: root.current, start: 'top 80%' },
        });
      });
    },
    { scope: root }
  );

  return (
    <footer className="footer chapter--night" ref={root}>
      <div className="footer__top">
        <p className="footer__end serif">The end… for now.</p>
        <p className="footer__kn kannada" data-cursor="to be continued">
          ಮುಂದುವರಿಯುವುದು
        </p>
      </div>

      <div className="footer__name" aria-hidden="true">
        <PlateText text={profile.name} split />
      </div>

      <div className="footer__bottom label">
        <span>© {new Date().getFullYear()} {profile.fullName}</span>
        <span>built with React, GSAP and Java Spring Boot</span>
        <span className="footer__links">
          <a href={profile.github} target="_blank" rel="noreferrer">github</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">linkedin</a>
          <a href={`mailto:${profile.email}`}>email</a>
        </span>
        <button type="button" className="footer__top-btn label" onClick={() => scrollToId('cover')} data-cursor="back up">
          back to the cover ↑
        </button>
      </div>

      <p className="footer__hint label">psst: try double-clicking the page, or typing my name.</p>
    </footer>
  );
}
