import { useEffect, useRef, useState } from 'react';
import { ComponentRequest } from './components/blood-requests/component-request';
import { IndividualSelectionDirection } from './components/blood-requests/individual-selection-direction';
import CustomScrollbar from './components/scrollbar/custom-scrollbar';
import { TransfusionProtocol } from './components/transfusion-protocol/transfusion-protocol';
import { TransfusionRegistration } from './components/transfusion-registration/transfusion-registration';
import { installPrintKeyboardGuard } from './domain/print-keyboard-guard';
import { SiteNavigation, type AppPage } from './components/site-navigation/site-navigation';

type TransitionPhase = 'idle' | 'leaving' | 'entering';

const TRANSITION_DURATION_MS = 160;

const getPage = (): AppPage => {
  switch (window.location.hash) {
    case '#/registration':
      return 'registration';
    case '#/summary-request':
      return 'summary-request';
    case '#/component-request':
      return 'component-request';
    default:
      return 'protocol';
  }
};

const App = () => {
  useEffect(() => installPrintKeyboardGuard(), []);
  const [page, setPage] = useState<AppPage>(getPage);
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('idle');
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTransitionTimer = () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
    };

    const handleHashChange = () => {
      const nextPage = getPage();
      clearTransitionTimer();
      if (nextPage === page) {
        setTransitionPhase('idle');
        return;
      }

      setTransitionPhase('leaving');

      transitionTimerRef.current = window.setTimeout(() => {
        setPage(nextPage);
        setTransitionPhase('entering');

        requestAnimationFrame(() => {
          requestAnimationFrame(() => setTransitionPhase('idle'));
        });
      }, TRANSITION_DURATION_MS);
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      clearTransitionTimer();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [page]);

  useEffect(() => {
    document.documentElement.dataset.appPage = page;
    return () => {
      delete document.documentElement.dataset.appPage;
    };
  }, [page]);

  return (
    <>
      <SiteNavigation current={page} />
      <div
        className="app-page-transition"
        data-transition-phase={transitionPhase}
        aria-live="polite"
      >
        {page === 'registration' ? (
          <TransfusionRegistration />
        ) : page === 'summary-request' ? (
          <IndividualSelectionDirection />
        ) : page === 'component-request' ? (
          <ComponentRequest />
        ) : (
          <TransfusionProtocol />
        )}
      </div>
      <CustomScrollbar />
    </>
  );
};

export default App;
