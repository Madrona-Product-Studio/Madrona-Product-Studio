import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import LabMeta from "./LabMeta";
import M2Nav from "./M2Nav";
import SiteFooter from "./SiteFooter";
import { useReveal } from "./useReveal";
import { askedThisVisit } from "../../lib/askSignals";
import { track } from "../../lib/analytics";
import "./madrona-v2.css";
import "./connect.css";

const CX_ICONS: Record<string, ReactNode> = {
  leaf: <path d="M5 19c0-8 6-13 14-13 0 8-6 13-14 13Zm0 0c2-5 5-8 9-10" />,
  tree: <path d="M12 3 6 12h4l-3 5h10l-3-5h4L12 3ZM12 17v4" />,
  waves: <path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9.5h18M8 3v4M16 3v4" /></>,
  plane: <><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z" /><path d="m10 13 11-10" /></>,
  chat: <path d="M5 4h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 3.5V5a1 1 0 0 1 1-1z" />,
  agenda: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 9h6M9 13h6M9 17h4" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m9 15 2-6 4-2-2 6-4 2Z" /></>,
  mail: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="m4 8 8 5 8-5" /></>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7 10.5V16M7 7.2v.01M11 16v-3.4a1.6 1.6 0 0 1 3.2 0V16M11 16v-5.5" /></>,
  pin: <><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  people: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><circle cx="16.6" cy="9.6" r="2.2" /><path d="M15.2 19a5 5 0 0 1 5.3-4.6" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
};

