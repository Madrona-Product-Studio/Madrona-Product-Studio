# Astra on Ask Madrona, 2026-12-06

Verbatim answer from Astra (Codex CLI 0.153.4, model reported as gpt-6-astra, `codex exec --sandbox read-only` from the worktree root, stdin /dev/null). The prompt is reproduced at the end. Nothing below the rule is edited.

---

My read: Ask Madrona has the right visual ingredients, but too many elements compete with the question and answer. The strongest version would feel like a small, considered part of the studio: readable, useful, easy to leave, and reliable when interrupted.

This is a code-grounded audit, not a browser usability test. I read the specified files and made no changes.

Research supports the direction: NN/g’s site-chatbot studies favor clear capabilities, relevant starter questions, concise answers, and preserving the reader’s position. Microsoft’s human-AI guidelines emphasize correction, dismissal, and continuity. The exact dimensions and copy below are my design recommendations. [NN/g chatbot guidelines](https://www.nngroup.com/articles/ai-chatbots-design-guidelines/), [NN/g answer design](https://www.nngroup.com/articles/less-chat-more-answer/), [Microsoft human-AI guidelines](https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction-design/).

The five highest-value changes, ranked:

1. Give the question one clear starting point.
   Replace the prominent Beta badge, long introduction, and five-question list with a short introduction, an immediately visible composer, and three starters. Remove counts and service-category homework from the full-page opening.
   Why: People should understand what to ask and begin within a glance.
   Where: src/components/AskMadrona.tsx, src/pages/v3/AskPage.tsx, STARTERS in src/lib/askChat.ts, both CSS files.

2. Make continuity and recovery dependable.
   Put conversation, draft, and active request in one shared store; add Stop, Retry, and explicit interrupted states. Preserve everything when expanding to /ask. Stop clearing the draft before confirming submission is accepted.
   Why: Losing work or control undermines polish faster than any visual detail.
   Where: useAskChat in src/lib/askChat.ts, both send handlers, src/components/AskThread.tsx. Currently the two surfaces share a hook implementation and storage key, but instantiate separate live state.

3. Give each answer a deliberate ending.
   Use readable answer text, at most two compact related-page rows, and one suggested follow-up. Remove the automatic three-card plus three-chip ending.
   Why: A useful answer should resolve the question and make the next decision easier.
   Where: Cards and AskThread in src/components/AskThread.tsx, placesIn in src/lib/askChat.ts, answer and follow-up instructions in api/ask.ts, ask-madrona.css.

4. Treat mobile and keyboard behavior as first-class design.
   Use a full-screen mobile dialog, 44px minimum control targets, composition-safe submission, and deliberate focus restoration. Remove automatic input focus when an answer finishes.
   Why: The current 30px close button, hidden mobile launcher, and focus behavior make the experience harder to discover and control.
   Where: AskMadrona.tsx, AskPage.tsx, both CSS files, and the site navigation entry.

5. Make trust and the human exit concrete.
   Replace “Nothing you type is stored,” keep a visible human route, and offer an editable note hand-off. Replace deployment-key errors and “resting” language with actionable messages.
   Why: Accurate expectations and a useful exit build more confidence than a Beta badge.
   Where: AskPage.tsx, AskMadrona.tsx, api/ask.ts, and the /connect integration. sessionStorage already retains recent conversation turns.

My proposed concept is “Ask Madrona, a quiet working conversation.”

Use warm paper, charcoal actions, and restrained orange links. Keep the panel a light island in every site theme. Use Hanken Grotesk for the title and Inter for everything functional. Separate content with space and hairlines. Reserve enclosure for the panel and composer.

At 1440px, the panel:

- Width 460px, right inset 24px, bottom inset 84px. Height min(680px, viewport height minus 112px).
- A 12px corner radius, one hairline border, and a restrained shadow.
- Header: title on the left; expand and close controls on the right, each 44px square. Accessible names: “Open full page” and “Close Ask Madrona.”
- A quiet “Talk to a person” action immediately beneath the title.
- Content padding 24px. Title 22px/26px; answers and input 16px/24px; supporting text 13px/18px.
- Empty state: introduction, composer, disclosure, then three starter rows. The question field appears before suggestions.
- Once submitted: the middle becomes the scrolling transcript; the composer docks beneath it. Remove the introduction and starters.
- Keep the desktop panel nonmodal. The page remains available, with no backdrop. Escape closes the panel when focus is inside it; closing restores the actual invoking control.

At 390px, the panel:

- Open a full-screen modal using the available viewport height, with safe-area padding and no outer radius.
- Use 16px horizontal padding, leaving 358px for content.
- Keep the title and close control visible at the top. Put “Open full page” and “Talk to a person” in a second utility row.
- Keep the composer above the software keyboard. Only the transcript scrolls during a conversation.
- Focus the title on opening so the keyboard does not immediately consume the screen. Tapping the field opens it.
- Make the background inert, contain keyboard focus, and restore focus to the invoking control on close. These are modal requirements, not optional polish. [W3C modal-dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
- Add a visible “Ask” control beside the mobile menu, with a 44px target. Keep the menu entry too. Do not restore the floating pill that previously covered content.

At 1440px, the full page:

- Use a 1200px content width with 120px outer margins.
- Grid: 320px left rail, 64px gap, 816px conversation area.
- Left rail: “Ask Madrona,” a short headline, the introduction, and the human route. Remove inventory counts.
- Right side: the same conversation component, with a 64px utility header and height min(760px, viewport height minus 160px). Limit answer text to roughly 65 characters per line.
- Keep the paper surface, but remove the oversized card shadow.
- Put the library below the conversation section, introduced by “Browse guides and demos.” Retain the labeled two-column structure and existing grouped links.

At 390px, the full page:

- Use one column with 16px gutters.
- Show a compact title and introduction, then the composer and the same three starters. No large marketing headline above the task.
- During conversation, let the document scroll and keep the composer sticky at the bottom. Avoid a second scrollable transcript inside the page.
- Put the library behind a collapsed “Browse guides and demos” disclosure below the conversation.
- The full page is ordinary page content, not a dialog. No focus trap or automatic input focus on arrival.

The states and exact copy:

Empty

Title: “Ask Madrona”

Full-page rail headline: “What are you working on?”

Introduction: “Ask about AI, a website, an online store, or a product idea. Get a short answer and useful links from our site.”

Visible field label: “Your question”

Placeholder: “What would you like help with?”

Primary button: “Ask”

Starter label: “Or start here”

Starters:
- “Where could AI help my business?”
- “What would a new website cost?”
- “How do I test a product idea?”

These are my proposed defaults. On a service page, replace one with a relevant question using a deterministic page mapping. Do not generate a new menu on every opening.

Disclosure: “AI answers can be wrong. Check important details with us.”

Adjacent controls: “About this chat” and “Talk to a person”

“About this chat” reveals:
“Recent messages are saved in this browser tab so you can continue. Your question and recent messages are sent to our AI provider to generate an answer. Avoid sharing private information. Clear this chat removes its saved messages from this tab.”

Do not make a provider-retention promise without verifying it.

Typing

The textarea grows from two to six lines, then scrolls internally. Keep the label visible. Suggestions remain in place, avoiding a layout jump while typing.

Desktop help: “Enter to ask. Shift+Enter for a new line.”

On mobile, Return inserts a line break; the visible Ask button submits. During an input-method composition session, Enter never submits.

Enable Ask for non-whitespace input. Enforce the existing 1,000-character limit with a visible counter near the limit. For an oversized paste, preserve the text and say: “Please shorten your question to 1,000 characters.”

Streaming

Place the submitted question above the answer, labeled “You.” Use a subtle paper tint and left alignment instead of a dark, right-aligned message bubble.

Answer label: “Madrona AI”

Waiting text: “Preparing an answer…”

After eight seconds without answer text: “This is taking longer than usual. You can keep waiting or talk to a person.”

Once text arrives, show it immediately. No simulated typing delay.

Replace Ask with “Stop.” Allow composing the next question while the current answer runs, but do not queue it silently.

Keep the beginning of the answer visible. Never chase incoming tokens down the page. If the reader scrolls away, show “Back to latest.”

Announce waiting, completion, and errors through a separate status region. Do not make every streamed token a live announcement. Do not move focus on completion. [W3C status-message guidance](https://www.w3.org/WAI/WCAG21/Understanding/status-messages).

Stopped or interrupted

Keep received text and label it clearly:

“Answer stopped. This response is incomplete.”

Actions: “Try again” and “Ask another question.”

A retry replaces that response, preserving the original question. It should not create a duplicate question.

Require the server’s completion event before marking an answer complete. The current client treats the stream ending as sufficient, which can make an interrupted response look finished.

Answered

Default answer structure: a direct opening sentence, up to three useful points, and an optional limitation. Aim for 80 to 140 words when the question warrants it; simple factual answers can be much shorter.

Use inline links where they substantively help. Beneath the answer, show at most two distinct destinations as hairline rows labeled “Related pages.” Do not call them “Sources”: an allowlisted URL verifies a destination, not every claim in the answer.

Then show one optional follow-up under “Ask next.” Allow zero when the task is complete.

For the invoice question, an illustrative answer is:

“Yes. AI can draft reminders for overdue invoices, while you approve each message before it goes out.

Start with one repeatable workflow: identify overdue invoices, draft a reminder, and review it. Keep disputed invoices and sensitive customer situations with a person.

Our invoice-chasing demo shows how that approval step can work.”

Related-page row: “Try the invoice-chasing demo →”
Destination: /tools/invoice-chasing

Suggested follow-up: “What would setup involve?”

Keep “Copy answer” available beneath completed answers, changing to “Copied” after activation. Put “Clear this chat” in the utility menu, with a confirmation explaining that it removes this tab’s saved conversation.

Error

Show errors as interface status, separate from answer prose.

Before any answer:
“We couldn’t get an answer. Your question is still here.”

After a partial answer:
“The connection stopped before the answer finished. You can retry your question.”

Temporary request limit:
“You’ve reached the question limit for now. Please try again later, or send us a note.”

Service unavailable:
“Ask Madrona is unavailable right now. You can still browse the site or send us a note.”

Recovery controls, where applicable: “Try again,” “Edit question,” and “Talk to a person.”

Never expose API-key details or imply the assistant needs rest.

Hand-off to a person

“Talk to a person” opens a small hand-off view within the existing surface.

Title: “Talk to the studio”

Text: “Send us a note about what you need. The first conversation is free. We reply within two business days.”

Offer an editable field labeled “What would you like us to know?” populated with the visitor’s latest question, not an automatically attached transcript.

Helper: “You can edit this before sending. Your chat is not attached.”

Primary button: “Tell us about your project”
Secondary button: “Back to chat”
Email alternative: “Email hello@madronaproduct.com”

The primary button opens /connect with the reviewed text preserved in the form. It does not send anything yet. This needs an explicit integration, not merely a link to the existing blank contact page.

Motion:

- Desktop panel entrance: opacity 0 to 1 and translateY(8px) to 0 over 180ms, cubic-bezier(.23,1,.32,1). Exit: reverse over 120ms.
- Mobile dialog entrance: translateY(16px) to 0 with opacity over 200ms using the same easing. Exit: 140ms.
- Use interruptible transitions. Keep the closing surface mounted until its exit finishes; the current hidden attribute prevents an exit animation.
- Starter removal and composer docking happen immediately on submission. Do not animate the entire layout.
- Streamed text has no entrance animation. Related links appear together with a 120ms opacity transition.
- Button press: scale to .98 over 100ms for pointer interaction. No bouncing or staggered chips.
- Reduced motion and keyboard-triggered opening: immediate state changes. No scrolling animation on submission.

What I would not do:

- Add an avatar, greeting carousel, sparkles, or a stronger fictional personality. The studio’s judgment should supply the character.
- Make the orange brighter or more prevalent. Improve hierarchy, type size, and spacing first.
- Force three follow-ups after every answer. Completion is a successful outcome.
- Present destination checking as answer verification. Preserve the allowlist, but avoid confidence badges or invented citations.
- Auto-open the panel, repeatedly nudge visitors, or push contact after every answer. Let intent determine the next step.
- Add voice, uploads, saved-chat folders, or a model picker in this pass. They increase scope before the basic conversation is dependable.

For the food bank assistant, transfer the readable layout, explicit states, short task starters, stable reading position, and easy human route. Change the opening to concrete tasks such as “Find food,” “Hours and locations,” and “What should I bring?” Make language selection visible before typing, support right-to-left layouts and longer translations, and have people review critical translations. Keep shopper guidance separate from authenticated staff tools. Do not transfer sales prompts, business terminology, or persistent chat by default on shared devices. The assistant should help people reach verified information and assistance, with availability and eligibility facts coming from maintained organizational sources.

---

## The prompt

```
You are Astra, a senior product designer giving an independent design read. Work read-only.

The owner of Madrona Product Studio (a small senior product studio in Bellingham, WA; site madronaproduct.com, Vite + React) said, in his words: "I'd like to do a design pass on the agent experience on madrona (maybe we'll use for this design as well) I don't love the madrona conversational agent design. can you do some research and best practice gathering and then do an audit of ours and propose some adjustments and options to review ... its ok currently, but want it to look best in class and be super easy and delightful to use." "This design as well" refers to a staff and shopper assistant he is planning for a food bank, so the pattern should transfer to a calmer, plainer, multilingual setting.

The current experience ("Ask Madrona", BETA): a panel that opens over the page from a small charcoal "Ask" pill in the bottom-right corner (hidden on phones, where Ask is reached from the menu). The panel has a title, a BETA pill, two lines of intro with an "Open the full page" link, a "TRY ONE" list of five starter questions separated by hairlines (Can AI chase my overdue invoices? / Show me an AI agent that actually works / What does a new website cost, and how long does it take? / I have an idea for an app. Where do I start? / What should I not use AI for?), then a large text box with the placeholder "I run a... and I'm wondering...", a line "Answers are written by AI and can be wrong. Talk to a person", and an uppercase ASK button. Answers stream in; links are restricted to an allowlist of site pages, and up to three "Read more on the site" cards plus up to three "Ask next" follow-up chips appear after an answer. There is also a full page at /ask (rail on the left with headline and counts, conversation card on the right with starter questions grouped by four service areas, and a library of everything Ask can point to below).

You may read these files in the repo to ground your view: src/components/AskMadrona.tsx, src/components/AskThread.tsx, src/components/ask-madrona.css, src/lib/askChat.ts, src/pages/v3/AskPage.tsx, src/pages/v3/ask-page.css, api/ask.ts, and CLAUDE.md (the brand and design system: warm paper grounds, one madrona orange accent used sparingly, charcoal action buttons, Hanken Grotesk display and Inter body, hairlines over boxes, labeled two-column spreads over centered stacks, no gradients, no em-dashes in copy).

Give me, in plain text:
1. Your five highest-value changes, ranked, each with a one-line why and where in the code it lands.
2. One concept for a best-in-class version, described precisely enough to build: layout at 390px and 1440px wide (panel and full page), every state (empty, typing, streaming, answered with links and a next step, error, hand-off to a person), motion (what moves, durations, easing), and the exact copy (title, intro, placeholder, starters, disclosure, buttons, error and hand-off text).
3. What you would NOT do, and why.
4. One short note on what transfers to a calm, plain, multilingual food bank assistant for staff and shoppers, and what does not.
Be concrete and opinionated. Do not use em-dashes.
```
