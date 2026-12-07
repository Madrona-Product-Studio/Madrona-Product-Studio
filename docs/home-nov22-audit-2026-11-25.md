# Home page audit: the Nov 22 working version

Madrona Product Studio. Written 2026-11-25, about 8:30pm PT. Read-only audit: no file under `src/` was changed, nothing was committed, deployed, installed or sent.

**What was audited:** `http://localhost:5182/` on branch `home/nov22-three-worth-doing` (`src/pages/v3/HomeV3.tsx`, `src/pages/v3/showcase/`, `src/pages/v3/Hero.tsx`).
**Judged against:** the landing-page playbook and its 48-point scorecard, the madrona-critic dimensions and AI tells, the image-studio and motion skills, the site `CLAUDE.md`, and Helm's landing variant at `http://localhost:3117/lab/landing-talk`.
**Evidence:** 64 screenshots in `shots/home-nov22-audit/` (file names are given beside each finding). The page was in its night sky when captured (8pm); a day-sky set is included (`day-*.png`).

---

## 1. Summary

1. **The page scores 32 of 48, with one automatic fail:** the first screen shows no work (line 16). The playbook's reading for this band fits: the page tells more than it shows.
2. **The structure and the writing are good and should stay.** Labeled spreads, one idea per section, "Twelve things AI could do here. Three worth doing." is the strongest line on the site. No em-dashes, no centered stacks.
3. **Five of the page's raster images are July concept mock-ups, not the real thing.** The Berry Good storefront, phone and order pictures show a site that does not exist (it says "Oregon grown" and "Salem, OR"; the live demo is in the Nooksack Valley with a different headline and layout). The Helm tile shows an invented app ("Agent Orchestrator") that looks nothing like Helm.
4. **The real replacements already exist.** Real screenshots of the live Berry Good, Spring Line, Helm and Lila sites are in the repo (`docs/madrona-v2-build-kit/product-proof/*/tour-*.webp`, Oct 12 and 13) and Helm's 15-second demo recording is a 593 KB file. Swapping them in is small work and clears every fake-UI problem.
5. **To reach the Helm standard, the page needs recordings and live pieces of real work,** starting with the hero. Helm shows a recording of a real demo account, live components with a working switch, and real file lines, each with a caption saying what is real and what is scripted. Madrona shows a route diagram, three invented examples, and mock-ups.

The blank white showcase frames seen earlier are **lazy-loading, not broken** (details in section 5, item 9).

---

## 2. The playbook scorecard

Scored 0, 1 or 2 per line, as the playbook describes. Desktop at 1440, phone at 390.

