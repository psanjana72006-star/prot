import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger } from './lib/gsap';
import { startSmoothScroll, lockScroll } from './lib/scroll';
import { useMisregistration } from './hooks/useMisregistration';
import { wakeServer } from './lib/api';

import Loader from './components/Loader';
import Cursor from './components/Cursor';
import Menu from './components/Menu';
import BookmarkRibbon from './components/BookmarkRibbon';
import PageTurn from './components/PageTurn';
import EasterEggs from './components/EasterEggs';
import Footer from './components/Footer';

import Hero from './sections/Hero';
import Preface from './sections/Preface';
import Margins from './sections/Margins';
import Toolkit from './sections/Toolkit';
import CaseFiles from './sections/CaseFiles';
import FieldNotes from './sections/FieldNotes';
import Seals from './sections/Seals';
import AfterHours from './sections/AfterHours';
import WriteToMe from './sections/WriteToMe';

/**
 * The whole page, in reading order.
 * Global pieces (cursor, menu, ribbon, transitions, easter eggs) sit around the chapters.
 */
export default function App() {
  const [loaded, setLoaded] = useState(false);

  // Smooth scrolling for the whole page
  useEffect(() => startSmoothScroll(), []);

  // Wake the backend early (free hosting sleeps when idle)
  useEffect(() => wakeServer(), []);

  // Colour-plate misregistration follows the pointer and scroll speed
  useMisregistration();

  // Lock scrolling while the loader is on screen
  useEffect(() => {
    lockScroll(!loaded);
    if (loaded) ScrollTrigger.refresh();
  }, [loaded]);

  // Fonts change text sizes when they arrive, so re-measure scroll positions then
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const onLoaded = useCallback(() => setLoaded(true), []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {!loaded && <Loader onDone={onLoaded} />}
      <Cursor />
      <Menu />
      <BookmarkRibbon />
      <PageTurn />
      <EasterEggs />

      <main id="main">
        <Hero ready={loaded} />
        <Preface />
        <Margins />
        <Toolkit />
        <CaseFiles />
        <FieldNotes />
        <Seals />
        <AfterHours />
        <WriteToMe />
      </main>

      <Footer />
    </>
  );
}
