import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, MQ } from '../lib/gsap';
import { getChapter, interests, favourites } from '../data/portfolio';
import ChapterHead from '../components/ChapterHead';
import './AfterHours.css';

const FILM_FRAMES = favourites.films.length ? favourites.films : ['opening', 'scene 02', 'interval', 'plot twist', 'scene 47', 'credits'];
const SPINES = favourites.books.length ? favourites.books : ['ಕಥೆ', 'ಕಾದಂಬರಿ', 'ಕವನ', 'ಪುಸ್ತಕ', 'ಓದು', 'ಅಕ್ಷರ'];

/**
 * Chapter 08 — After Hours (Interests / creative gallery). A dark "night page".
 *  - Music: cassette reels spin faster the faster you scroll
 *  - Movies: a film strip that runs sideways, speeding up with scroll
 *  - Journaling: a handwritten line writes itself
 *  - Kannada fiction: a bookshelf; hover pulls a book out
 */
export default function AfterHours() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Cassette reels: base spin + scroll velocity boost
        const reels = gsap.to('.cassette__reel', { rotate: 360, duration: 3, ease: 'none', repeat: -1 });
        // Film strip: endless marquee
        const strip = gsap.to('.film__track', { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });

        // Scrolling pushes the speed up; every frame it eases back toward normal (1).
        let speed = 1;
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            speed = Math.max(speed, 1 + Math.min(6, Math.abs(self.getVelocity()) / 400));
          },
        });
        const settle = () => {
          speed += (1 - speed) * 0.04;
          reels.timeScale(speed);
          strip.timeScale(speed);
        };
        gsap.ticker.add(settle);

        // Journal line writes itself (a clip-path reveal)
        gsap.fromTo(
          '.journal__line',
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: 2.4, ease: 'steps(28)', scrollTrigger: { trigger: '.journal', start: 'top 75%' } }
        );

        // Cards float up with a little parallax
        gsap.utils.toArray('.hours__card').forEach((card, i) => {
          gsap.fromTo(card, { y: 80 + i * 20 }, { y: -20 * (i % 2), ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        // Cleanup when the section unmounts or motion preferences change
        return () => gsap.ticker.remove(settle);
      });
    },
    { scope: root }
  );

  const [music, movies, journal, books] = interests;

  return (
    <section id="after-hours" className="chapter chapter--night hours" ref={root} aria-label="Personal interests">
      <ChapterHead chapter={getChapter('after-hours')} intro="What the notebook looks like after the lights go off." />

      <div className="hours__grid">
        {/* Music */}
        <article className="hours__card hours__card--music">
          <div className="cassette" aria-hidden="true">
            <div className="cassette__label label">side b · {music.title.toLowerCase()}</div>
            <div className="cassette__window">
              <span className="cassette__reel" />
              <span className="cassette__tape" />
              <span className="cassette__reel" />
            </div>
          </div>
          <h3 className="hours__title">{music.title}</h3>
          <p className="hours__note serif">{music.note}</p>
        </article>

        {/* Journaling */}
        <article className="hours__card hours__card--journal journal">
          <div className="journal__page" aria-hidden="true">
            <span className="journal__date label">today</span>
            <p className="journal__line serif">dear diary, today I built something new…</p>
          </div>
          <h3 className="hours__title">{journal.title}</h3>
          <p className="hours__note serif">{journal.note}</p>
        </article>

        {/* Books */}
        <article className="hours__card hours__card--books">
          <div className="shelf" aria-hidden={!favourites.books.length}>
            {SPINES.map((s, i) => (
              <span className={`shelf__book ${favourites.books.length ? '' : 'kannada'}`} key={s} style={{ '--h': `${70 + ((i * 13) % 30)}%`, '--i': i }} data-cursor="read">
                <span className="shelf__spine">{s}</span>
              </span>
            ))}
          </div>
          <h3 className="hours__title">{books.title}</h3>
          <p className="hours__note serif">{books.note}</p>
        </article>
      </div>

      {/* Movies: full-width film strip */}
      <div className="film" aria-label={movies.title}>
        <div className="film__track" aria-hidden={!favourites.films.length}>
          {[...FILM_FRAMES, ...FILM_FRAMES].map((f, i) => (
            <span className="film__frame" key={i}>
              <span className="label">{f}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="film__caption">
        <h3 className="hours__title">{movies.title}</h3>
        <p className="hours__note serif">{movies.note}</p>
      </div>
    </section>
  );
}
