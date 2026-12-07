// Tests for the pure guards under api/_lib. Run: npm run test:api
// (node --test; Node 22.18+ runs the .ts imports directly).
import { test } from "node:test";
import assert from "node:assert/strict";
import { isAllowedOrigin } from "../api/_lib/origin.ts";
import { buildConfirmationText, CONFIRMATION_SUBJECT } from "../api/_lib/confirmation.ts";

const PROD = { VERCEL: "1", VERCEL_ENV: "production", VERCEL_URL: "madrona-product-studio-abc123def-charliekoch-gmailcoms-projects.vercel.app" };
const PREVIEW = {
  VERCEL: "1",
  VERCEL_ENV: "preview",
  VERCEL_URL: "madrona-product-studio-mf4m851ho-charliekoch-gmailcoms-projects.vercel.app",
  VERCEL_BRANCH_URL: "madrona-product-studi-git-3b6511-charliekoch-gmailcoms-projects.vercel.app",
};
const LOCAL = {};

test("production accepts exactly the two site origins", () => {
  assert.equal(isAllowedOrigin("https://madronaproduct.com", PROD), true);
  assert.equal(isAllowedOrigin("https://www.madronaproduct.com", PROD), true);
});

test("missing or empty Origin is refused", () => {
  for (const env of [PROD, PREVIEW, LOCAL]) {
    assert.equal(isAllowedOrigin(null, env), false);
    assert.equal(isAllowedOrigin(undefined, env), false);
    assert.equal(isAllowedOrigin("", env), false);
    assert.equal(isAllowedOrigin("null", env), false);
  }
});

test("lookalike, prefix and suffix origins are refused", () => {
  const bad = [
    "https://madronaproduct.com.evil.example",
    "https://evilmadronaproduct.com",
    "https://madronaproduct.co",
    "https://www.madronaproduct.com.attacker.io",
    "https://sub.madronaproduct.com",
    "http://madronaproduct.com",
    "https://madronaproduct.com:8443",
    "https://madronaproduct.com/",
    "https://madronaproduct.com/connect",
    "https://MADRONAPRODUCT.COM",
    "https://madronaproduct.com@evil.example",
    "javascript:alert(1)",
  ];
  for (const origin of bad) assert.equal(isAllowedOrigin(origin, PROD), false, origin);
});

test("production refuses vercel.app and localhost", () => {
  assert.equal(isAllowedOrigin(`https://${PROD.VERCEL_URL}`, PROD), false);
  assert.equal(isAllowedOrigin("http://localhost:5173", PROD), false);
});

test("a preview accepts only its own deployment hosts", () => {
  assert.equal(isAllowedOrigin(`https://${PREVIEW.VERCEL_URL}`, PREVIEW), true);
  assert.equal(isAllowedOrigin(`https://${PREVIEW.VERCEL_BRANCH_URL}`, PREVIEW), true);
  assert.equal(isAllowedOrigin("https://madronaproduct.com", PREVIEW), true);
  // Another deployment of the same project, or a project named to look like it.
  assert.equal(isAllowedOrigin("https://madrona-product-studio-zzzzzzzzz-charliekoch-gmailcoms-projects.vercel.app", PREVIEW), false);
  assert.equal(isAllowedOrigin("https://madrona-product-studio-evil-charliekoch-gmailcoms-projects.vercel.app", PREVIEW), false);
  assert.equal(isAllowedOrigin(`https://${PREVIEW.VERCEL_URL}.evil.example`, PREVIEW), false);
  assert.equal(isAllowedOrigin("http://localhost:4173", PREVIEW), false);
});

test("localhost is accepted only off Vercel or under vercel dev", () => {
  assert.equal(isAllowedOrigin("http://localhost:5173", LOCAL), true);
  assert.equal(isAllowedOrigin("http://127.0.0.1:3000", LOCAL), true);
  assert.equal(isAllowedOrigin("http://localhost:3000", { VERCEL: "1", VERCEL_ENV: "development" }), true);
  assert.equal(isAllowedOrigin("http://localhost.evil.example", LOCAL), false);
  assert.equal(isAllowedOrigin("http://evil-localhost:5173", LOCAL), false);
});

test("the confirmation carries no visitor text and reads plainly", () => {
  const text = buildConfirmationText();
  assert.equal(buildConfirmationText.length, 0, "the builder takes no input");
  assert.equal(text, buildConfirmationText(), "fixed wording");
  assert.ok(text.length < 400, "short");
  assert.doesNotMatch(text + CONFIRMATION_SUBJECT, /[–—]/, "no en or em dashes");
  assert.match(text, /two business days/);
});