function CxIcon({ name }: { name: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{CX_ICONS[name]}</svg>;
}

const EMAIL = "hello@madronaproduct.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOPICS = ["AI for the routine work", "A brand and website", "An online store", "A new app or product", "Nonprofit", "Not sure yet"];

// What happens next, the same three steps as the site's contact section.
const NEXT = [
  { title: "A real reply", body: "Within two business days, in writing, from the person who would do the work." },
  { title: "A first look", body: "About two hours looking at your situation or idea together, ending in a written proposal with a fixed scope and price. Free, and yours to keep." },
  { title: "Start small, if it fits", body: "One scoped first project with its win named up front. If we're not the right fit, we'll say so and point you somewhere better." },
];

type Status = "idle" | "submitting" | "success" | "error";
type FieldErrors = { name?: string; email?: string };

// Where the visitor came from, remembered for the session so it survives the
// hop from a landing page to /connect. First touch wins.
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;
type Attribution = Record<(typeof UTM_KEYS)[number] | "referrer", string>;

function rememberAttribution(search: string): Attribution {
  const params = new URLSearchParams(search);
  const out = {} as Attribution;
  for (const key of [...UTM_KEYS, "referrer"] as const) {
    const storageKey = `madrona_${key}`;
    let value = "";
    try { value = sessionStorage.getItem(storageKey) ?? ""; } catch { /* storage may be blocked */ }
    if (!value) {
      value = key === "referrer" ? document.referrer : (params.get(key) ?? "");
      if (value) { try { sessionStorage.setItem(storageKey, value); } catch { /* ignore */ } }
    }
    out[key] = value;
  }
  return out;
}

// The assessment hands off with ?from=ai-opportunities&read=…&chips=…&now=…&notes=…
type Handoff = { from: string; read: string; chips: string; now: string; notes: string };
function readHandoff(search: string): Handoff {
  const params = new URLSearchParams(search);
  const get = (key: string) => (params.get(key) ?? "").trim().slice(0, 500);
  return { from: get("from"), read: get("read"), chips: get("chips"), now: get("now"), notes: get("notes") };
}

// Ask Madrona hands off with ?from=ask and leaves its short brief in this tab
// (lib/askChat.ts handOff); it is never in the URL. The visitor reads and can
// edit it here; nothing is sent until they press send.
function askBrief(handoff: Handoff): string {
  if (handoff.from !== "ask") return "";
  try { return (sessionStorage.getItem("ask-brief") ?? "").slice(0, 1500); } catch { return ""; }
}

function seedNotes(handoff: Handoff): string {
  const brief = askBrief(handoff);
  if (brief) return brief;
  if (!handoff.read && !handoff.now && !handoff.notes) return "";
  return [
    handoff.read && `My read from the AI assessment: ${handoff.read}.`,
    handoff.now && `The first move it suggested: ${handoff.now}.`,
    handoff.notes,
  ].filter(Boolean).join("\n\n");
}

export default function MadronaV2Connect() {
  useReveal();
  const { pathname, search } = useLocation();
  const handoff = useMemo(() => readHandoff(search), [search]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  // A home page door opens the form with its topic chosen (?topic=, 2026-11-28).
  const [topics, setTopics] = useState<string[]>(() => {
    const preset = new URLSearchParams(search).get("topic") ?? "";
    if (TOPICS.includes(preset)) return [preset];
    return (handoff.from && handoff.from !== "ask") || handoff.read ? ["AI for the routine work"] : [];
  });
  const [notes, setNotes] = useState(() => seedNotes(handoff));
  const [fromAsk] = useState(() => Boolean(askBrief(handoff)));
  // Set in the effect below (a render must stay pure); 0 until then.
  const startedAt = useRef(0);
  const began = useRef(false);
  const onBegin = () => { if (!began.current) { began.current = true; track("contact_start", { topic: topics[0] ?? "none" }); } };
  const attribution = useRef<Attribution | null>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    attribution.current = rememberAttribution(search);
  }, [search]);

  const toggleTopic = (topic: string) =>
    setTopics(current => current.includes(topic) ? current.filter(item => item !== topic) : [...current, topic]);

  function validate(name: string, email: string): FieldErrors {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) errors.name = "Please add your name so we know who to reply to.";
    if (!email.trim()) errors.email = "Please add an email address so we can reply.";
    else if (!EMAIL_RE.test(email.trim())) errors.email = "That email doesn’t look right. Check for a typo?";
    return errors;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const val = (n: string) => (form.elements.namedItem(n) as HTMLInputElement | HTMLTextAreaElement)?.value ?? "";
    const errors = validate(val("name"), val("email"));
    setFieldErrors(errors);
    if (errors.name || errors.email) {
      track("contact_error", { reason: "validation" });
      (form.elements.namedItem(errors.name ? "name" : "email") as HTMLInputElement | null)?.focus();
      return;
    }

    setStatus("submitting");
    setError("");
    const attr = attribution.current ?? rememberAttribution(search);
    const payload = {
      name: val("name").trim(),
      email: val("email").trim(),
      organization: val("organization").trim(),
      topics,
      message: notes.trim(),
      company: val("company"),
      startedAt: startedAt.current,
      page: pathname + search,
      referrer: attr.referrer,
      utm_source: attr.utm_source,
      utm_medium: attr.utm_medium,
      utm_campaign: attr.utm_campaign,
      from: handoff.from,
      read: handoff.read,
      chips: handoff.chips,
      now: handoff.now,
    };

    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        track("contact_error", { reason: `api_${res.status}` });
        setError(data.error || "Something went wrong."); setStatus("error"); return;
      }
      track("contact_submit", { topics: topics.join(",") || "none", from: handoff.from || "direct", after_ask: askedThisVisit() ? "yes" : "no" });
      setStatus("success");
    } catch {
      track("contact_error", { reason: "network" });
      setError("Couldn’t reach the server."); setStatus("error");
    }
  }

  const mailto = <a href={`mailto:${EMAIL}`} onClick={() => track("email_click", { source: "connect" })}>{EMAIL}</a>;

  return (
    <div className="m2 m2-cx-page">
      <LabMeta title="Tell us about your project · Madrona Product Studio" />
      <M2Nav />
      <main id="main">

      {/* 2026-11-28 (Charlie: "easier to view and fill out"): one heading that
          matches the button that brings people here, the form as the one card,
          the easy question first, and what happens next as a quiet rail. */}
      <section className="cx2" id="send">
        <div className="cx2-rail">
          <p className="cx2-kicker">Contact</p>
          <h1>Tell us about your project.</h1>
          <p className="cx2-lede">An important problem, an early idea, or something already in motion. A sentence or two is plenty.</p>
          <ol className="cx2-steps" aria-label="What happens next">
            {NEXT.map((n, i) => <li key={n.title}><span>{String(i + 1).padStart(2, "0")}</span><div><strong>{n.title}</strong><p>{n.body}</p></div></li>)}
          </ol>
          <p className="cx2-email">Rather email? {mailto}</p>
        </div>

        <div className="cx2-card">
          {status === "success" ? (
            <div className="cx2-success" role="status">
              <span className="cx2-success-ic"><CxIcon name="check" /></span>
              <h2>Thanks. Your note is on its way.</h2>
              <p>A person reads every note and replies within two business days. A copy is on its way to your inbox.</p>
            </div>
          ) : (
            <form className="cx2-form" onSubmit={handleSubmit} onFocus={onBegin} noValidate>
              {handoff.read && <p className="cx2-carried">We carried over your read from the AI assessment. Add anything you like, then send.</p>}
              {fromAsk && <p className="cx2-carried">We carried over your Ask conversation as a short note below. Edit anything you like; nothing is sent until you press send.</p>}
              <fieldset className="cx2-topics">
                <legend>What can we help with?</legend>
                <div className="cx2-chips">
                  {TOPICS.map(topic => (
                    <button type="button" key={topic} className={`cx2-chip${topics.includes(topic) ? " is-on" : ""}`} aria-pressed={topics.includes(topic)} onClick={() => toggleTopic(topic)}>
                      <i aria-hidden="true">{topics.includes(topic) ? "✓" : "+"}</i>{topic}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="cx2-field"><span>What’s going on?</span><textarea name="notes" rows={handoff.read || fromAsk ? 6 : 4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Where the friction is, or what you’d like to exist next." /></label>
              <div className="cx2-row">
                <label className={`cx2-field${fieldErrors.name ? " is-invalid" : ""}`}>
                  <span>Your name</span>
                  <input name="name" type="text" required autoComplete="name" aria-invalid={fieldErrors.name ? true : undefined} aria-describedby={fieldErrors.name ? "cx-err-name" : undefined} onChange={() => fieldErrors.name && setFieldErrors(f => ({ ...f, name: undefined }))} />
                  {fieldErrors.name && <em className="cx2-msg" id="cx-err-name" role="alert">{fieldErrors.name}</em>}
                </label>
                <label className={`cx2-field${fieldErrors.email ? " is-invalid" : ""}`}>
                  <span>Email</span>
                  <input name="email" type="email" required autoComplete="email" aria-invalid={fieldErrors.email ? true : undefined} aria-describedby={fieldErrors.email ? "cx-err-email" : undefined} onChange={() => fieldErrors.email && setFieldErrors(f => ({ ...f, email: undefined }))} />
                  {fieldErrors.email && <em className="cx2-msg" id="cx-err-email" role="alert">{fieldErrors.email}</em>}
                </label>
              </div>
              <label className="cx2-field"><span>Business or organization <small>optional</small></span><input name="organization" type="text" autoComplete="organization" /></label>
              <input name="company" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="m2-cx-hp" />
              <div className="cx2-submit">
                <button className="cx2-send" type="submit" disabled={status === "submitting"}>{status === "submitting" ? "Sending…" : "Send"}</button>
                <p>No cost to talk. We only use this to reply.</p>
              </div>
              {status === "error" && <p className="cx2-error" role="alert">{error} Or email us directly at {mailto}.</p>}
            </form>
          )}
        </div>
      </section>

      </main>

      <SiteFooter cta={false} />
    </div>
  );
}
