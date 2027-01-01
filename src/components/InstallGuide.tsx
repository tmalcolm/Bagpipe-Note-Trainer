import { useRef, useState } from "react";
import "./install-guide.css";

type InstallGuideProps = {
  onInstall?: () => void;
  installPromptAvailable?: boolean;
};

type GuidePath = {
  id: string;
  label: string;
  device: string;
  title: string;
  note?: string;
  steps: string[];
};

const paths: GuidePath[] = [
  {
    id: "desktop-chrome",
    label: "Chrome · desktop",
    device: "DESKTOP",
    title: "Install from Chrome",
    steps: [
      "Open the More menu (⋮) in the top-right corner.",
      "Choose Cast, save, and share, then Install page as app…",
      "Choose Install in the confirmation window.",
    ],
  },
  {
    id: "desktop-edge",
    label: "Edge · desktop",
    device: "DESKTOP",
    title: "Install from Edge",
    steps: [
      "Open Settings and more (…) in the top-right corner.",
      "Choose More tools, then Apps, then Install this site as an app.",
      "Choose Install to confirm.",
    ],
  },
  {
    id: "desktop-safari",
    label: "Safari · Mac",
    device: "MACOS SONOMA 14+",
    title: "Add Fieldnote to your Dock",
    steps: [
      "In Safari, open the File menu.",
      "Choose Add to Dock. You can also use Share, then Add to Dock.",
      "Choose Add in the confirmation window.",
    ],
  },
  {
    id: "ios-safari",
    label: "Safari · iPhone / iPad",
    device: "IPHONE / IPAD",
    title: "Add to your Home Screen",
    steps: [
      "Tap Share at the bottom of Safari (or at the top on iPad).",
      "Scroll and tap Add to Home Screen.",
      "If shown, turn on Open as Web App, then tap Add.",
    ],
  },
  {
    id: "android-chrome",
    label: "Chrome · Android",
    device: "ANDROID",
    title: "Install from Chrome",
    steps: [
      "Tap the More menu (⋮) in Chrome.",
      "Tap Install and create shortcut.",
      "Tap Install to add Fieldnote to your device.",
    ],
  },
  {
    id: "ios-chrome",
    label: "Chrome · iPhone / iPad",
    device: "IPHONE / IPAD",
    title: "Add with Chrome",
    note: "Chrome may add a shortcut rather than a standalone web app. If it doesn’t open standalone, use Safari and turn on Open as Web App when adding it.",
    steps: [
      "Tap Share in Chrome.",
      "Tap Add to Home Screen.",
      "Tap Add in the top-right corner.",
    ],
  },
];

function getSuggestedPath() {
  if (typeof navigator === "undefined") return "desktop-chrome";
  const ua = navigator.userAgent;
  const isAppleMobile = /iPad|iPhone|iPod/i.test(ua)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isAppleMobile) {
    return /CriOS/i.test(ua) ? "ios-chrome" : "ios-safari";
  }
  if (/Android/i.test(ua)) return "android-chrome";
  if (/Edg/i.test(ua)) return "desktop-edge";
  if (/Chrome/i.test(ua)) return "desktop-chrome";
  if (/Macintosh|Mac OS X/i.test(ua)) return "desktop-safari";
  return "desktop-chrome";
}

