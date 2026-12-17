# Ask Madrona: design pass (2026-12-06)

Research, an audit of the current panel and `/ask` page, four options on a temporary lab page, a cold read, and a recommendation. Nothing here changes the live assistant. The one code change outside the lab is a dev-only fix (below).

- Lab (temporary, noindex, unlinked, mocked answers): `/lab/ask-options`. Any single state full screen: `/lab/ask-options?solo=1&d=a&v=panel&s=answered` (`d` = a, b, c, d; `v` = panel, page; `s` = empty, typing, streaming, answered, error, handoff).
- Astra's full answer, verbatim: `docs/ask-agent-astra-2026-12-06.md`.
- Screenshots: current states and every option in every state at 1440 and 390 were taken locally (not committed). The draft PR lists the ones worth looking at.

## Round three: one panel, three refinements, in T2

Charlie chose **T2, Atkinson Hyperlegible Next**. Looking at the T2 panel: "this looks good. I just wish it was a little more sophisticated and elegant looking. more personality maybe. more simplicity and elegance." Structure and content are fixed: box first, plain starters, the A3 plan as the answer with A1's demo as one row of it, and A2's "Send this to Charlie" brief as the hand-off. Following the round-two critic: no refine row, no bold first line, no italics for the visitor.

Lab: `/lab/ask-options` (top section). Direct routes: `?solo=1&r=r1&v=panel&s=answered&sky=day` (`r` r1, r2, r3; `s` empty, focus, streaming, answered, demo, handoff, error; `v` panel or page; `sky` day, dusk, night). The round-two T2 panel is "Baseline" in the same switcher.

### The scale inside the panel (all three)

Atkinson Hyperlegible Next is variable from 200 to 800, so weight does the work bold used to: title 17 to 21px at 350 to 500, body 17/1.62 at 400, small 14/1.5, labels 14 at 500. Body uses `text-wrap: pretty`, headings and starters `balance`, `hanging-punctuation: first` where supported, and tabular figures for prices. The family has no small caps and no alternate zero (its OpenType features are `ccmp`, `frac`, `locl`, `pnum`, `tnum`), so labels stay sentence case and prices keep the slashed zero, which is part of its legibility design.

### The three refinements