| # | Check | Score | Evidence |
|---|---|---|---|
| **A** | **What it is** | **4 / 6** | |
| 1 | Five-second test | 1 | The headline ("So much is possible now. Let's get to work on what matters.") could belong to any company; a stranger gets "studio" only from the small kicker and the four route labels (`first-screen-1440-t4.png`). |
| 2 | Category named in plain words | 1 | "A Pacific Northwest studio" is in the kicker, but neither the headline nor the lede says "we design and build websites, stores, products and AI tools". |
| 3 | One idea, said once | 2 | "The job now is focus" in the lede, then "Twelve things AI could do here. Three worth doing." Nothing contradicts it. |
| **B** | **Who it is for** | **5 / 6** | |
| 4 | Audience named | 2 | "For a business, a nonprofit, or an idea worth building" in the lede, and a "Who we work with" section as the second screen (`sec-who-1440.png`). |
| 5 | Audience shown | 1 | Roles appear only as invented examples ("a six-person service business"). No real person, client or maker is on the page. |
| 6 | Sample content fits them | 2 | Unpaid invoices, a two-star review, a sailing school's Saturday bookings. This is the page's best quality. |
| **C** | **What it can do** | **5 / 6** | |
| 7 | Three to five capabilities | 2 | Four numbered areas, each with its own section. |
| 8 | One claim, one picture | 1 | Every area has one window, but the brand and store pictures are concept mock-ups of a site that is not the one linked, and area 04's "first version" is a phone drawn with grey bars. They illustrate; they do not prove. |
| 9 | A stranger could list them back | 2 | The hero route names all four, and the sections repeat them in order. |
| **D** | **Why it is for you** | **4 / 6** | |
| 10 | Pain or gain in the visitor's words | 2 | "The admin eats your evenings", "answer the same questions all day", and the crossed-out list with a reason for each. |
| 11 | A reason to believe | 1 | No number, no named person, no client. The only specifics are links to our own live products and demo sites, and the pictures beside those links are not of them. |
| 12 | Proof honest, and placed after the what | 1 | Labels are honest ("Illustrative example", "Example build"), but the Berry Good images do not match the linked site and the Helm tile is typed `screenshot` in the data while showing an invented interface. |
| **E** | **A clear way to start** | **4 / 6** | |
| 13 | One primary button in the first screen | 2 | "Get in touch" is dominant; "See the work" is clearly quieter. |
| 14 | Says what happens and what it costs | 1 | The hero button says nothing about what happens. The close does it well ("Send a note · Free", "reply within two business days") but that is eight screens down (`sec-sitefooter-1440.png`). |
| 15 | Always in reach | 1 | The header scrolls away and does not return on scroll-up (`scrolled-up-a-little-1440.png`); on a phone the button is inside the menu. The wording also changes: "Get in touch" at the top, "Send us a note" at the close. |
| **F** | **Show, don't tell** | **4 / 8** | |
| 16 | The product is on the first screen | **0** | The right half of the hero is the chart and a route of four labels: a diagram of the table of contents. No work is visible. **Automatic fail.** |
| 17 | Shown doing something | 1 | Three scripted loops (twelve dots crossed off, a week ticking to done, five steps walking). They are well made, but all three animate invented content, not a product. |
| 18 | Pictures outnumber paragraphs | 1 | "Who we work with" and "Not sure yet" are text only, and the hero lede and most area paragraphs run four lines at 1440. |
| 19 | One thing to touch | 2 | Tabs on every window, the "Sounds like you?" lines that drive them, the five steps, and the Ask rows. |
| **G** | **Craft** | **4 / 6** | |
| 20 | A look of its own | 2 | The chart of the bay, the frond, the one orange, the sky that follows the sun. Recognizable with the logo covered. |
| 21 | Motion has a job and can rest | 1 | The showcase loops play once and stop, which is right. The hero contours drift without end and are decoration (`first-screen-1440-t0.png` against `-t4.png`). No pause control anywhere. |
| 22 | Nothing broken or covering | 1 | The floating Ask button sits on top of content on a phone, including the "Needs you" label that is the point of the week window (`sec-area-running-390.png`). The grey-bar phone is a placeholder. |
| **H** | **Mobile, 390px** | **2 / 4** | |
| 23 | First phone screen passes 1, 13 and 16 | 1 | Headline 46px, button full width, no sideways scroll. But the first showcase starts 2,519px down, three full screens, behind the hero, the Who list and a rail of text (`first-screen-390-t4.png`). |
| 24 | Product readable on the phone | 1 | The coded windows reflow well. The storefront image is shrunk, not cropped, so its text is unreadable, and the product tiles become 116px thumbnails (`sec-area-store-390.png`, `sec-area-built-390.png`). |
| | **Total** | **32 / 48** | Band: "the page tells more than it shows; rebuild the hero and the capability sections." Plus the automatic fail on line 16. |

### The three changes that would move the score most

1. **Put real work in the hero.** Replace the route-as-artwork with a frame of real work that moves, and keep the four area names as its switcher. Moves line 16 from 0 to 2 and lifts 1, 17 and 23. Worth about 5 points and clears the automatic fail.
2. **Replace every mock-up with a capture or recording of the live thing.** The Berry Good tabs, the Helm and Lila tiles, the grey-bar phone. Lifts 8, 11, 12, 22 and 24. Worth about 5 points, and the first half of it is a swap of files already in the repo.
3. **Say what Madrona is, and make the door the same everywhere.** A plain definition line under the headline, one button wording ("Send us a note", which is the house rule), the cost of trying beside it ("Free. A reply within two business days."), and the button kept in reach on scroll and in the phone bar. Lifts 1, 2, 14 and 15. Worth about 4 points.

Done together these put the page at about 44 to 46, inside the playbook's best-in-class band.

---

## 3. Asset inventory, in page order

