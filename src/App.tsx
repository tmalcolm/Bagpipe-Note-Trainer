import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { useEffect, useState } from 'react';
import InstallGuide from '@/components/InstallGuide';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

function isStandaloneApp() {
  const standaloneNavigator = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches || standaloneNavigator.standalone === true;
}

function isGitHubPagesOrigin() {
  return window.location.hostname.endsWith('.github.io');
}

const NOTES = [
  { name: 'Low G', y: 118 },
  { name: 'Low A', y: 108 },
  { name: 'B', y: 98 },
  { name: 'C', y: 88 },
  { name: 'D', y: 78 },
  { name: 'E', y: 68 },
  { name: 'F', y: 58 },
  { name: 'High G', y: 48 },
  { name: 'High A', y: 38 },
];

function pickNote(previous: number) {
  const choices = NOTES.map((_, index) => index).filter((index) => index !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function shuffleNotes(notes: number[]) {
  const shuffled = [...notes];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function StaffCard({ noteIndex }: { noteIndex: number }) {
  const y = NOTES[noteIndex].y;
  const noteX = 319;
  return (
    <svg className="staff-svg" viewBox="0 0 640 190" role="img" aria-label="A single note on a five-line staff">
      <g className="staff-lines">
        {[58, 78, 98, 118, 138].map((line) => <line key={line} x1="80" y1={line} x2="558" y2={line} />)}
      </g>
      {noteIndex === 8 && <line className="ledger" x1={noteX - 29} y1="38" x2={noteX + 28} y2="38" />}
      <ellipse className="note-head" cx={noteX} cy={y} rx="10.5" ry="7.3" transform={`rotate(-18 ${noteX} ${y})`} />
      {y >= 98
        ? <line className="note-stem" x1={noteX + 10} y1={y} x2={noteX + 10} y2={y - 57} />
        : <line className="note-stem" x1={noteX - 10} y1={y} x2={noteX - 10} y2={y + 57} />}
    </svg>
  );
}

function Home() {
  const [noteIndex, setNoteIndex] = useState(() => pickNote(-1));
  const [optionOrder, setOptionOrder] = useState(() => NOTES.map((_, index) => index));
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [cardsSeen, setCardsSeen] = useState(1);
  const isCorrect = checked && selected === noteIndex;

  const submitAnswer = () => {
    if (selected === null || checked) return;
    if (selected === noteIndex) {
      setChecked(true);
      setFeedback(`That’s right — ${NOTES[noteIndex].name}.`);
    } else {
      setFeedback('Not quite. Give it another try.');
    }
  };

  const nextCard = () => {
    setNoteIndex((previous) => pickNote(previous));
    setOptionOrder((current) => shuffleNotes(current));
    setSelected(null);
    setChecked(false);
    setFeedback('');
    setCardsSeen((count) => count + 1);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (/^[1-9]$/.test(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey && !checked) {
        setSelected(optionOrder[Number(event.key) - 1]);
        setFeedback('');
      } else if (event.key === 'Enter') {
        if (isCorrect) nextCard();
        else submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checked, selected, noteIndex, isCorrect, optionOrder]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href={import.meta.env.BASE_URL} aria-label="Fieldnote, note flash cards">
          <span className="brand-mark" aria-hidden="true">♪</span>
          <span className="brand-name">Fieldnote<span className="brand-sub"> / note flash cards</span></span>
        </a>
        <div className="round-count" aria-label={`Card ${cardsSeen}`}>
          <span className="count-dot" aria-hidden="true" /> CARD {String(cardsSeen).padStart(2, '0')}
        </div>
      </header>
      <main className="main-wrap">
        <section className="quiz-panel" aria-label="Note flashcard">
          <div className="score-stage">
            <div className="staff-caption">
              <span className="staff-title">What note is this?</span>
              <span className="staff-hint">GREAT HIGHLAND BAGPIPE</span>
            </div>
            <div className="staff-frame"><StaffCard noteIndex={noteIndex} /></div>
          </div>
          <div className="select-area">
            <div className="select-heading">
              <h2 className={`feedback ${isCorrect ? 'good' : checked ? '' : 'neutral'}`} role="status" aria-live="polite" data-testid="status-answer">
                {feedback || (selected === null ? 'Choose your answer when you’re ready.' : 'Answer selected. Check when you’re ready.')}
              </h2>
            </div>
            <div className="answers-grid" role="group" aria-label="Nine note choices">
              {optionOrder.map((noteIndex) => (
                <button
                  key={NOTES[noteIndex].name}
                  type="button"
                  className="answer-button"
                  aria-pressed={selected === noteIndex}
                  aria-label={NOTES[noteIndex].name}
                  data-testid={`answer-note-${noteIndex}`}
                  onClick={() => {
                    if (checked) return;
                    setSelected(noteIndex);
                    setFeedback('');
                  }}
                >
                  <span>{NOTES[noteIndex].name}</span>
                </button>
              ))}
            </div>
            <div className="action-row">
              {isCorrect ? (
                <button type="button" className="primary-action" onClick={nextCard} data-testid="button-next-card">
                  Next card <span className="action-arrow" aria-hidden="true">→</span>
                </button>
              ) : (
                <button type="button" className="primary-action" onClick={submitAnswer} disabled={selected === null || checked} data-testid="button-check-answer">
                  Check answer <span className="action-arrow" aria-hidden="true">↵</span>
                </button>
              )}
            </div>
          </div>
        </section>
        <div className="footnote">
          <span className="foot-mark">Nine written notes · G4 to A5</span>
          <span>Take your time. Listen with your eyes.</span>
        </div>
      </main>
    </div>
  );
}

function Router() {
  return (
    // Keep a shared shell (sidebar, navbar) outside the boundary so it
    // survives a page crash.
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  const [installedMode, setInstalledMode] = useState(isStandaloneApp);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const isInstallGuidePreview = import.meta.env.DEV && new URLSearchParams(window.location.search).has('install-preview');
  const showInstallGuide = (isGitHubPagesOrigin() || isInstallGuidePreview) && !installedMode;

  useEffect(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)');
    const updateDisplayMode = () => {
      const standaloneNavigator = navigator as Navigator & { standalone?: boolean };
      setInstalledMode(displayMode.matches || standaloneNavigator.standalone === true);
    };
    displayMode.addEventListener('change', updateDisplayMode);
    return () => displayMode.removeEventListener('change', updateDisplayMode);
  }, []);

  useEffect(() => {
    if (!showInstallGuide) return;

    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const clearInstallPrompt = () => setInstallPrompt(null);

    window.addEventListener('beforeinstallprompt', captureInstallPrompt);
    window.addEventListener('appinstalled', clearInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', captureInstallPrompt);
      window.removeEventListener('appinstalled', clearInstallPrompt);
    };
  }, [showInstallGuide]);

  const promptInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <>
      {showInstallGuide ? (
        <InstallGuide onInstall={promptInstall} installPromptAvailable={installPrompt !== null} />
      ) : (
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      )}
    </>
  );
}

export default App;
