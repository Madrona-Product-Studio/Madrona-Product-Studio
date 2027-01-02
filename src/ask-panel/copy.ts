// Every word the Ask panel shows, with plain defaults. A site passes the ones it wants to change as `copy`.
export type AskCopy = {
  title: string;
  greeting: string;
  placeholder: string;
  followUpPlaceholder: string;
  errorPlaceholder: string;
  reading: string;
  footer: string;
  handOff: string;
  sendToPerson: string;
  startOver: string;
  close: string;
  /** Docked: folds the panel down to its tab. */
  minimise: string;
  /** Docked: the tab's words before anything is asked. */
  tab: string;
  /** Docked: read out before the last question on the tab. */
  tabBack: string;
  /** Docked: takes the tab away. */
  tabClose: string;
  ask: string;
  stop: string;
  stopped: string;
  tryAgain: string;
  errorTitle: string;
  costs: string;
  costsFrom: string;
  about: string;
  aboutClear: string;
  logLabel: string;
  answerReady: string;
};

export const ASK_COPY: AskCopy = {
  title: "Ask",
  greeting: "What would you like to know?",
  placeholder: "Type your question",
  followUpPlaceholder: "Ask a follow-up",
  errorPlaceholder: "Ask something else",
  reading: "Reading the pages",
  footer: "Written by AI. Check anything important.",
  handOff: "Talk to a person",
  sendToPerson: "Send this question to a person",
  startOver: "Start over",
  close: "Close",
  minimise: "Minimise",
  tab: "Ask a question",
  tabBack: "Back to your question:",
  tabClose: "Dismiss",
  ask: "Ask",
  stop: "Stop",
  stopped: "Stopped.",
  tryAgain: "Try again",
  errorTitle: "That answer didn't come through.",
  costs: "What it costs",
  costsFrom: "Published starting points",
  about: "About",
  aboutClear: "Ask about anything instead",
  logLabel: "Your questions and the answers",
  answerReady: "Answer:",
};