function MenuIllustration({ pathId }: { pathId: string }) {
  const isPhone = pathId.startsWith("ios-") || pathId === "android-chrome";
  const app = pathId === "ios-safari" || pathId === "desktop-safari" ? "Safari" : pathId === "desktop-edge" ? "Edge" : "Chrome";

  if (isPhone) {
    const safari = pathId === "ios-safari";
    const chrome = pathId === "ios-chrome";
    return (
      <svg className="ig-illustration" viewBox="0 0 480 260" role="img" aria-label={`Illustration of ${app} showing the Add to Home Screen action`}>
        <rect x="133" y="10" width="214" height="240" rx="27" fill="#293c31" />
        <rect x="141" y="20" width="198" height="220" rx="21" fill="#f6f4ec" />
        <rect x="213" y="27" width="54" height="5" rx="3" fill="#d7d6ce" />
        <text x="240" y="57" textAnchor="middle" className="ig-svg-muted">tmalcolm.github.io/Bagpipe-Note-Trainer</text>
        <rect x="158" y="70" width="164" height="72" rx="8" fill="#e6ebe2" />
        <text x="174" y="96" className="ig-svg-small">Fieldnote</text>
        <text x="174" y="116" className="ig-svg-muted">Note flash cards</text>
        <rect x="151" y="151" width="178" height="78" rx="13" fill="#fffefa" stroke="#d9d8cf" />
        <text x="164" y="169" className="ig-svg-muted">{safari ? "Safari" : chrome ? "Share" : "Chrome · menu"}</text>
        <line x1="161" y1="177" x2="319" y2="177" stroke="#ece9df" />
        <rect x="158" y="182" width="164" height="34" rx="5" fill="#e8efe7" />
        <rect x="169" y="191" width="16" height="16" rx="3" fill="#4e715c" />
        <path d="M177 194v10m-5-5h10" stroke="#fffdf6" strokeWidth="1.5" />
        <text x="193" y="203" className="ig-svg-action">{safari ? "Add to Home Screen" : chrome ? "Add to Home Screen" : "Install"}</text>
        <path d="M327 197h18" stroke="#b28a4d" strokeWidth="2" />
        <circle cx="348" cy="197" r="4" fill="#b28a4d" />
        <text x="240" y="235" textAnchor="middle" className="ig-svg-caption">{safari ? "SHARE SHEET" : chrome ? "SHARE MENU" : "MORE MENU"}</text>
      </svg>
    );
  }

  if (pathId === "desktop-safari") {
    return (
      <svg className="ig-illustration" viewBox="0 0 480 260" role="img" aria-label="Illustration of Safari on Mac showing File and Add to Dock">
        <rect x="45" y="22" width="390" height="216" rx="10" fill="#293c31" />
        <rect x="52" y="29" width="376" height="202" rx="6" fill="#f7f5ee" />
        <circle cx="65" cy="41" r="3" fill="#c98170" /><circle cx="76" cy="41" r="3" fill="#d4b46c" /><circle cx="87" cy="41" r="3" fill="#91a68f" />
        <text x="112" y="45" className="ig-svg-muted">Safari</text>
        <rect x="66" y="56" width="348" height="25" rx="6" fill="#eae8df" />
        <text x="240" y="73" textAnchor="middle" className="ig-svg-muted">tmalcolm.github.io/Bagpipe-Note-Trainer</text>
        <rect x="69" y="48" width="54" height="116" rx="5" fill="#fffefa" stroke="#d9d8cf" />
        <text x="79" y="66" className="ig-svg-small">File</text>
        <line x1="75" y1="73" x2="117" y2="73" stroke="#ece9df" />
        <text x="78" y="89" className="ig-svg-muted">New Window</text>
        <text x="78" y="105" className="ig-svg-muted">Open File…</text>
        <rect x="72" y="111" width="49" height="21" rx="3" fill="#e8efe7" />
        <text x="77" y="125" className="ig-svg-action">Add to Dock</text>
        <path d="M125 121h20" stroke="#b28a4d" strokeWidth="2" /><circle cx="148" cy="121" r="4" fill="#b28a4d" />
        <rect x="164" y="112" width="225" height="88" rx="5" fill="#e6ebe2" />
        <text x="184" y="145" className="ig-svg-small">A quieter way to practise.</text>
        <text x="184" y="166" className="ig-svg-muted">Your notes, ready when you are.</text>
        <text x="240" y="220" textAnchor="middle" className="ig-svg-caption">SAFARI · FILE MENU</text>
      </svg>
    );
  }

  const edge = pathId === "desktop-edge";
  return (
    <svg className="ig-illustration" viewBox="0 0 480 260" role="img" aria-label={`Illustration of ${app} showing the install app menu action`}>
      <rect x="38" y="24" width="404" height="214" rx="10" fill="#293c31" />
      <rect x="45" y="31" width="390" height="200" rx="6" fill="#f7f5ee" />
      <circle cx="59" cy="44" r="3" fill="#c98170" /><circle cx="70" cy="44" r="3" fill="#d4b46c" /><circle cx="81" cy="44" r="3" fill="#91a68f" />
      <rect x="95" y="35" width="283" height="19" rx="7" fill="#eae8df" />
       <text x="235" y="48" textAnchor="middle" className="ig-svg-muted">tmalcolm.github.io/Bagpipe-Note-Trainer</text>
      <rect x="92" y="62" width="264" height="153" rx="6" fill="#e6ebe2" />
      <text x="112" y="96" className="ig-svg-small">Fieldnote</text>
       <text x="112" y="117" className="ig-svg-muted">Learn to read the staff.</text>
      <rect x="330" y="38" width="91" height="164" rx="6" fill="#fffefa" stroke="#d9d8cf" />
      <text x="342" y="56" className="ig-svg-muted">{edge ? "Settings and more" : "More"}</text>
      <line x1="337" y1="63" x2="414" y2="63" stroke="#ece9df" />
      {edge ? (
        <>
          <text x="342" y="81" className="ig-svg-muted">New tab</text>
          <text x="342" y="99" className="ig-svg-muted">More tools</text>
          <rect x="336" y="105" width="81" height="25" rx="3" fill="#e8efe7" />
          <text x="342" y="121" className="ig-svg-action">Apps ›</text>
          <rect x="236" y="108" width="104" height="42" rx="5" fill="#fffefa" stroke="#d9d8cf" />
          <text x="245" y="126" className="ig-svg-action">Install this site</text>
          <text x="245" y="141" className="ig-svg-action">as an app</text>
          <path d="M339 129h14" stroke="#b28a4d" strokeWidth="2" /><circle cx="355" cy="129" r="4" fill="#b28a4d" />
        </>
      ) : (
        <>
          <text x="342" y="81" className="ig-svg-muted">New tab</text>
          <text x="342" y="99" className="ig-svg-muted">Save and share</text>
          <rect x="336" y="105" width="81" height="31" rx="3" fill="#e8efe7" />
          <text x="342" y="118" className="ig-svg-action">Cast, save,</text>
          <text x="342" y="130" className="ig-svg-action">and share ›</text>
          <rect x="223" y="108" width="119" height="30" rx="5" fill="#fffefa" stroke="#d9d8cf" />
          <text x="230" y="127" className="ig-svg-action">Install page as app…</text>
          <path d="M341 124h13" stroke="#b28a4d" strokeWidth="2" /><circle cx="356" cy="124" r="4" fill="#b28a4d" />
        </>
      )}
      <text x="240" y="225" textAnchor="middle" className="ig-svg-caption">{edge ? "EDGE · MORE TOOLS › APPS" : "CHROME · CAST, SAVE, AND SHARE"}</text>
    </svg>
  );
}

