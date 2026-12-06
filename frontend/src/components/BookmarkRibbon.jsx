import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import './BookmarkRibbon.css';

/**
 * Scroll indicator: a bookmark ribbon hanging from the top-right
 * that grows longer as you read further down the page.
 */
export default function BookmarkRibbon() {
  const ribbon = useRef(null);

  useGSAP(() => {
    gsap.set(ribbon.current, { scaleY: 0.04 });
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => gsap.to(ribbon.current, { scaleY: Math.max(0.04, self.progress), duration: 0.3, overwrite: true }),
    });
  });

  return (
    <div className="ribbon" aria-hidden="true">
      <div className="ribbon__strip" ref={ribbon} />
    </div>
  );
}