Condition key: **current** (made for this version or still true), **dated** (older than the product it shows), **placeholder** (stands in for something real), **broken** (shows something untrue).

| # | Asset | Where in the code | How it is made | Condition | Verdict | Why |
|---|---|---|---|---|---|---|
| 1 | Header lockup (frond and wordmark) | `src/pages/lab/M2Nav.tsx`, files in `public/brand/` | Outlined SVG | Current | Keep | The settled identity, crisp in both skies. |
| 2 | Chart of the bay (drifting contours, coordinates stamp) | `src/pages/v3/HeroChart.tsx` | Live canvas, generated in code, follows the theme | Current | Keep, demote | It is the brand's own texture and it is good; it should sit behind the work, not stand in for it. |
| 3 | Hero route (four waypoints, draws once) | `src/pages/v3/HeroRoute.tsx`, `hero-route.css` | Code-native SVG and HTML, one-shot motion | Current | Rework | Well drawn, but it fills the one slot where the playbook wants the product, with a list of section names. |
| 4 | "Who we work with" list | `HomeV3.tsx` (`WHO`) | Text only | Current | Rework | The only place the audience is named has no face, role or piece of work beside it. |
| 5 | Twelve ideas window (map, three kept, crossed-out list; three tabs) | `showcase/ChoosingShowcase.tsx` (`OpportunityList`) | Live component, CSS motion, hard-coded example copy | Current (Nov 22) | Rework | The best idea on the page, but the map is not data: the same twelve dot positions serve all three examples and the nine grey dots cannot be read. |
| 6 | "This week" window | `showcase/WeekShowcase.tsx` | Live component, one-shot motion, invented week | Dated (Sep 29) | Replace | An invented list in a fake window, sitting right above a claim ("a command center for the business") that the studio has a real product for. |
| 7 | Window chrome (three dots, tab strip) used on five windows | `showcase/brand.css`, `ReadCard` | CSS | Current | Keep, thin out | Fine as a frame for a real site; on the invented windows the traffic-light dots add a second layer of pretend. |
| 8 | Brand tab 1, "Brand": Berry Good brand board flat lay | `BrandShowcase.tsx`, `docs/madrona-v2-build-kit/placeholders/product-proof/berry-good-brand-system-wide.webp` | Generated image (July 26), logo and text rendered by the image model | Placeholder (it lives in a folder named `placeholders`) | Replace | The skill's own rule is never to let an image model render final logos or text; the small type on the board is model-made. |
| 9 | Brand tab 2, "On a phone" | `berry-good/berry-storefront-mobile.webp` | Generated concept mock-up (July 26) | Broken | Replace | Not a phone and not the site: it is a wide mock-up with a headline ("Picked with care. Delivered to you.") the live demo never had. |
| 10 | Brand tab 3, "Rigging shop" | `spring-line/spring-line-site-home.webp` | Real screenshot of the live demo (Oct 12) | Current | Keep | The real site, readable, with its link going to the same thing. This is the standard for the others. |
| 11 | Store tab 1, "Storefront" | `berry-good/berry-storefront-desktop.webp` | Generated concept mock-up (July 26) | Broken | Replace | Says "Oregon grown" and shows a layout, nav and headline that differ from the live storefront its link opens (`live-berry-good-1440.png`). |
| 12 | Store tab 2, "Order to pickup" | `berry-good/berry-customer-journey.webp` | Generated four-phone board (July 26) | Broken | Replace | "123 Berry Lane, Salem, OR", a 503 phone number, and an order that totals $19.44 on one phone and $18.00 on the next. |
| 13 | Store tab 3, "Spring List" | `spring-line/spring-line-spring-list.webp` | Real screenshot of the live demo (Oct 12) | Current | Keep | Real page, real link, and the content (a $120 yearly list) makes the loyalty point on its own. |
| 14 | Five-step idea window (three tabs, five scenes each) | `ChoosingShowcase.tsx` (`FirstVersion`) | Live component, CSS motion, hard-coded example copy | Current (Nov 22) | Rework | Good structure, but the scenes are mostly sentences in a box, and the quotes in step 1 are invented customer quotes. |
| 15 | Step 2 market map (three dots and "the gap") | Same file, `Scene` step 1 | Code-native diagram | Current | Rework | Reads as a diagram of a conclusion; four labels on an axis with no second dimension. |
| 16 | Step 4 phone wireframe | Same file, `.ch-phone` | CSS shapes: a title bar, two grey lines, two empty fields, one button | Placeholder | Replace | This is exactly the "mock-up with grey bars" the Helm standard rules out, and it stands for "the first version", the thing the studio actually ships. |
| 17 | Step 5 "live" rows | Same file, `.ch-live` | Code-native list | Current | Rework | Invented bookings presented with green ticks; would be stronger as a real screen from a shipped first version. |
| 18 | Helm tile | `showcase/ProductsShowcase.tsx`, `site-assets/helm-tile.webp` | Generated desk scene with an invented interface (July 26) | Broken | Replace | Shows a notes app called Helm with "Agent Orchestrator" and a "New Doc" button; the real Helm is a Today screen with Life and Work. Marked `type: "screenshot"` in `studioProducts.ts`. |
| 19 | Lila Trips tile | `product-proof/lila/lila-tile-devices.webp` | Generated desk scene with what appear to be real Lila screens set into devices (July 26) | Dated | Rework | Attractive and probably truthful, but at 248px wide (116px on a phone) no screen can be read, so it works as mood only. |
| 20 | Stage marks (Beta, Live) | `ProductsShowcase.tsx` (`Stage`) | Code | Current | Keep | Honest and read straight from the product data. |
| 21 | Ask rows and the floating Ask button | `HomeV3.tsx` (`QUESTIONS`), `src/lib/ask` | Live component | Current | Rework | A real working piece of the studio's product, shown only as four lines of text; and the button covers content on a phone. |
| 22 | The close: "It starts with a short note" and the three steps | `src/pages/lab/SiteFooter.tsx` | Code | Current | Keep | The clearest "what happens and what it costs" on the page. |