export default function InstallGuide({ onInstall, installPromptAvailable = false }: InstallGuideProps) {
  const [activeId, setActiveId] = useState(getSuggestedPath);
  const [notice, setNotice] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const active = paths.find((path) => path.id === activeId) ?? paths[0];
  const canPromptInstall = Boolean(installPromptAvailable && onInstall);

  function handleInstall() {
    if (canPromptInstall && onInstall) {
      onInstall();
      setNotice("Confirm the install prompt to add Fieldnote.");
      return;
    }
    const suggested = getSuggestedPath();
    setActiveId(suggested);
    setNotice("Follow the steps below for your browser and device.");
    window.setTimeout(() => panelRef.current?.focus(), 0);
  }

  return (
    <section className="install-guide" aria-labelledby="ig-title" data-testid="install-guide">
      <div className="ig-heading">
        <div className="ig-heading-copy">
          <span className="ig-eyebrow" data-testid="text-install-eyebrow">A practice companion, close at hand</span>
          <h2 id="ig-title" data-testid="text-install-title">Keep Fieldnote flash cards nearby.</h2>
        <p data-testid="text-install-intro">Add it to your home screen or desktop for a focused place to practise — no app store needed. The flashcards open from the installed app, not this browser tab.</p>
        </div>
        <button className="ig-install-button" type="button" onClick={handleInstall} data-testid="button-install-fieldnote">
          {canPromptInstall ? "Install Flash Cards" : "Show my install steps"}
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="ig-notice" role="status" aria-live="polite" data-testid="status-install-guide">{notice}</div>

      <div className="ig-tabs-wrap">
        <div className="ig-tabs" role="tablist" aria-label="Choose your browser and device" data-testid="list-install-paths">
          {paths.map((path) => (
            <button
              key={path.id}
              id={`ig-tab-${path.id}`}
              type="button"
              role="tab"
              aria-selected={activeId === path.id}
              aria-controls={`ig-panel-${path.id}`}
              tabIndex={activeId === path.id ? 0 : -1}
              className="ig-tab"
              onClick={() => {
                setActiveId(path.id);
                setNotice("");
              }}
              onKeyDown={(event) => {
                const index = paths.findIndex((item) => item.id === activeId);
                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                  event.preventDefault();
                  const direction = event.key === "ArrowRight" ? 1 : -1;
                  const next = paths[(index + direction + paths.length) % paths.length];
                  setActiveId(next.id);
                  document.getElementById(`ig-tab-${next.id}`)?.focus();
                }
              }}
              data-testid={`tab-install-${path.id}`}
            >
              {path.label}
            </button>
          ))}
        </div>
      </div>

      <section
        className="ig-panel"
        id={`ig-panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`ig-tab-${active.id}`}
        tabIndex={-1}
        ref={panelRef}
        data-testid={`panel-install-${active.id}`}
      >
        <div className="ig-instructions">
          <div className="ig-panel-topline">
            <span className="ig-device-label" data-testid={`text-device-${active.id}`}>{active.device}</span>
            <span className="ig-path-count">{String(paths.indexOf(active) + 1).padStart(2, "0")} / 06</span>
          </div>
          <h3 data-testid={`text-install-heading-${active.id}`}>{active.title}</h3>
          <ol className="ig-steps" data-testid={`list-steps-${active.id}`}>
            {active.steps.map((step, index) => (
              <li key={step} data-testid={`step-${active.id}-${index + 1}`}>
                <span className="ig-step-number" aria-hidden="true">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          {active.note && <p className="ig-note" data-testid={`text-note-${active.id}`}>{active.note}</p>}
        </div>
        <div className="ig-artwork" data-testid={`illustration-${active.id}`}>
          <MenuIllustration pathId={active.id} />
        </div>
      </section>

      <p className="ig-footnote" data-testid="text-install-footnote">
        After installing, close this page and launch Fieldnote from your Dock, Home Screen, or app launcher.
      </p>
    </section>
  );
}
