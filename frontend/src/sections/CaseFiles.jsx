import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { getChapter, projects, profile } from '../data/portfolio';
import ChapterHead from '../components/ChapterHead';
import { VISUALS } from './CaseVisuals';
import './CaseFiles.css';

/**
 * Chapter 05 — Case Files (Selected projects).
 * On large screens the section pins and the cards scroll sideways as you scroll down.
 * Each card's illustration drifts at its own speed (parallax).
 * On phones and with reduced motion it becomes a normal swipeable row.
 */
export default function CaseFiles() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        const track = root.current.querySelector('.cases__track');
        const distance = () => track.scrollWidth - window.innerWidth;

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.cases__pin',
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const n = Math.min(projects.length, Math.floor(self.progress * projects.length) + 1);
              root.current.querySelector('.cases__counter-now').textContent = String(n).padStart(2, '0');
              root.current.querySelector('.cases__bar').style.transform = `scaleX(${self.progress})`;
            },
          },
        });

        // Parallax inside each card, tied to the horizontal movement
        gsap.utils.toArray('.case__visual').forEach((v) => {
          gsap.fromTo(
            v,
            { xPercent: 10 },
            {
              xPercent: -10,
              ease: 'none',
              scrollTrigger: { trigger: v, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
            }
          );
        });

        // Cards tilt in as they arrive
        gsap.utils.toArray('.case').forEach((card) => {
          gsap.from(card, {
            rotate: 4,
            y: 60,
            ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'left 60%', scrub: true },
          });
        });
      });
    },
    { scope: root }
  );

  return (
    <section id="case-files" className="chapter cases" ref={root} aria-label="Selected projects">
      <ChapterHead chapter={getChapter('case-files')} intro="Things I've built, filed and labelled." />

      <div className="cases__pin">
        <div className="cases__hud label" aria-hidden="true">
          <span>
            case <span className="cases__counter-now">01</span> / {String(projects.length).padStart(2, '0')}
          </span>
          <span className="cases__bar-wrap">
            <span className="cases__bar" />
          </span>
          <span>scroll →</span>
        </div>

        <p className="cases__swipe label" aria-hidden="true">
          swipe the files →
        </p>

        <ol className="cases__track">
          {projects.map((p, i) => {
            const Visual = VISUALS[p.visual];
            return (
              <li className={`case case--${p.visual}`} key={p.id} data-cursor="open">
                <div className="case__tab label">
                  file {String(i + 1).padStart(2, '0')} · {p.context}
                </div>
                <div className="case__visual">{Visual && <Visual />}</div>
                <div className="case__body">
                  <h3 className="case__title">{p.title}</h3>
                  <p className="case__blurb">{p.blurb}</p>
                  {p.tags.length > 0 && (
                    <ul className="case__tags" aria-label="Technologies">
                      {p.tags.map((t) => (
                        <li className="label" key={t}>
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                  {p.link && (
                    <a className="case__link label" href={p.link} target="_blank" rel="noreferrer">
                      view code ↗
                    </a>
                  )}
                </div>
              </li>
            );
          })}

          <li className="case case--next">
            <div className="case__tab label">file {String(projects.length + 1).padStart(2, '0')} · in progress</div>
            <p className="case__next serif">Next chapter, in progress…</p>
            <a className="case__link label" href={profile.github} target="_blank" rel="noreferrer" data-cursor="github">
              follow along on GitHub ↗
            </a>
          </li>
        </ol>
      </div>
    </section>
  );
}
