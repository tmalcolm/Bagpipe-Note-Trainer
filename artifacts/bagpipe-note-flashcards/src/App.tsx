import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { useEffect, useState } from 'react';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();

const NOTES = [
  { name: 'Low G', y: 118 },
  { name: 'Low A', y: 128 },
  { name: 'B', y: 98 },
  { name: 'C', y: 108 },
  { name: 'D', y: 78 },
  { name: 'E', y: 88 },
  { name: 'F', y: 58 },
  { name: 'High G', y: 48 },
  { name: 'High A', y: 38 },
];

function pickNote(previous: number) {
  const choices = NOTES.map((_, index) => index).filter((index) => index !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function StaffCard({ noteIndex }: { noteIndex: number }) {
  const y = NOTES[noteIndex].y;
  return (
    <svg className="staff-svg" viewBox="0 0 640 190" role="img" aria-label="A single note on a five-line treble staff">
      <g className="staff-lines">
        {[58, 78, 98, 118, 138].map((line) => <line key={line} x1="80" y1={line} x2="558" y2={line} />)}
      </g>
      <text className="clef" x="83" y="140">𝄞</text>
      {noteIndex === 8 && <line className="ledger" x1="350" y1="38" x2="407" y2="38" />}
      <ellipse className="note-head" cx="379" cy={y} rx="10.5" ry="7.3" transform={`rotate(-18 379 ${y})`} />
      {y >= 98
        ? <line className="note-stem" x1="389" y1={y} x2="389" y2={y - 57} />
        : <line className="note-stem" x1="369" y1={y} x2="369" y2={y + 57} />}
    </svg>
  );
}

function Home() {
  const [noteIndex, setNoteIndex] = useState(() => pickNote(-1));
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
    setSelected(null);
    setChecked(false);
    setFeedback('');
    setCardsSeen((count) => count + 1);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (/^[1-9]$/.test(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey && !checked) {
        setSelected(Number(event.key) - 1);
        setFeedback('');
      } else if (event.key === 'Enter') {
        if (isCorrect) nextCard();
        else submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checked, selected, noteIndex, isCorrect]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href={import.meta.env.BASE_URL} aria-label="Fieldnote, bagpipe note practice">
          <span className="brand-mark" aria-hidden="true">♪</span>
          <span className="brand-name">Fieldnote<span className="brand-sub"> / note practice</span></span>
        </a>
        <span className="header-tag">Great Highland bagpipe · written pitch</span>
      </header>
      <main className="main-wrap">
        <div className="intro-row">
          <div>
            <p className="eyebrow">A little practice, every day</p>
            <h1 className="page-title">Read the note.</h1>
            <p className="intro-note">Name the written note on the stave.</p>
          </div>
          <div className="round-count" aria-label={`Card ${cardsSeen}`}>
            <span className="count-dot" aria-hidden="true" /> CARD {String(cardsSeen).padStart(2, '0')}
          </div>
        </div>
        <section className="quiz-panel" aria-label="Note flashcard">
          <div className="panel-top">
            <span className="panel-label">Treble clef · one note</span>
            <span className="panel-badge">Practice mode</span>
          </div>
          <div className="score-stage">
            <div className="staff-caption">
              <span className="staff-title">What note is this?</span>
              <span className="staff-hint">GREAT HIGHLAND BAGPIPE</span>
            </div>
            <div className="staff-frame"><StaffCard noteIndex={noteIndex} /></div>
          </div>
          <div className="select-area">
            <div className="select-heading">
              <h2 className="select-title">Choose a note</h2>
              <span className="keyboard-hint">Select with 1–9 on your keyboard</span>
            </div>
            <div className="answers-grid" role="group" aria-label="Nine note choices">
              {NOTES.map((note, index) => (
                <button
                  key={note.name}
                  type="button"
                  className="answer-button"
                  aria-pressed={selected === index}
                  aria-label={`${note.name}, option ${index + 1}`}
                  data-testid={`answer-note-${index}`}
                  onClick={() => {
                    if (checked) return;
                    setSelected(index);
                    setFeedback('');
                  }}
                >
                  <span className="answer-key" aria-hidden="true">{index + 1}</span>
                  <span>{note.name}</span>
                </button>
              ))}
            </div>
            <div className="action-row">
              <p className={`feedback ${isCorrect ? 'good' : checked ? '' : 'neutral'}`} role="status" aria-live="polite" data-testid="status-answer">
                {feedback || (selected === null ? 'Choose your answer when you’re ready.' : 'Answer selected. Check when you’re ready.')}
              </p>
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
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
