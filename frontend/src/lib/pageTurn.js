/**
 * The "page turn" transition: four colour plates sweep across the screen,
 * the callback runs while the screen is covered (e.g. jump to a chapter),
 * then the plates sweep away.
 * Needs the <PageTurn /> element (id="page-turn") to be on the page.
 */
import { gsap, prefersReducedMotion } from './gsap';

export function turnPage(onCovered) {
  const root = document.getElementById('page-turn');
  if (!root || prefersReducedMotion()) {
    onCovered?.();
    return;
  }
  const plates = root.querySelectorAll('.page-turn__plate');

  gsap
    .timeline({ defaults: { ease: 'power3.inOut' } })
    .set(root, { visibility: 'visible' })
    .fromTo(plates, { xPercent: -101 }, { xPercent: 0, duration: 0.55, stagger: 0.06 })
    .add(() => onCovered?.())
    .to(plates, { xPercent: 101, duration: 0.55, stagger: 0.06 }, '+=0.15')
    .set(root, { visibility: 'hidden' });
}
