/**
 * The confirmation a visitor gets after sending the contact form.
 *
 * It goes to whatever address was typed into the form, so it must carry NO
 * visitor-supplied text: no name, no message, no organization. Otherwise
 * anyone could use the form to send their own words to any inbox from the
 * studio's domain. Fixed wording only; it takes no arguments on purpose.
 *
 * Pure and import-free so it can be tested with plain `node --test`.
 */

export const CONFIRMATION_SUBJECT = "We got your note";

export function buildConfirmationText(): string {
  return [
    "Hi,",
    "",
    "Thanks for your note. It reached us, and a person will reply within two business days.",
    "",
    "If you did not send a note on madronaproduct.com, you can ignore this email.",
    "",
    "Madrona Product Studio",
    "hello@madronaproduct.com",
  ].join("\n");
}
