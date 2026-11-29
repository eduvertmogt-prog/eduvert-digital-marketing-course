/**
 * Browser only. Remembers how a visitor arrived (campaign parameters, click IDs, an outside referrer) so the enquiry
 * they send later carries it to the CRM, together with the page they sent it from.
 *
 * A visit with campaign parameters replaces what was stored (the latest campaign wins). Without them, the first visit's
 * outside referrer is kept for 30 days. Nothing here is sent anywhere until the visitor submits a form.
 */
const STORE = "eduvert-attribution";
const CAMPAIGN_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "gclid", "gbraid", "wbraid", "fbclid"] as const;
const KEEP_MS = 30 * 86400 * 1000;

type Stored = { params: Record<string, string>; referrer: string; at: number };

function read(): Stored | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORE) ?? "null") as Stored | null;
    return value && typeof value.at === "number" ? value : null;
  } catch {
    return null;
  }
}

export function rememberAttribution(): void {
  try {
    const url = new URL(window.location.href);
    const params: Record<string, string> = {};
    for (const key of CAMPAIGN_KEYS) {
      const value = url.searchParams.get(key);
      if (value) params[key] = value.slice(0, 500);
    }
    let referrer = "";
    try {
      if (document.referrer && new URL(document.referrer).host !== window.location.host) referrer = document.referrer.slice(0, 500);
    } catch {
      referrer = "";
    }
    const existing = read();
    if (Object.keys(params).length > 0 || !existing || Date.now() - existing.at > KEEP_MS) {
      localStorage.setItem(STORE, JSON.stringify({ params, referrer: referrer || existing?.referrer || "", at: Date.now() } satisfies Stored));
    }
  } catch {
    // Private browsing or storage turned off: the enquiry still carries the page it was sent from.
  }
}

function cookie(name: string): string {
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)).slice(0, 500) : "";
}

/** What the enquiry form sends as `attribution`. Keys match the CRM's. */
export function enquiryAttribution(cta?: string): Record<string, string> {
  const stored = read();
  const out: Record<string, string> = { ...(stored?.params ?? {}) };
  out.page_url = `${window.location.pathname}${window.location.search}`.slice(0, 500);
  if (stored?.referrer) out.referrer = stored.referrer;
  const fbp = cookie("_fbp");
  if (fbp) out.fbp = fbp;
  const fbc = cookie("_fbc") || (stored?.params.fbclid ? `fb.1.${stored.at}.${stored.params.fbclid}` : "");
  if (fbc) out.fbc = fbc;
  if (cta) out.cta = cta.slice(0, 120);
  return out;
}
