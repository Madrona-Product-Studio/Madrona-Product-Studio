# Ask Madrona: design pass (2026-12-06)

Research, an audit of the current panel and `/ask` page, four options on a temporary lab page, a cold read, and a recommendation. Nothing here changes the live assistant. The one code change outside the lab is a dev-only fix (below).

- Lab (temporary, noindex, unlinked, mocked answers): `/lab/ask-options`. Any single state full screen: `/lab/ask-options?solo=1&d=a&v=panel&s=answered` (`d` = a, b, c, d; `v` = panel, page; `s` = empty, typing, streaming, answered, error, handoff).
- Astra's full answer, verbatim: `docs/ask-agent-astra-2026-12-06.md`.
- Screenshots: current states and every option in every state at 1440 and 390 were taken locally (not committed). The draft PR lists the ones worth looking at.

## 1. What good looks like (research)

Each practice is written so it can be checked. Sources were opened and read unless marked (snippet).

| # | Practice | Source |
|---|---|---|
| 1 | One assistant, one name, reachable from every page; an open conversation survives moving between pages. | [NN/g, AI chatbot design guidelines](https://www.nngroup.com/articles/ai-chatbots-design-guidelines/) |
| 2 | The opening says what it covers (not "ask me anything") and how well it does it. | NN/g above; [Microsoft HAX G1, G2](https://www.microsoft.com/en-us/haxtoolkit/library/) |
| 3 | The text box grows with the text between a minimum and a maximum, then scrolls. | [MDN, field-sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing) |
| 4 | The placeholder never carries the only instruction; a visible label or helper stays while typing. | [NN/g, placeholders](https://www.nngroup.com/articles/form-design-placeholders/) |
| 5 | Controls by the composer use standard icons with labels and plain names. | [NN/g, prompt controls](https://www.nngroup.com/articles/prompt-controls-genai/) |
| 6 | Starters are concrete tasks a visitor recognises, sit next to the input, strongest first; no category labels. | [NN/g, prompt suggestions](https://www.nngroup.com/articles/designing-use-case-prompt-suggestions/) |
| 7 | Starters are varied, each showing a different thing it can do. | [Apple HIG, Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai) |
| 8 | Under about a second, no loader. Otherwise specific progress text ("Reading the pricing pages") until the first token, then stream. | [Cloudscape, GenAI loading states](https://cloudscape.design/patterns/genai/genai-loading-states/); Apple HIG |
| 9 | Stream text; show structured parts (cards, lists of sources) only when complete, as placeholders before. | Cloudscape above |
| 10 | Never chase streaming text down; keep the start of the answer in view. | NN/g guidelines |
| 11 | Short answers by default; detail on request ("shorter", "more") without re-prompting. | [NN/g, accordion editing](https://www.nngroup.com/articles/accordion-editing-apple-picking/) |
| 12 | Edit, retry and undo beside generated results; nothing acts without review. | Apple HIG; [Shopify Sidekick](https://help.shopify.com/en/manual/ai-powered-tools/sidekick/generate-content) |
| 13 | Disclose AI plainly, with a specific caveat and an action near the input. | [NN/g, explainable AI](https://www.nngroup.com/articles/explainable-ai/); Apple HIG |
| 14 | Citations sit next to the claim, labelled with the page title, deep-linked to the passage. | NN/g explainable AI; [Perplexity source labels](https://www.perplexity.ai/help-center/en/articles/20260806-understanding-source-labels.html) |
| 15 | No answer: say so plainly and give one way forward (rephrase, alternative, a person). | [Google PAIR, errors](https://pair.withgoogle.com/chapter/errors-failing/); HAX G9, G10 |
| 16 | A person on direct request at once; offered after a loop or frustration; never when nobody is there. | [Intercom Fin escalation](https://www.intercom.com/help/en/articles/12396892-manage-fin-ai-agent-s-escalation-guidance-and-rules); [Mintlify assistant](https://www.mintlify.com/docs/ai/assistant) |
| 17 | About three follow-ups tied to the answer, none repeated. | NN/g prompt controls |
| 18 | Remembers the session; "the second one" resolves. | HAX G12 |
| 19 | Phone: full-height sheet sized with `dvh`, composer kept above the keyboard (`visualViewport`). | [web.dev, viewport units](https://web.dev/blog/viewport-units); [MDN, VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport) |
| 20 | Messages in a labelled `role="log"`; tokens are not announced; one status region says "writing" and "ready". | [MDN, log role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role); [Smashing, accessible LLM chat](https://smashingmagazine.com/2026/11/making-immersive-llm-chat-experiences-more-accessible/) |
| 21 | Modal on a phone: background inert, focus held inside, returned on close; 44px targets. | [W3C APG, modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) (via Astra) |
| 22 | Delight comes from specific progress, useful results and quick refinements, not mascots or a human persona. | Apple HIG; HAX G5; NN/g prompt controls |

Live examples worth copying one thing from each: Perplexity (labelled sources by the claim), Intercom Fin (clear rules for when to offer a person), Mintlify's docs assistant (answers only from the site, cites pages, knows the current page, escalates to a ticket), Shopify Sidekick (drafts, never acts until you publish), Claude (the caveat sits by the input). Not opened in this pass: Vercel's and Stripe's docs assistants, Notion AI, the ChatGPT and Claude composers' own docs.

## 2. Audit of ours

Read from the code and from screenshots of the current panel and `/ask` (dev server, mocked stream, night sky). Paths are in `src/` unless shown.

| Practice | Ours today | Verdict | Fix | Size |
|---|---|---|---|---|
| 2 Says what it covers | Four-line intro plus "Open the full page" link pushes the box down (`components/AskMadrona.tsx:77-78`) | Partly | One line; full page becomes an icon in the header | S |
| 3 Box grows | Fixed two rows, `resize:none` (`AskMadrona.tsx:93`, `ask-madrona.css:69`) | Miss | Auto-grow 1 to 6 lines | S |
| 4 Placeholder vs label | Placeholder "I run a… and I'm wondering…" is a template, label is screen-reader only (`AskMadrona.tsx:92-93`) | Miss | A real example as placeholder; a visible label on the page | S |
| 5 Send control | Uppercase "ASK", 4px corners, unlike the site's pill system; disabled state about 1.7:1 (`ask-madrona.css:77-79`) | Miss | Charcoal round arrow (panel) or sentence-case pill (page) | S |
| 6, 7 Starters | Five hairline rows above the box, read as a menu (`AskMadrona.tsx:85-88`); `/ask` shows ten boxed buttons in four door groups (`pages/v3/AskPage.tsx:70-75`) | Partly | Four chips under the box; on `/ask`, hairline rows with a door label | S |
| 8 Progress text | Three pulsing dots before the first token (`components/AskThread.tsx:50`) | Partly | Specific line ("Reading the AI & automation guides") | S |
| 9 Structure after text | Cards and follow-ups wait for the stream to settle (`AskThread.tsx:52-58`) | Pass | Keep | – |
| 10 Reading position | The question pins to the top and the answer fills below (`lib/askChat.ts:114-127`) | Pass | Keep; it is better than most | – |
| 11 Short answers | Prompt asks for three to six lines (`api/ask.ts:113`) | Pass | Add "Shorter" and "Copy" under an answer | S |
| 12 Retry, stop | No Stop (no abort on the fetch, `askChat.ts:76`); no Retry; error text is appended into the answer (`askChat.ts:99-101`) | Miss | Stop while streaming; error as its own block with Try again | M |
| 13 Disclosure | "Answers are written by AI and can be wrong." by the box, good; `/ask` adds "Nothing you type is stored" (`AskPage.tsx:65`), which is not quite true: the question goes to the model provider and the tab keeps the last 12 turns (`askChat.ts:63`) | Partly | Keep the line; replace the storage claim with an accurate one (Astra's "About this chat") | S |
| 14 Sources | Links are allowlisted to real site pages (`api/ask.ts:95-97`), shown as up to three "Read more" cards (`AskThread.tsx:35-46`) | Pass, could be clearer | Numbered "From this site" rows, kind first | S |
| 15 No answer | Off-topic and refusal lines exist (`api/ask.ts:121`, `194`); errors say "isn't switched on for this deployment… no key is set" and "has had a busy day and is resting" (`api/ask.ts:46`, `160`) | Partly | Plain error copy with a next step, no plumbing words | S |
| 16 A person | "Talk to a person" is an 11.5px link to a blank `/connect`; the question is lost (`AskMadrona.tsx:95`) | Miss | An in-panel hand-off with the question filled in (needs `/connect` to accept it) | M |
| 17 Follow-ups | Three model-written chips after every answer (`api/ask.ts:117`, `AskThread.tsx:57`) | Pass | Astra would cut to one; see options | – |
| 18 Memory | One conversation per tab, shared by panel and page (`askChat.ts:49-64`) | Pass | Keep | – |
| 19 Phone sheet | The corner button is hidden under 600px (`ask-madrona.css:93`); Ask lives only in the menu (`pages/lab/M2Nav.tsx:103`). The panel floats as a card with the page showing around it, no scrim (`ask-madrona.css:84`) | Miss | Full-height sheet with scrim and safe-area padding; an Ask entry in the top bar | M |
| 20 Screen readers | The whole log is `aria-live="polite"` (`AskMadrona.tsx:84`, `AskPage.tsx:69`), so streamed chunks are read out | Miss | `role="log"` without token announcements, plus one status region | S |
| 21 Modal behaviour | The panel is an `aside`, not a dialog; no focus trap on phones; close button 30px (`AskMadrona.tsx:74`, `ask-madrona.css:40`); focus jumps to the box after every answer (`AskMadrona.tsx:43`) | Miss | `role="dialog"`, modal and trapped on phones (reuse `pages/lab/useFocusTrap.ts`), 44px targets, no refocus after answers | S |
| 22 Delight | Restrained; no mascot. The user question is a dark right-aligned bubble (`ask-madrona.css:52`), the one generic chat tell | Partly | The question as a quiet heading line, no bubble | S |
| Colour, dark skies | "Open the full page" picks up the night link tint (#ED8A69) on the white panel: 2.5:1 (`ask-madrona.css:39` sets no link colour) | Bug | Pin the link to `--ask-orange-text` | S |
| Local dev | Since the origin check (#100), the dev middleware drops the browser's Origin header, so `/api/ask` answers "Invalid request." locally even with `ASK_SAMPLE=1` (`vite.config.ts:23`) | Bug | Fixed in this branch (dev only) | S |

## 3. Astra's five changes (its words, shortened)

1. **Give the question one clear starting point.** Short intro, the box visible at once, three starters; drop the counts and category homework on the full page.
2. **Make continuity and recovery dependable.** One shared store for conversation, draft and request; Stop, Retry and an explicit interrupted state; do not clear the draft before the send is accepted.
3. **Give each answer a deliberate ending.** At most two related-page rows and one follow-up, not three cards and three chips every time.
4. **Treat mobile and keyboard as first-class.** A full-screen dialog on phones, 44px targets, IME-safe Enter, no auto-focus when an answer finishes.
5. **Make trust and the human exit concrete.** Replace "Nothing you type is stored", keep a visible way to a person, offer an editable hand-off, and drop the key and "resting" error copy.

Astra would not add an avatar, sparkles or a persona; make the orange louder; force follow-ups; present the link allowlist as verification ("Related pages", not "Sources"); auto-open or nudge; or add voice, uploads or a model picker now.

## 4. Options (lab: `/lab/ask-options`)

All four use the same mocked answer to a landscaping owner's question, real pages from this site (the invoice-chasing demo, the AI tools guide, the AI & automation service), the day ramp pinned as a light island, one orange, charcoal actions, hairlines over boxes, and `role="log"` plus a status region. Each has every state: empty, typing, streaming, answered, error, hand-off, in the panel and on the full page, at desktop and phone width.

- **A. Refined panel.** Same shape. The panel hugs its content until you ask; the box comes first with a real example in it, four chips under it, and the caveat with "Talk to a person" by the box. An answer ends with numbered "From this site" rows, one next step as a pill pair (Try the demo · Send this to Charlie), three follow-ups and Copy, Shorter, Start over. Stop replaces send while streaming. Phone: a full-height sheet with a scrim.
- **B. Guided start.** Opens with two taps: what do you run (small business, nonprofit, an idea, just looking) and what is on your mind (hours lost to admin, getting found, customers coming back, selling online, where AI fits), or type instead. The answer is a short plan: what I understood, three numbered steps, probably skip, and the one demo that fits; while it streams, sections not reached yet show as labelled placeholders.
- **C. Editorial brief.** The answer is a brief, not a chat: the question as a headline, then a labelled rail (what I understood, what I'd do, see it working, probably skip, talk to a person). The panel becomes a full-height reading drawer on the right; the page is a calm two-column spread with examples as door-labelled hairline rows.
- **D. Astra's concept, built from its spec.** A 460px panel and a full-screen phone dialog; "Talk to a person" under the title; a visible "Your question" label; three starters; the turn labelled You (a paper tint, no bubble) and Madrona AI; one related page and one follow-up; Stop and Copy answer; hand-off as an editable note headed "Talk to the studio" that would open `/connect` with the text. Interpretations: "About this chat" is shown as a link without its disclosure text, and the Ask button sits under the box on the first screen and inside it once docked. It overlaps A on purpose: it is the restraint benchmark.

## 5. Cold read

A fresh subagent saw only 24 screenshots (the current panel and page, and five of each option) and the rubric. Its ranking, unedited in order:

1. **A** (hierarchy 5, structure 4, restraint 5, colour 4, type 4, credibility 5; a first-time visitor can ask within five seconds). "The quickest and most credible of the four." Ship with fixes.
2. **C** (4, 5, 4, 3, 5, 4). "The strongest structure in the set", but clipped buttons under the sticky box and a heavy half-screen drawer. Block until fixed; "the best candidate for the full page" after that.
3. **B** (4, 4, 3, 4, 4, 4). "The plan output is excellent", but the two steps add friction and the greyed step 2 read as disabled. Ship with fixes.
4. **D** (3, 3, 4, 4, 3, 3). "Competent and safe, but it feels like a form": "Talk to a person" twice, dead space, little about what the visitor gets. Ship with fixes, low priority.
- Current: 3, 2, 2, 3, 3, 3; "Yes, slow". Its `/ask` grid of bordered starter boxes was the only identical-cards tell in the set.

No indigo, gradients, glows, em-dashes or centered stacks anywhere. It flagged the orange left edge on the demo card as a mild tell (the brand's sanctioned left-edge rule; kept, worth watching). Its suggestion: A's panel with C's brief on the full page.

Fixed after the read: the sticky box on the full page now has a hairline and a soft edge so it reads as a dock rather than a clip; one disclaimer per surface (the rail copy went); B's step 2 is no longer greyed and its repeated choice row is gone; D's stacked eyebrows in the hand-off; C's repeated eyebrow in the drawer. Left as is: D's two "Talk to a person" links (Astra's spec), and A's empty space under a short error.

## 6. Recommendation

**A for the panel, with C's brief as the shape of an answer on `/ask`.** The cold read and I agree on A first. A keeps what already works (the reading position, allowlisted links, one conversation across panel and page) and fixes the order, the send control, recovery and the phone. C's labelled brief is the most distinctive thing in the set and suits the full page, where people arrive to read; it needs the model to return a fixed shape (understood, do, see it working, skip), which is a prompt and parsing change in `api/ask.ts` and `components/AskThread.tsx`, so it is a second step, not this week.

Take from B the two-tap start as an optional row of task chips, not a gate; it is the piece that matters most for the food bank. Take from Astra three rules: no more than two related pages and one follow-up when the answer is complete, "Related pages" rather than "Sources" (the allowlist proves the page exists, not every claim), and a hand-off that carries the question but never sends on its own.

Decision for Charlie: A plus C's brief on `/ask` (recommended), or A everywhere (simpler, one component), or B's tap-first start if most visitors turn out not to know what to ask (the analytics on `ask_starter` versus typed questions would tell).

## 7. Quick wins for the current panel (this week, whichever option wins)

All small, all in `components/AskMadrona.tsx`, `components/ask-madrona.css`, `lib/askChat.ts`, `pages/v3/AskPage.tsx` and `api/ask.ts`:

1. Pin the panel's link colour so "Open the full page" is readable in dusk and night (2.5:1 today).
2. Swap `aria-live` on the log for `role="log"` and one status line ("Writing an answer", "Answer ready").
3. Make it a dialog with 44px close and expand targets; on phones, modal with the existing focus trap; stop refocusing the box after each answer.
4. Send button: sentence case, a round charcoal arrow; a readable disabled state.
5. Placeholder becomes a real example ("e.g. I run a bakery. Where would AI actually help?"); the textarea grows.
6. Starters move under the box as four chips; the intro shrinks to one line; "Beta" becomes quiet text, not a pill.
7. Stop while streaming (abort the fetch) and an error block with "Try again" that keeps the question in the box.
8. Error copy without plumbing: no "no key is set", no "resting".
9. Replace "Nothing you type is stored" with an accurate line: what you type is sent to our AI provider to answer, this tab keeps the conversation until you clear it.
10. The user's question as a plain heading line, not a dark bubble.

Bigger, after a pick: the in-panel hand-off that carries the question to `/connect` (needs the form to accept a prefill), the phone sheet and a top-bar Ask entry, and whatever structure the chosen option gives answers (which also means a change to the prompt in `api/ask.ts`).

## 8. What transfers to the food bank assistant

Transfers: the box-first composer with tasks as chips ("Find food near me", "Hours and locations", "What should I bring?"); answers that end in one next step and real pages; a way to a person that carries the question; Stop and Try again; the status-line accessibility pattern; the phone sheet. B's tap-first start transfers best of all: taps work in any language and on a shared screen (Shopper or Staff, then the task), and a short numbered plan survives translation.

Does not transfer: sales next steps ("Send this to Charlie", prices, demos); C's long labelled brief for shoppers on phones (fine for staff policy answers); keeping the chat in the tab on shared or kiosk devices; business vocabulary. Add what Madrona does not need: a language choice before typing, right-to-left layouts, room for longer translated strings, human review of critical translations, and answers about hours and eligibility drawn only from maintained sources.

## Notes

- The lab is temporary: `src/pages/lab/AskLab.tsx`, `src/pages/lab/ask-lab.css`, its route in `src/App.tsx` and its row in `src/data/siteMeta.mjs`. Remove before merging anything.
- No live model calls were made in this pass; every state was mocked locally (`ASK_SAMPLE=1` and Playwright route mocks).
- Not checked: a real phone with an on-screen keyboard, VoiceOver or NVDA by ear, dusk and night skies for the options (the lab pins the day ramp, as the panel does), and how the model would actually return B's and C's structured shapes.
