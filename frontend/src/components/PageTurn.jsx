import './PageTurn.css';

/** The overlay used by lib/pageTurn.js. Hidden until a transition runs. */
export default function PageTurn() {
  return (
    <div id="page-turn" className="page-turn" aria-hidden="true">
      <span className="page-turn__plate" style={{ background: 'var(--yellow)' }} />
      <span className="page-turn__plate" style={{ background: 'var(--pink)' }} />
      <span className="page-turn__plate" style={{ background: 'var(--purple)' }} />
      <span className="page-turn__plate" style={{ background: 'var(--ink)' }}>
        <span className="page-turn__word kannada">ಮುಂದೆ</span>
      </span>
    </div>
  );
}
