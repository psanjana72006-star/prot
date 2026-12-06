import { useRef } from 'react';

/**
 * Illustrations for each project card in Case Files.
 * All drawn with SVG/CSS: original artwork, no real banknote images.
 */

/** Currency Detection: a "UV scanner" follows the pointer and reveals hidden marks. */
export function ScannerVisual() {
  const ref = useRef(null);
  const onMove = (e) => {
    // Measure the hidden layer itself, because the mask is positioned inside it
    const r = ref.current.querySelector('.viz__uv').getBoundingClientRect();
    ref.current.style.setProperty('--sx', `${((e.clientX - r.left) / r.width) * 100}%`);
    ref.current.style.setProperty('--sy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <div className="viz viz--scanner" ref={ref} onPointerMove={onMove} data-cursor="scan" aria-hidden="true">
      {/* the visible note (stylised, not a real design) */}
      <svg className="viz__note" viewBox="0 0 320 150">
        <rect x="4" y="4" width="312" height="142" rx="10" fill="#f6d9c4" stroke="var(--ink)" strokeWidth="3" />
        <rect x="18" y="18" width="284" height="114" rx="6" fill="none" stroke="#c98d6b" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="236" cy="75" r="40" fill="#efc4a6" stroke="#c98d6b" strokeWidth="2" />
        <text x="236" y="92" textAnchor="middle" fontSize="48" fontWeight="800" fill="#8a4b2c" fontFamily="var(--font-display)">₹</text>
        <text x="36" y="58" fontSize="13" fill="#8a4b2c" fontFamily="var(--font-mono)">SPECIMEN · NOT LEGAL TENDER</text>
        <text x="36" y="104" fontSize="40" fontWeight="800" fill="#8a4b2c" fontFamily="var(--font-display)">₹ 000</text>
      </svg>
      {/* the hidden layer, only visible inside the scanner circle */}
      <svg className="viz__uv" viewBox="0 0 320 150">
        <rect x="4" y="4" width="312" height="142" rx="10" fill="#1b0b3a" />
        <rect x="150" y="4" width="8" height="142" fill="var(--lime)" />
        <circle cx="236" cy="75" r="40" fill="none" stroke="var(--pink)" strokeWidth="3" strokeDasharray="6 5" />
        <text x="36" y="60" fontSize="14" fill="var(--lime)" fontFamily="var(--font-mono)">image → features</text>
        <text x="36" y="84" fontSize="14" fill="var(--yellow)" fontFamily="var(--font-mono)">k-NN · CNN</text>
        <text x="36" y="108" fontSize="14" fill="var(--pink)" fontFamily="var(--font-mono)">→ genuine / fake</text>
      </svg>
      <span className="viz__scanline" />
    </div>
  );
}

/** PayPulse: a payment pulse line that keeps drawing */
export function PulseVisual() {
  return (
    <div className="viz viz--pulse" aria-hidden="true">
      <svg viewBox="0 0 320 120">
        <polyline
          className="viz__pulse-line"
          points="0,70 60,70 80,70 95,25 110,100 125,50 140,70 200,70 215,40 228,90 240,70 320,70"
        />
        <text x="252" y="38" fontSize="34" fontWeight="800" fill="var(--ink)" fontFamily="var(--font-display)">₹</text>
      </svg>
    </div>
  );
}

/** To-Do List: tasks tick themselves off on hover */
export function ChecklistVisual() {
  return (
    <div className="viz viz--checklist" aria-hidden="true">
      {['add a task', 'track it', 'organise the day'].map((t, i) => (
        <span className="viz__task" key={t} style={{ '--d': `${i * 0.25}s` }}>
          <span className="viz__box" />
          {t}
        </span>
      ))}
    </div>
  );
}

/** Dossier: a folder whose papers slide out on hover */
export function FolderVisual() {
  return (
    <div className="viz viz--folder" aria-hidden="true">
      <span className="viz__paper viz__paper--1" />
      <span className="viz__paper viz__paper--2" />
      <span className="viz__folder-front">
        <span className="label">dossier</span>
      </span>
    </div>
  );
}

export const VISUALS = {
  scanner: ScannerVisual,
  pulse: PulseVisual,
  checklist: ChecklistVisual,
  folder: FolderVisual,
};