Count: 22 assets. 7 keep, 8 rework, 7 replace.

---

## 4. Proposed new assets

Sizes: **S** is under half a day, **M** is one to two days, **L** is three or more, including the review gates.

### What the Helm standard is, specifically

Helm's page (`helm-scroll-01` to `-09-1440.png`) does five things Madrona's does not:

- **A recording of the real product in the hero.** `helm-demo-desk.mp4`, 15 seconds, muted, looping, 593 KB, with a poster image and a Pause button. Above it, a caption that says exactly what it is: "A recording of the demo account. Marisol runs a two-crew landscaping company and a household."
- **Step captions tied to the recording.** "1 You say it. 2 Helm files it. 3 Work and life stay apart", with a progress line under the active one.
- **Live components, not pictures of them.** The Today card is the app's own component with a working Life and Work switch, real checkboxes and real "Send" and "Call" buttons.
- **Real lines from a real file.** `your-life.md` with line numbers, a commit line ("1 commit, written by Claude, 8:10 AM"), and three account outlines you can open.
- **A label on everything that is not real.** "A scripted example; the person and the number are invented. Texting a line in works today. Calls and replies are in development." And a signed maker line: "Helm is made by Charlie Koch at Madrona Product Studio. He ran a job search, five side products and a family on this file for a year before it was a product."

For Madrona to match it, every frame on the page has to be one of: a recording of a live site or product the visitor can open, a live component, or a real document. The studio already has the material: two demo businesses that are fully built and public, three live products, a working assessment at `/ai-opportunities`, and a working Ask panel.

### Replacements and reworks

