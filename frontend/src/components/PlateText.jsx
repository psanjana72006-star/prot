import './PlateText.css';

/**
 * Text printed as three overlapping "colour plates" (yellow, pink, purple),
 * like a risograph print that's slightly out of register.
 *
 * Screen readers hear the text once; the three visual copies are aria-hidden.
 *
 * Props:
 *  - text:  the words to print
 *  - as:    which HTML tag to use (h1, h2, span...)
 *  - split: wrap every letter in a span so GSAP can animate letters (.plate__char)
 */
export default function PlateText({ text, as: Tag = 'span', split = false, className = '' }) {
  const renderLayer = (variant) => (
    <span className={`plate__layer plate__layer--${variant}`} aria-hidden="true">
      {split
        ? [...text].map((ch, i) => (
            <span className="plate__char" key={i}>
              {ch === ' ' ? ' ' : ch}
            </span>
          ))
        : text}
    </span>
  );

  return (
    <Tag className={`plate ${className}`}>
      <span className="sr-only">{text}</span>
      {/* The first layer sits in normal flow and gives the element its size */}
      {renderLayer('yellow')}
      {renderLayer('pink')}
      {renderLayer('purple')}
    </Tag>
  );
}
