import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { profile, chapters } from '../data/portfolio';
import { scrollToId } from '../lib/scroll';
import PlateText from '../components/PlateText';
import MagneticButton from '../components/MagneticButton';
import { RupeeGlyph, WifiGlyph, Paperclip, MusicNote, Star } from '../components/Doodles';
import './Hero.css';

/**
 * Chapter 01 — Cover (homepage).
 * Giant SANJANA in colour plates, Kannada name in outline behind,
 * floating objects, margin note and a "turn the page" call to action.
 * `ready` becomes true once the loader has finished, which starts the intro.
 */
export default function Hero({ ready }) {
  const root = useRef(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Intro: letters rise plate by plate, then the details print in
        gsap
          .timeline({ defaults: { ease: 'power4.out' } })
          .from('.plate__char', { yPercent: 115, rotate: 8, duration: 1.1, stagger: { each: 0.035, from: 'start' } })
          .from('.hero__kn', { autoAlpha: 0, scale: 0.9, duration: 1.4 }, 0.2)
          .from('[data-hero-fade]', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.6)
          .from('.hero__float', { scale: 0, rotate: -30, duration: 0.9, stagger: 0.08, ease: 'back.out(2)' }, 0.7);

        // Floating objects bob gently forever, each at its own pace
        gsap.utils.toArray('.hero__float').forEach((el, i) => {
          gsap.to(el, {
            y: i % 2 ? -18 : 14,
            rotate: i % 2 ? 8 : -6,
            duration: 2.4 + i * 0.4,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
        });

        // Parallax: as you scroll away, layers move at different speeds
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
          .to('.hero__name', { yPercent: 30 }, 0)
          .to('.hero__kn', { yPercent: -40 }, 0)
          .to('.hero__floats', { yPercent: -60 }, 0);
      });
    },
    { scope: root, dependencies: [ready] }
  );

  return (
    <section id="cover" className="hero chapter" ref={root} aria-labelledby="hero-title">
      <div className="hero__kn kannada" aria-hidden="true" data-cursor="Sanjana">
        {profile.kannadaName}
      </div>

      <div className="hero__topline" data-hero-fade>
        <span className="label">ch.{chapters[0].num} / cover</span>
        <span className="label">
          {profile.location}
          <span className="hero__coords"> · 12.97°N 77.59°E</span>
        </span>
      </div>

      <h1 id="hero-title" className="hero__name">
        <PlateText text={profile.name} split />
      </h1>

      <div className="hero__grid">
        <p className="hero__role" data-hero-fade>
          <span className="hero__role-tag label">role</span>
          {profile.role}
        </p>

        <p className="hero__intro" data-hero-fade>
          A notebook of code, stories and experiments. I build things with <mark>Python</mark>, <mark>Java</mark> and{' '}
          <mark>React</mark>, and I like problems that live in the real world.
        </p>

        <p className="hero__margin serif" data-hero-fade>
          ↳ {profile.marginNote}
        </p>

        <div className="hero__cta" data-hero-fade>
          <MagneticButton
            href="#preface"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('preface');
            }}
            cursor="open"
          >
            turn the page <span aria-hidden="true">→</span>
          </MagneticButton>
        </div>
      </div>

      <a
        href="#preface"
        className="hero__scroll label"
        data-hero-fade
        onClick={(e) => {
          e.preventDefault();
          scrollToId('preface');
        }}
        data-cursor="scroll"
      >
        <span className="hero__scroll-line" aria-hidden="true" />
        scroll to read
      </a>

      {/* Decorative floating objects */}
      <div className="hero__floats" aria-hidden="true">
        <RupeeGlyph className="hero__float hero__float--rupee" />
        <WifiGlyph className="hero__float hero__float--wifi" />
        <Paperclip className="hero__float hero__float--clip" />
        <MusicNote className="hero__float hero__float--note" />
        <Star className="hero__float hero__float--star" />
      </div>
    </section>
  );
}
