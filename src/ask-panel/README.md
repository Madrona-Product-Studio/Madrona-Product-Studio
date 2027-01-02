# Ask panel

A self-contained "ask a question" panel: a warm reading panel that opens from a button on the page, sends the question to a streaming endpoint, and shows the answer as whole paragraphs with the page each came from. Design: concept E, "A question, answered" (2027-01).

Nothing in this folder imports from the site. It needs React 19 and nothing else, so it can be lifted into the shared engine as it stands. The site's own pieces (starters, pages, words, analytics, hand-off) live in `src/components/AskMadrona.tsx`.

## Files

| File | What it is |
|---|---|
| `AskPanel.tsx` | The panel. No launcher: a page opens it through the handle. |
| `useAskConversation.ts` | The conversation: turns, the streaming request, Stop, Try again, one conversation per tab. Usable without the panel (the site's `/ask` page does). |
| `parseAnswer.ts` | Turns the streamed text into the answer's parts. Pure and import-free, so it is unit tested (`tests/ask-panel.test.mjs`). |
| `copy.ts` | Every word the panel shows, with plain defaults. |
| `ask-panel.css` | All styles, scoped under `.ak`, every class prefixed `ak-`. |
| `index.ts` | The public surface. |

## Use

```tsx
import { useRef } from "react";
import { AskPanel, type AskPanelHandle } from "./ask-panel";

const ask = useRef<AskPanelHandle>(null);

<button onClick={() => ask.current?.open({ source: "hero" })}>Ask a question</button>
<AskPanel
  ref={ask}
  endpoint="/api/ask"
  starters={["What do you do?", "How do I get started?", "What does it cost?"]}
  places={[{ href: "/pricing", title: "Pricing", kind: "Page", line: "What each plan costs." }]}
  copy={{ title: "Ask Acme", footer: "Written by AI from Acme's own pages. Check anything important." }}
  onEvent={(name, data) => analytics.track(name, data)}
  onHandOff={(turns, draft) => router.push("/contact")}
  onNavigate={href => router.push(href)}
/>
```

Mount it once, near the root. It renders nothing visible until it is opened.

## Props

| Prop | Needed | What it does |
|---|---|---|
| `endpoint` | yes | Where questions are posted (contract below). |
| `starters` | yes | Example questions. The first `startersShown` show in the empty panel; all of them are suggested while the visitor types. |
| `startersShown` | no | How many example questions show before anything is typed. Default 3. Set it to the number of starters to show them all; the rows then keep their order while the visitor types, and only the typed words are marked. |
| `places` | no | The pages an answer may name as a source: `{ href, title, kind, line? }`. A source is shown only when the answer links to an `href` in this list, so a source can never be invented. Entries with a `line` also join the suggestions while typing. List a page's sections as their own entries (`/guide#costs`) with the page's title. |
| `page` | no | The current path, sent with each question. |
| `copy` | no | Any of the panel's words (`copy.ts`). |
| `errors` | no | Wording for the three failures that have no server message: `offline`, `network`, `empty`. |
| `onEvent` | no | Analytics callback, `(name, data)`. Events below. They carry labels and counts only, never what was typed or answered. |
| `classify` | no | Labels a finished answer for the `ask_answer` event (for example `answered` or `declined`). |
| `onHandOff` | no | The hand-off target. Called with the turns and whatever is typed when the visitor picks "Talk to a person". Leave it out and every hand-off control is hidden. |
| `suggestPerson` | no | Return true when an answer itself points to a person; the answer then offers "Send this question to a person". |
| `onNavigate` | no | Follow a source link inside the site (close the panel, route). Without it, sources are plain links. |
| `mark` | no | A small mark shown before the title. |
| `storageKey` | no | sessionStorage key for the conversation. Two surfaces with the same key carry on from each other. |
| `shortcut` | no | A key that opens the panel from anywhere on the page. Default `/`; `false` for none. It is ignored while typing in a field or while another dialog is open. |
| `disabled` | no | Keep the panel shut and the shortcut off (for a page that hosts its own Ask). |
| `placement` | no | `"center"` (default): a modal card near the top. `"dock"`: a drawer that rises from the bottom right and leaves the page usable; a bottom sheet on a phone. Same content, states and words either way. |
| `dockTab` | no | Docked only: when the small tab on the bottom edge shows. `"minimised"` (default): only after the visitor folds the panel down, so there is no permanent launcher. `"always"`: whenever the panel is shut. |

## Handle

`open({ question?, source?, about?, returnFocusTo? })`, `close()`, `minimise()`, `isOpen()`.

`minimise()` folds a docked panel down to its tab and keeps the conversation; on the centred panel it is the same as `close()`.

- `question`: asked as soon as the panel opens.
- `source`: goes on the `ask_open` event.
- `about`: what the page is about. Shown as "About …" under the field. If the visitor dismisses it, questions go out without `page`.
- `returnFocusTo`: the control that gets focus back on close. Default: whatever had focus when `open` was called.

## The endpoint

```
POST { question, history: [{ role, content }], page? }
  -> text/event-stream
     data: {"type":"text","text":"…"}     (many)
     data: {"type":"done"}                (or {"type":"error"})
```

A `400` or `429` answers JSON `{ "error": "plain words" }`, which the panel shows as they are. A stream that ends without `done` is kept and marked "Stopped".

The text is plain, with a little markdown. The panel maps it like this:

| The endpoint writes | The panel shows |
|---|---|
| A first short sentence | The lead, a step heavier |
| Paragraphs separated by a blank line | Whole paragraphs, each revealed when it is complete (no typewriter) |
| `[label](/path)` inside a paragraph | The label as plain words, and the page named under that paragraph as its source (only if `/path` is in `places`) |
| `1. ` numbered lines | Numbered steps (links stay in the step) |
| `- ` lines | A plain list (accepted, though the site's prompt asks for paragraphs) |
| `Costs: name = price \| name = price` as a line near the end | The cost block. Titled "Published starting points" when every price starts with "From", else "What it costs". No line, no block. |
| `Follow-ups: q \| q \| q` as the last line | At most one suggested next question, the first not yet asked |

## Events

| Event | Fields | When |
|---|---|---|
| `ask_open` | page, source, placement (`center` or `dock`) | The panel opened (`source` is `tab` when it was opened from the dock's tab) |
| `ask_question` | page | A question was sent |
| `ask_answer` | page, outcome, links | An answer finished (`outcome` from `classify`, or `error`) |
| `ask_starter` | page, from (`starters` or `typing`) | An example question was picked |
| `ask_followup` | page | The suggested next question was picked |
| `ask_link` | to, page | A source or a suggested page was followed |

## Behaviour worth knowing

- **Motion ("Travel").** On send, the words leave the field (or the row that was tapped), cross the panel and land as the heading; the field slides to the bottom. The panel's top edge never moves; it only grows downward, and never shrinks while a conversation is open. Every animation is finished at once if the visitor acts again. Under `prefers-reduced-motion` nothing animates.
- **Layout.** About 640px wide, centred near the top on a wide screen. At 700px and under it is a top sheet as tall as its content, and full height once a question is sent. The example questions give way before the field does: on a short screen, or above a phone's keyboard, they scroll under the field and the last one showing fades out (with the keyboard up the small print steps aside).
- **Accessibility.** A modal dialog: focus moves to the field on open, Tab stays inside, Esc closes and returns focus to the control that opened it. One polite status line announces "Reading …" and then the finished answer as plain words; the stream itself is never read out. Controls are 44px targets with a visible focus ring.
- **Docked (`placement="dock"`).** A drawer 440px wide, 24px from the right, attached to the bottom edge, at most 720px tall and never closer than 96px to the top of the window. It is not modal on a wide screen: no scrim, the page behind scrolls and takes clicks, Tab moves on into the page, and Esc closes it when focus is inside it (or nowhere in particular). The questions sit above the field and the field stays at the bottom from the start, so on send only the words move, up to become the heading, and it is the bottom edge that never moves; the panel grows upward. At 700px and under it is a bottom sheet (modal, lightly dimmed page, a grab bar that follows a drag and lets go past 72px), as tall as its content and 85% of the screen once a question is sent, so the page stays in view above it; above a phone's keyboard it sits on the keyboard. The tab shows "Ask a question", or the last question once there is one; at the very end of a long page it tucks away so it never covers the footer. With `dockTab="minimised"` the header has Minimise and Close, and the tab has its own Dismiss; with `"always"` the one control folds the panel into the tab.
- **Theming.** Set the `--ak-*` custom properties on `.ak` (ground, ink, line, action, accent, font). The default face is Hanken Grotesk, falling back to the system face; the panel loads no fonts.
- **What it never does.** It never renders HTML from the endpoint, never shows a source that is not in `places`, and never makes up a cost row.