| For asset | Proposed new asset | Real source material | Capability | Size |
|---|---|---|---|---|
| 9, 11, 12 (Berry Good tabs), first pass | Swap in the real captures: `tour-home.webp` for Storefront, `tour-phone.webp` (780 by 1688, a true phone capture) for On a phone, `tour-order.webp` for Order to pickup. Crop to the frame, top-aligned, so text stays readable. | `docs/madrona-v2-build-kit/product-proof/berry-good/tour-*.webp`, already used on the service pages | Static real screenshots | S |
| 18 (Helm tile), first pass | The real Helm screen: `product-proof/helm/tour-home.webp`, or the poster frame of Helm's demo recording. Fix `type` so it is true. | That file; `helm-demo-desk.jpg` in the Helm repo's `public/landing/` | Static real screenshot | S |
| 12 (Order to pickup), second pass | A 10 to 12 second muted loop at phone width: open the storefront, pick raspberries, choose a pickup day, reach the confirmation. Poster frame, Pause control, reduced-motion still. Caption: "A recording of the demo storefront. Open it and place the same order." | The live demo at berry-good-sigma.vercel.app | Screen recording of a real product (Playwright video or the screen recorder), encoded small | M |
| 18 and 19 (our own products) | Make this section the Helm-standard moment. Two larger frames: Helm's existing 15-second demo recording, and a matching recording of Lila Trips turning a one-line idea into a day-by-day trip. Each with a one-line caption saying it is a recording of the live product, and the existing link beside it. | `helm-demo-desk.mp4` (exists, 593 KB); lilatrips.com, with `tour-itinerary.webp` as the poster | Screen recording, reused and new | M |
| 3 (hero) | "The work, moving." The right half of the hero becomes one real frame rising off the bottom edge, playing a short cut from each of the four areas in turn: the assessment result, the Spring Line site, the Berry Good order, the Helm Today screen. The four route stops stay and become its switcher and captions, the way Helm's three steps sit under its recording. The chart stays as the ground behind it. On a phone, crop the frame, do not shrink it. | The four recordings and captures above | Recordings plus a coded switcher; goes through the motion review gate with three or four distinct directions | L |
| 6 ("This week" window) | The real command center. Either Helm's own "Waiting on your call" card as a recording from the demo account (a real list, real Send and Review buttons), or the Spring Line job board and status text, which are live pages. Keep the "3 handled, 1 needs you" idea as the caption. | Helm demo account; `spring-line/spring-line-job-board.webp` and `-status-text.webp`; spring-line.vercel.app/board/ | Screen recording, or real screenshots with a caption | M |
| 5 (twelve ideas window) | Keep the window and the motion. Make it true: run the real assessment for each of the three example businesses and show its actual result, label every dot on hover and tap, place the dots from the result and not from one shared set of coordinates, and caption it "This is the read the free assessment gives you" beside the existing link. | The live tool at `/ai-opportunities` (`ref-ai-opportunities-1440.png`), run on Spring Line and Berry Good, whose job lists and policies the studio already wrote | Live component fed by a real result | M |
| 8 (brand board) | A code-native brand board built from Berry Good's real identity: the actual logo SVG, the palette tokens and the typefaces from the deployed site, laid out as a spread. If a photographic version is still wanted, generate the scene and composite the real art in, never model-rendered type. Or lead this tab with the Spring Line board, which is the stronger piece. | The Berry Good site's own tokens and logo; `spring-line/spring-line-brand-flatlay.webp` | Code-native SVG and HTML; optional generated photography with real art composited | M |
| 16 (grey-bar phone) and 17 (live rows) | A real first version. For the sailing-school tab, build the one page the copy describes (a booking and a deposit) as a small live component a visitor can tap through; or show a real first version the studio shipped, as a screenshot with its date. | The copy already in `IDEAS`; or the earliest live screen of Lila Trips or Helm | Live component, or a dated real screenshot | M |
| 14, 15 (five steps) | Tell the five steps once with one of the studio's own products and its real artifacts: a real interview note, the real competitive notes, the real one-line vision, the real first screen, the real first week of use. Keep the three invented examples as the lighter tabs. | Charlie's own files for Helm or Lila Trips; needs him to pick what can be shown | Real documents shown as text, the way Helm shows `your-life.md` | L |
| 21 (Ask) | Show one real answer. Beside the four questions, a captured exchange from the live Ask panel, labeled with its date and "a real answer, unedited". | The live panel | Captured real output as text | S |
| 4 (Who we work with) | A signed line and a face. One sentence from Charlie on who he works with and why, with the existing headshot, in this section or in the close. | `site-assets/about-charlie-headshot.webp` | Real photograph, already in the repo | S |
| 19 (Lila tile), if the recording waits | Crop to a single readable Lila screen instead of the whole desk scene. | `product-proof/lila/tour-itinerary.webp` | Static real screenshot | S |

---

## 5. AI tells and credibility problems

