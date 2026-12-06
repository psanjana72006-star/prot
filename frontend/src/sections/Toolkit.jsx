import { useRef, useState } from 'react';
import { gsap, useGSAP, Draggable, MQ } from '../lib/gsap';
import { getChapter, skills } from '../data/portfolio';
import ChapterHead from '../components/ChapterHead';
import './Toolkit.css';

/**
 * Chapter 04 — Toolkit (Technical skills).
 * Skills are stickers on a desk. With a mouse you can drag and throw them;
 * hovering, focusing or tapping one shows where the skill was actually used.
 * No fake percentage bars.
 */
export default function Toolkit() {
  const root = useRef(null);
  const [active, setActive] = useState(skills[0]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Stickers get slapped onto the desk when it scrolls into view
        gsap.from('.sticker', {
          scale: 0,
          rotate: () => gsap.utils.random(-60, 60),
          duration: 0.6,
          ease: 'back.out(2.2)',
          stagger: { each: 0.06, from: 'random' },
          scrollTrigger: { trigger: '.desk', start: 'top 70%' },
        });
      });

      mm.add(`${MQ.motion} and ${MQ.finePointer}`, () => {
        const drags = Draggable.create('.sticker', {
          bounds: '.desk',
          inertia: true,
          zIndexBoost: true,
          onPress() {
            gsap.to(this.target, { scale: 1.08, rotate: '+=4', duration: 0.2 });
          },
          onRelease() {
            // a little wobble when dropped
            gsap.to(this.target, { scale: 1, rotate: gsap.utils.random(-10, 10), duration: 0.8, ease: 'elastic.out(1, 0.4)' });
          },
        });
        return () => drags.forEach((d) => d.kill());
      });
    },
    { scope: root }
  );

  const groups = [...new Set(skills.map((s) => s.group))];

  return (
    <section id="toolkit" className="chapter toolkit" ref={root} aria-label="Technical skills">
      <ChapterHead chapter={getChapter('toolkit')} intro="Stickers from my pencil case. Pick one up, or hover to see where I've used it." />

      <div className="toolkit__layout">
        <div className="desk" role="group" aria-label="Skills">
          {skills.map((s, i) => (
            <button
              type="button"
              key={s.name}
              className={`sticker ${s.color === 'var(--purple)' ? 'sticker--dark' : ''} ${active.name === s.name ? 'is-active' : ''}`}
              style={{
                '--bg': s.color,
                '--rot': `${((i * 37) % 21) - 10}deg`,
                gridColumn: (i % 4) + 1,
              }}
              onPointerEnter={() => setActive(s)}
              onFocus={() => setActive(s)}
              onClick={() => setActive(s)}
              data-cursor="grab"
            >
              <span className="sticker__group label">{s.group}</span>
              <span className="sticker__name">{s.name}</span>
            </button>
          ))}
        </div>

        <aside className="toolkit__card" aria-live="polite">
          <p className="label">used in →</p>
          <h3 className="toolkit__card-title">{active.name}</h3>
          <p className="toolkit__card-text serif">{active.usedIn}</p>
          <ul className="toolkit__groups label">
            {groups.map((g) => (
              <li key={g}>
                {g}: {skills.filter((s) => s.group === g).map((s) => s.name).join(', ')}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