- **R1 · Typographic.** No added mark. A light 21px title (weight 350), no rule under the header, the field as a single ruled line with a 19px light prompt and a typographic "Ask →", the plan's lead sentence at 19px light instead of bold. Panel: fine hairline, a soft low shadow.
- **R2 · The mark.** One signature: **a single contour line** from the site's topographic motif. It draws in the brand orange while the answer is being written (in place of a status line or dots) and then stays, in hairline ink, as the line between the question and the answer. Supporting detail: the frond mark beside the title. Chosen because the contour carries meaning (the answer being mapped out), appears once, and replaces something rather than adding to it.
- **R3 · The object.** Material and proportion: a warmer paper (#faf7f1), a precise 1px edge, a 6px radius, almost no shadow, wider margins (32px). The field is the one crafted element: a white inset well, an orange underline only on focus (the one accent), and a square-shouldered "Ask" button.

Motion, all slow, small and off under `prefers-reduced-motion`: the panel opens over 300 to 340ms (R3 with a 1% scale from its corner), the plan's rows settle 3px in sequence 40ms apart, the phone sheet rises on an iOS drawer curve over 360ms, and R2's contour draws over 2.6s while the answer is written.

### Copy alternatives

| | Set A (R1, R3) | Set B (R2) |
|---|---|---|
| Intro | Tell us what you run and what's in the way. You'll get a straight answer and a short plan. | A second opinion from a small studio that builds this for a living. Ask about AI, your website or your store. |
| Field prompt | What do you run, and what's slowing you down? | Describe your week in a sentence or two |
| Starters | I spend Friday nights chasing invoices. Can AI do that? · Our website is five years old. Is it worth redoing? · I have an app idea and no developer. Where do I start? | Could AI answer the customer emails I write every day? · What does a simple online store cost to set up? · How do I know if my idea is worth building? |

### Screenshots

In `docs/ask-pass-2026-12-06/`, prefixed `r3-`: `cmp-base-answered-1440` (baseline, R1, R2, R3), `cmp-empty-1440`, `cmp-answered-390`, `cmp-streaming-390`, `cmp-demo-1440`, `cmp-dusk-page-1440`, `cmp-night-panel-1440`, `r2-answered-panel-day-1288x696`, `filmstrip-r2` (the panel opening, the contour drawing, the plan settling), and the site in T2: `cmp-site-home-1440`, `cmp-site-article-1440` (today left, T2 right).

### Skies

The panel stays a light island under dusk and night (CLAUDE.md); the page around it and the full page take the sky. Checked at 1440 and 390 for each refinement.

### The site in T2

The lab's "Beyond the chat" section shows the real home page and the top of "Getting started with AI" in frames, left as they are and right with only their type re-set by `public/lab/site-t2.css` (Atkinson everywhere, display at 400 with tighter tracking, sentence-case labels at 14px, body leading 1.62). Full screen: `?site=home&set=t2` and `?site=article&set=t2` (`set=today` for the current version). Nothing on the real pages changes.

### Cold read, round three (fresh subagent, Madrona critic rubric, screenshots only)

Brief given: "more sophisticated, more elegant, more personality, simpler than the baseline: which succeeds, and what still feels stock?"

**Ranking: R1, R2, R3.**
- R1: "succeeds on simplicity and editorial calm: the composer is an underline with no box, the header hairline is gone, and the labeled rows carry the page." Stock: the grey "Ask →", and a lead sentence the same size as the question, "so the answer has no voice".
- R2: "the only real personality: the frond mark, and an orange wave that draws itself while the answer is thinking." Stock: the pill composer with a round dark send button ("the ChatGPT input"); the wave left behind as a grey squiggle "that means nothing".
- R3: "reads as a form": square corners against the site's pill buttons, a boxed input, a grey chip button. "Drop R3."
- Its honest overall: "the three rounds are about 90% the same panel and differ mainly in the composer. Only R2 moved on more personality."

**Verdict on R1:** hierarchy Weak (the lead only one notch up), structure Strong, restraint Strong, colour Strong, type and rhythm Adequate, credibility Strong. Reads as AI: "mostly no"; the waiting line and the empty composer are the most generic moments. "Ship once the overflow fix and the lead-size fix land." Its recommendation: R1 plus R2's thinking wave, wave while waiting and a hairline at rest, with the mark only if it holds on every sky.

**Skies:** nothing broken in layout; the panel stays a lit cream card over dusk and night. Weak spots: R2's mark changed character per sky, R1's ruled field and grey "Ask" nearly vanished on the dusk full page, and the pale salmon kicker on dusk is near the edge for small text.

**The site re-set in T2:** "About the same overall, a little better in body copy... Worse in the display lines: the lighter headline weight and the sentence-case kickers lose punch."

**Fixed after the read:** the answer's lead is now a clear step up (21px against a light 17px question), which clears the Weak hierarchy score; the log fades into the field so no line sits half-cut at rest; R2 now uses R1's ruled field, its wave draws only while thinking and settles into a straight hairline, and its mark is larger, with the cream chip on dark page grounds; the send control reads ready as soon as there is text; starters wrap naturally; the panel grows with the answer while it arrives; a short error hugs its content; the disclosure shows once on the first screen and then lives in the answer's source line; the drafted invoice row says "drafted"; a wider full-page column; the ruled field stays visible on dark full pages; the site re-set uses weight 500 for display and 600 for labels.

**Still open, as the critic said them or close to it:** the slashed zero in prices reads as code (Atkinson has no alternate zero, so the fix is a different face for figures or living with it); the panel does not respond to the sky; "more personality" is still mostly the frond and the wave, and there is no moment that is unmistakably Madrona; the waiting line is generic in R1 and R3; the dusk kicker contrast.

### Recommendation, round three

**R1 with R2's two details: the ruled field and light title of R1, the frond beside the title, and the contour line that draws while the answer is being written and then becomes a plain hairline.** That is now exactly what R2 is after the fixes, so: ship R2 as revised. Drop R3, but keep its one good idea, the brand orange appearing only on the focused field. On the site, take T2 for body copy and the Ask panel first; hold the display type at 500 and keep the uppercase kickers until a type pass on headings is done on purpose.

---

## Take two (later on 2026-12-06): option A, three ways, in four type systems

Charlie on round one: "I don't really love any of these... looks AI generated and not great font and size and text usage and spacing." Then, on A: "A is good but don't love the spacing and content. I want it to feel simple and but super powerful... more interesting and engaging and delightful." And on type: "I honestly dont love how the fonts look on the site also so lets try some different things in the chat interface and maybe apply some of those things we like elsewhere."

So round two keeps A's structure (panel, box first, the answer, then where it comes from, a follow-up field, a phone sheet) and changes the craft, the content and the type. Everything is in the same lab, `/lab/ask-options`; round one sits behind "Earlier options A to D".

### The site's type today (measured)

Measured with Playwright on the live home page, `/services/ai-operations` and `/thinking/getting-started-with-ai`, at 1440 and 390, weighted by the amount of text set in each style:

- **Families:** Inter for almost everything (body, buttons, labels, h2 on landing pages), Hanken Grotesk 540 for article and page titles, Figtree for the nav.
- **Body:** Inter 16px with 24px leading on landing pages (1.5), 16.32px with 27.4px on articles (1.68); ledes 18.4 to 19.2px at 1.55. Measure 430 to 680px.
- **Small:** 11, 11.2, 12, 12.5, 12.8, 13, 13.5, 13.76, 14, 14.4, 14.72, 15 and 15.5px all appear on these three pages.
- **Labels:** Inter 11 to 11.2px, weight 650 to 750, tracking 0.12 to 0.14em, uppercase, in orange, on most sections.
- **Links:** two treatments: body colour underlined at 4px offset (weight 400), or orange at weight 600 to 650 with no underline.
- **Buttons:** 48px pill, Inter 15px weight 600, 24px side padding. Hairlines: ink at 14% (day), cream at 14 to 18% (night).

**What is weak about it:** too many sizes (105 distinct font sizes across the site's CSS, 113 hard-coded `font:` shorthands naming Inter or Hanken in 23 files); weights at odd steps (540, 550, 650, 750) that read as tuning, not a system; body leading of 1.5 at 16px is tight for reading; the small uppercase orange label on nearly every block is the loudest repeated element on the site; and Inter for body, UI and h2 is the generic look Charlie is reacting to.

### Four type systems (all free, self-hosted, SIL Open Font License 1.1)

Each is a complete small system with its own rhythm, padding and panel width. Inside the panel: two sizes and one label style.

| | Families | Panel sizes | Point of view |
|---|---|---|---|
| **T0** the site, set well | Hanken Grotesk 540 titles, Inter body and UI | 16/1.65 and 14/1.5; label 14 semibold | The control: same families, fewer sizes, more air, no uppercase |
| **T1** editorial | Newsreader (Production Type) for reading, Instrument Sans for the interface | 18/1.55 serif and 14/1.45 sans; label 14 semibold sans | Answers read like a short piece of writing. The visitor's words in italic, the studio's in roman; old-style figures in prose, lining in tables |
| **T2** plain and legible | Atkinson Hyperlegible Next (Braille Institute), one family | 17/1.6 and 14/1.5; label 14 semibold | Character from clear letterforms and discipline. The best fit for a multilingual food bank screen |
| **T3** warm with figures | Literata (TypeTogether, for Google) for reading, IBM Plex Mono for labels and figures | 16.5/1.62 serif and 12.5/1.55 mono; label 12.5 mono caps | Prices, dates and labels read as facts; the body stays warm |

Fonts are self-hosted from `public/fonts/lab/` (latin subset, woff2, `font-display: block` so screenshots never flash), declared in `src/pages/lab/ask-lab-fonts.css`. The Madrona wordmark is untouched. Specimens of each are on the lab page and in `docs/ask-pass-2026-12-06/spec-*.png`.

### Three concepts on A

Content rewritten in the studio's voice (plain, short, a point of view, "we"); the disclosure is one line ("Written by AI, so check anything important. Talk to a person"); "Beta" moved to the full page's label in words; the empty state is one line, the field and three starters as plain lines. No chips, numbered circles, pill badges or cards with arrows anywhere.

- **A1, the answer does something.** A verdict and three sentences, then the demo it names opens inline: three overdue invoices from a sample job log, a drafted reminder, "Approve and send". Approving moves to the next invoice ("Sent to Dana. Two to go."). One source line: "From our invoice-chasing demo. Open the full demo". Mocked faithfully; nothing is sent.
- **A2, it works with you.** After the answer, "Fit it to you": For a nonprofit · What would it cost? · Shorter. Each rewrites the answer in place, with "Adjusted for what it would cost. Undo". A vague first question ("Can AI help my business?") gets one question back ("What do you run, and what takes most of your week?") with three plain answers. "Send this to Charlie" turns the conversation into a short, editable brief with an email field and a send button (mocked).
- **A3, the one-page plan.** The answer resolves into a plan set as a labeled spread at panel width: Hand over first, Stays with you, What it would take, Depends on. Prices only from `src/data/offer.ts` ($300 assessment credited toward setup; setup from $1,500) and "about two weeks" from the AI page; where there is no honest number it says what it depends on. "Email me this plan" opens one email field, the same promise as the assessment's "Email me this read" (one email, nothing else).

Motion, all with a reason and all off under `prefers-reduced-motion`: the panel rises 10px and fades in 220ms; the field grows as you type; before the first words a status line ("Reading the AI and automation guides") breathes for about 0.6 seconds; text arrives at reading pace (about 60 characters a second) with each paragraph settling 4px into place; the demo or plan unfolds from the sentence that names it (grid rows 0 to 1, 320ms); the phone sheet rises on an iOS drawer curve. Keyboard: Enter sends, Shift+Enter is a new line, the up arrow in an empty field brings back the last question, Esc closes and returns focus to the launcher. Frame sequences, left to right: `docs/ask-pass-2026-12-06/filmstrip-a1.png`, `filmstrip-a2.png`, `filmstrip-a3.png`. The same screen in T0 to T3: `sheet-a1-answered-390.png`, `sheet-a3-answered-390.png`.

Before and after, same state (A3 in T1 against the live panel): `docs/ask-pass-2026-12-06/before-after-answered-1440.png`, `before-after-answered-390.png`, `before-after-empty-1440.png` (the live shot was taken under the night sky, which the live panel follows; the lab pins day).

### Cold read, round two (fresh subagent with the Madrona critic rubric, screenshots only)

**Type, ranked: T1, T0, T2, T3.** Phone readability: T2, T0, T1, T3. Character: T1, T3, T2, T0. Brand fit: T1, T2, T0, T3. Reads as made by a person: T1, T0, T2, T3.
- T1: "The answer reads like a note from a senior person. Visitor in italic and studio in roman is a real idea that does real work." Its caveat: it parts from the host page's Hanken and Inter, so either the site adopts it or the panel keeps one Hanken touch.
- T0: safe and legible; nothing tells the visitor's words from the studio's except a hairline.
- T2: best at 390 and an honest mission story, but Atkinson's slashed zeros in prices ("$300") read as a rendering bug.
- T3: warm body, but serif plus tracked mono caps is "the 2025 dev-tool editorial default". (After the read, mono was cut back to labels and figures only.)

**Concepts, ranked: A3, A1, A2,** all above the live panel. A3 "works for any question, the labeled rows are the Madrona spread in miniature, it shows where the prices come from, and the full page is the strongest screen in the set." A1 is "the most alive" but only works where a demo exists. A2's hand-off brief is "excellent; take it", but "Fit it to you" is "chatbot chips under another name".

**Verdict on A3 in T1: Ship.** Hierarchy, structure, restraint and credibility Strong; colour and type Adequate. Reads as AI: no ("written by someone who knows small service businesses"). Residual tells: rule-of-three stamping and the italic prompt list.

Fixed after the read: the payoff (demo, plan, email form) now scrolls into view once when it unfolds, so it is not hidden behind the field on a phone; the panel stops below the site header at 1288x696; the field's focus ring; the "Sent to Dana" line under the wrong draft; A2's cost refinement now keeps the same answer and adds the cost ("Add the cost"); "About" back in the page nav; four invoices instead of three; email placeholders; specimen gutters; T3's interface text back to Literata.

Still open, as the critic said them: T1 means the panel and the site no longer share a typeface (a brand decision); a bold verdict line on every answer becomes a cadence; italic placeholder and prompts dilute "italic means the visitor"; A1's demo would be better as one row inside A3 ("See it on four invoices"); A2's refine row should go; check A3 under the night sky before shipping; Atkinson's slashed zero.

### Recommendation, round two

**A3 in T1, with A1's demo as one row of the plan and A2's hand-off brief.** The plan is the answer shape that works for every question and reads as the studio thinking; the demo makes it alive where one exists; the brief makes "talk to a person" carry the work. Drop A2's refine row. Keep T2 in mind for the food bank, where legibility outranks character.

### If we like this type elsewhere

For T1 (the critic's first choice) and T2 (the food bank's best fit):

- **What it touches.** The tokens in `src/index.css` (`--font-sans`, `--font-serif`, the `@font-face` blocks and the matching `<link rel="preload">` lines in `index.html`), then the 113 hard-coded `font:` shorthands naming Inter or Hanken across 23 stylesheets (`v3.css`, `madrona-v2.css`, `article-template.css`, `cta.css`, `ask-madrona.css` and the rest), the article body (`article-template.css`), headings, the button system in `src/styles/cta.css`, and the share cards (`scripts/make-og.mjs`, `scripts/make-agent-og.mjs` set type in their own SVG templates). `src/data/seoText.json` does not change.
- **Size.** T1 on articles and the Ask panel only (reading surfaces): about a day, low risk. T1 site-wide with Instrument Sans for UI: two to four days, because the 105 distinct sizes should collapse to a scale at the same time, or the new faces inherit the old mess. T2 site-wide is similar in size and simpler (one family).
- **What could go wrong.** Layout shifts: Newsreader at 18px sets wider than Inter at 16, so every measured layout (hero line breaks, card heights, the typed hero) needs a pass at 390 and 1440. The logotype pairing: the wordmark is Figtree caps and stays; a serif body beside it is a classic pairing, a second geometric sans would not be. Dark grounds: Newsreader's thin strokes and Instrument Sans at 14px lose weight on charcoal and plum, so night and dusk need a heavier weight or a larger small size. Performance: two more families is about 160 KB of woff2 (latin); preload only the reading weight. `font-display: optional` on the site means a missing preload ships the fallback, as CLAUDE.md warns.

---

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