Critic read on the six dimensions: hierarchy **strong**, structure over stack **strong**, restraint **adequate**, color discipline **strong**, type and rhythm **strong**, credibility of content **weak**. Items 1 and 2 below are the kind the critic blocks on (fake interface in generated imagery, factual drift). Nothing else on the page reads as generated: no centered stacks, no gradients or glows, no three identical cards, no em-dashes in the copy.

| # | Problem | Visible in |
|---|---|---|
| 1 | **Invented interface in a generated image.** The Helm tile shows a document editor with "Agent Orchestrator", "New Doc", a tag list and a JSON block. None of it exists in Helm. The phone's status bar is garbled. The row links to helm.day/demo, which looks nothing like it. | `sec-area-built-1440.png`; source `docs/madrona-v2-build-kit/site-assets/helm-tile.webp` |
| 2 | **Factual drift between our own assets.** The brand board says "A u-pick berry farm in the Nooksack Valley". The storefront picture beside it in the next section says "Oregon grown". The order picture gives the address as Salem, Oregon with a 503 number. The live site says Lynden, Washington. | `sec-area-brand-1440.png`, `sec-area-store-1440.png`, `asset-store-tab2-1440.png`, `live-berry-good-1440.png` |
| 3 | **The picture is not the thing the link opens.** "Visit the storefront" and "Try ordering" go to a site whose headline is "Real fruit. Real simple." The pictures show "Picked with care. Delivered to you." with a different nav, layout and product cards. | `asset-store-tab1-1440.png` against `live-berry-good-1440.png` |
| 4 | **Sums that do not add up inside one image.** The order phone shows a total of $19.44; the confirmation phone beside it shows $18.00. Typical of a generated board. | `asset-store-tab2-1440.png` |
| 5 | **A tab called "On a phone" that is not a phone.** It is a wide mock-up cropped into the window. | `asset-brand-tab2-1440.png` |
| 6 | **A wireframe with grey bars stands for the finished product.** Step 4, "The first version". | `asset-idea-step4-1440.png` |
| 7 | **A chart that is not data.** The twelve dots sit in the same places for the service business, the nonprofit and the shop, and the nine grey ones carry no labels. A careful visitor who switches tabs will see the map not change. | `sec-area-business-1440.png` against `asset-business-tab2-expanded-1440.png` |
| 8 | **Invented customer quotes.** Step 1 shows three speech bubbles in quotation marks. The window is labeled "Illustrative example" at the bottom, but quotes are the one place a reader assumes a real person. | `sec-area-idea-1440.png` |
| 9 | **Images arrive late (not broken).** The eight raster images in the brand, store and products sections are `loading="lazy"`. Before the page is scrolled each has no source and zero width; after scrolling all eight load at full size, with no console errors and no failed requests. A full-page capture, or a very fast scroll, sees white frames. Worth a low-quality placeholder or eager loading for the first tab of each window. | Measured by script; `sec-area-brand-1440.png` shows them loaded |
| 10 | **The Ask button covers content on a phone.** It sits on the "Needs you" label in the week window, on the Beta link in area 01, and on body text in area 04. | `sec-area-running-390.png`, `sec-area-business-390.png`, `sec-area-idea-390.png`, `first-screen-390-t4.png` |
| 11 | **A blank box while the animation plays, on a phone.** During the twelve-ideas count the space for the three kept items is held empty, about a third of the screen. | `scrolled-up-a-little-390.png` |
| 12 | **Button wording breaks the house rule.** The site `CLAUDE.md` says page buttons read "Send us a note" with the email beside them, and only the nav says "Get in touch". The hero button says "Get in touch" with no email. | `first-screen-1440-t4.png`, `day-first-screen-1440.png` |
| 13 | **Five windows wear the same browser dots.** The three-dot chrome is on the two real-site windows, where it is right, and on three invented ones, where it dresses made-up content as software. Mild, but it is the one repeated decoration on the page. | `sec-area-business-1440.png`, `sec-area-running-1440.png`, `sec-area-idea-1440.png` |
| 14 | **Slight softness at standard-density screens.** The window images declare a 560px slot but render at 655px at 1440, so a 640px file is stretched. Retina screens are fine. | Measured by script (`naturalWidth` 559 in a 655px frame) |

---

## 6. Worklist for a build session, most valuable first

