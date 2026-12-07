/**
 * Origin allow-list for the POST routes under api/.
 *
 * Every route here is called by the site's own pages with fetch(), and a
 * browser always sends an Origin header on a POST. So a POST with no Origin,
 * or with one that is not exactly one of the site's own origins, did not come
 * from the site and is refused.
 *
 * Matching is exact, on the parsed origin (scheme + host + port), never a
 * substring or prefix test: "https://madronaproduct.com.evil.example" and
 * "https://evilmadronaproduct.com" both fail.
 *
 * Preview deployments: a preview page calls its own deployment's API, so the
 * only preview origins accepted are the deployment's own hosts, read from the
 * environment Vercel sets on that deployment (VERCEL_URL, VERCEL_BRANCH_URL).
 * That is stricter than a "*-<team>.vercel.app" pattern, which a project in
 * another account could be named to match.
 *
 * Localhost is accepted only off Vercel or under `vercel dev`
 * (VERCEL_ENV=development), never on a deployed preview or production.
 *
 * Pure and import-free so it can be tested with plain `node --test`.
 */

export const PRODUCTION_ORIGINS = ["https://madronaproduct.com", "https://www.madronaproduct.com"] as const;

export type OriginEnv = {
  VERCEL?: string;
  VERCEL_ENV?: string;
  VERCEL_URL?: string;
  VERCEL_BRANCH_URL?: string;
};

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

// Normalise to scheme://host[:port], or null when it is not an http(s) origin.
function normalise(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function hostOrigin(host: string | undefined): string | null {
  if (!host) return null;
  return normalise(`https://${host.replace(/^https?:\/\//, "")}`);
}

export function isAllowedOrigin(origin: string | null | undefined, env: OriginEnv): boolean {
  if (!origin) return false;
  // Origin must already be in its canonical form: no path, no trailing slash.
  const parsed = normalise(origin);
  if (!parsed || parsed !== origin) return false;

  if ((PRODUCTION_ORIGINS as readonly string[]).includes(parsed)) return true;

  if (env.VERCEL_ENV === "preview") {
    const own = [hostOrigin(env.VERCEL_URL), hostOrigin(env.VERCEL_BRANCH_URL)];
    if (own.includes(parsed)) return true;
  }

  const local = !env.VERCEL || env.VERCEL_ENV === "development";
  if (local) {
    const url = new URL(parsed);
    if (LOCAL_HOSTS.has(url.hostname)) return true;
  }

  return false;
}
