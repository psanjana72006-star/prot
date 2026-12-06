import PlateText from './PlateText';
import './ChapterHead.css';

/**
 * The heading block every chapter starts with:
 *   ch.04 / toolkit        ಸಾಧನಗಳು
 *   TOOLKIT (in colour plates)
 */
export default function ChapterHead({ chapter, title, intro }) {
  return (
    <header className="chapter-head" data-reveal>
      <div className="chapter-head__meta">
        <span className="label">
          ch.{chapter.num} / {chapter.title.toLowerCase()}
        </span>
        <span className="chapter-head__kn kannada" data-cursor={chapter.title}>
          {chapter.kannada}
        </span>
      </div>
      <PlateText as="h2" text={title || chapter.title} className="chapter-title chapter-head__title" />
      {intro && <p className="chapter-head__intro serif">{intro}</p>}
    </header>
  );
}
