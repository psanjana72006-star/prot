import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { getChapter, internship } from '../data/portfolio';
import ChapterHead from '../components/ChapterHead';
import { Paperclip } from '../components/Doodles';
import './FieldNotes.css';

/**
 * Chapter 06 — Field Notes (Internship).
 * A work log slides out of a folder and the dates get stamped on.
 */
export default function FieldNotes() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: '.log', start: 'top 72%' } })
          .from('.log__sheet', { yPercent: 35, rotate: -6, autoAlpha: 0, duration: 0.9, ease: 'power3.out' })
          .from('.log__stamp', { scale: 3, rotate: -40, autoAlpha: 0, duration: 0.35, ease: 'power4.in' }, '-=0.2')
          .to('.log__sheet', { x: 6, duration: 0.06, yoyo: true, repeat: 3 }) // the thud of the stamp
          .from('.log__note', { x: -20, autoAlpha: 0, stagger: 0.12, duration: 0.5 }, '-=0.1');
      });
    },
    { scope: root }
  );

  return (
    <section id="field-notes" className="chapter field" ref={root} aria-label="Internship experience">
      <ChapterHead chapter={getChapter('field-notes')} intro="Notes from my first time working on a real team." />

      <div className="log">
        <div className="log__folder" aria-hidden="true" />
        <article className="log__sheet">
          <Paperclip className="log__clip" aria-hidden="true" />
          <div className="log__stamp" aria-label={`From ${internship.from} to ${internship.to}`}>
            <span>{internship.from}</span>
            <span aria-hidden="true">↓</span>
            <span>{internship.to}</span>
          </div>

          <p className="label log__kicker">work log · {internship.role.toLowerCase()}</p>
          <h3 className="log__company">{internship.company}</h3>
          <p className="log__project">
            <span className="label">project</span> {internship.project}
          </p>

          <ul className="log__notes">
            {internship.notes.map((n) => (
              <li className="log__note serif" key={n}>
                {n}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