1. **Swap the mock-ups for the real captures already in the repo.** Berry Good Storefront, On a phone and Order to pickup from `product-proof/berry-good/tour-*.webp`; the Helm tile from `product-proof/helm/tour-home.webp`; fix the `type: "screenshot"` claim. Clears tells 1 to 5. **S**
2. **Fix the door.** A plain definition line in the hero; "Send us a note" with the email and "Free. A reply within two business days." beside it; the same button in a header that stays in reach and in the phone bar. **S**
3. **Record the real things.** Four short muted loops with poster, Pause and a reduced-motion still: the Berry Good order, the Spring Line job board, Lila Trips planning a trip, and Helm's existing demo recording reused. Each captioned as a recording of a live product. **M**
4. **Rebuild the hero's right half around those recordings,** with the four areas as the switcher and the chart as the ground. Three or four distinct directions on one preview page, per the motion gate, then one pick from Charlie. **L**
5. **Make the twelve-ideas window true.** Real assessment results for the three examples, labeled dots, positions from the result, and the caption tying it to the free assessment. **M**
6. **Replace the "This week" window and the grey-bar phone with real work.** The Helm or Spring Line command surface for the first; a tappable one-page booking or a dated real first version for the second. **M**
7. **Rebuild the Berry Good brand board in code** from the real logo, palette and type, or lead that tab with Spring Line. **M**
8. **Phone pass and the human touch.** Show each window before its rail of text or crop it into the first scroll, stop the Ask button covering content, close the blank box during the count, load the first tab's image eagerly, and add Charlie's signed line with his headshot. **S to M**

Items 1 and 2 alone take the page from 32 to about 38 and remove the credibility block. Items 3 and 4 are what take it to the Helm standard.

---

## 7. What I could not check

- **The day sky was captured for five views only** (first screen, area 01, area 02, our own products, the close). The full audit was done in the night sky the page chose at 8pm. Dusk was not captured.
- **Hover states, focus states and the tab tour's timing** were not watched. Tabs and steps were clicked by script and the settled frame photographed. Step 5 of the idea window was caught with two of its three rows in; I take that to be the stagger, not a bug, but did not confirm it.
- **Motion itself.** Stills only. The twelve-dot count, the week list and the route draw are described from the code and from frames, not from watching them play. No animation was judged for feel.
- **The Ask panel was not opened,** because opening it with a question sends that question to a service. What it answers, and how well, is unseen.
- **The assessment at `/ai-opportunities` was photographed once** (its first screen) and not filled in. Whether its result looks like the twelve-ideas window is assumed from the page copy, not seen.
- **Whether the Lila Trips tile's screens are true to the live site** was not checked against lilatrips.com.
- **Helm's page was captured at 1440 only,** nine viewports of about 6,900px. Its phone layout, its second video (`helm-demo-phone.mp4`, which was not playing at 1440) and its interactive pieces were not exercised. The recording's content was seen in one frame.
- **The live Berry Good site** was captured once at 1440 for comparison. Its order flow was not walked, so "record the order" in section 4 assumes the flow completes as the site's own copy says.
- **Real phones and Safari.** The 390 captures are desktop Chrome at a phone size.
- **Load speed, file weights on the wire, and accessibility** beyond what is visible were not measured.
- **Not every screenshot was opened.** I opened every distinct view. I did not separately open the duplicates: `full-1440.png` and `full-390.png` (shrunk to unreadable by the tool's size cap), `hero-1440.png`, `hero-390.png`, `first-screen-390-t0.png`, `asset-brand-tab1`, `asset-store-tab1`, `asset-idea-step1`, `asset-business-tab2`, `asset-week`, `asset-products`, `day-area-built`, `day-sitefooter`, `sec-who-390`, `scrolled-down-*`, `helm-first-screen-*`, and `helm-scroll-07` and `-09`. `asset-week-foot-misfire-1440.png` is a wrong-selector capture, kept so the folder is honest.
- **The critic's `RUBRIC.md`** (the numbered tell catalog) was not read; tells are named in words from the skill file, not by number. The `site-slots.md` reference in the image skill was not read either, so the sizes above are estimates, not slot specs.
- **A cold read by a fresh critic was not run.** This audit is one reader. Before any rebuilt section ships, the critic skill's fresh-context pass still applies.
