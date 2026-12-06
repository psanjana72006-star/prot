/**
 * Small hand-drawn SVG objects reused around the site.
 * They're plain SVG (no image files), so they're tiny and scale perfectly.
 */

export const RupeeGlyph = (props) => (
  <svg viewBox="0 0 80 80" {...props}>
    <circle cx="40" cy="40" r="36" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="3" />
    <text x="40" y="54" textAnchor="middle" fontSize="40" fontWeight="800" fill="var(--ink)" fontFamily="var(--font-display)">₹</text>
  </svg>
);

export const WifiGlyph = (props) => (
  <svg viewBox="0 0 80 64" fill="none" stroke="var(--purple)" strokeWidth="6" strokeLinecap="round" {...props}>
    <path d="M8 24a46 46 0 0 1 64 0" />
    <path d="M20 36a28 28 0 0 1 40 0" />
    <path d="M32 48a11 11 0 0 1 16 0" />
    <circle cx="40" cy="57" r="3" fill="var(--purple)" />
  </svg>
);

export const Paperclip = (props) => (
  <svg viewBox="0 0 40 100" fill="none" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" {...props}>
    <path d="M28 30v48a10 10 0 0 1-20 0V18a14 14 0 0 1 28 0v52a6 6 0 0 1-12 0V30" />
  </svg>
);

export const MusicNote = (props) => (
  <svg viewBox="0 0 64 80" {...props}>
    <path d="M24 10l32-8v52" fill="none" stroke="var(--ink)" strokeWidth="5" />
    <path d="M24 10v54" stroke="var(--ink)" strokeWidth="5" />
    <ellipse cx="15" cy="64" rx="11" ry="8" fill="var(--pink)" stroke="var(--ink)" strokeWidth="3" />
    <ellipse cx="47" cy="56" rx="11" ry="8" fill="var(--pink)" stroke="var(--ink)" strokeWidth="3" />
  </svg>
);

export const Star = (props) => (
  <svg viewBox="0 0 64 64" {...props}>
    <path d="M32 2l7 21 23 1-18 14 7 22-19-13-19 13 7-22L2 24l23-1z" fill="var(--lime)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

export const Tape = ({ color = 'var(--yellow)', ...props }) => (
  <svg viewBox="0 0 120 34" {...props}>
    <path d="M4 6l112-2-3 26-110 2z" fill={color} opacity="0.85" />
  </svg>
);

/** Hand-drawn squiggles used by the "idle doodles" easter egg */
export const SQUIGGLES = [
  'M5 40 C 25 5, 45 75, 65 40 S 105 5, 125 40',
  'M10 10 L 60 60 M 60 10 L 10 60',
  'M40 5 A 35 35 0 1 1 39.9 5',
  'M5 30 Q 30 0 55 30 T 105 30 T 155 30',
  'M20 60 L 40 10 L 60 60 L 10 25 L 70 25 Z',
];
