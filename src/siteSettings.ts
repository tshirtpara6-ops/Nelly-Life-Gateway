// Site Settings — live values from the Neyli Life admin (Render).
// The admin panel (/secure-admin > Settings > সাইট ডিজাইন) stores these in
// its database; the public site fetches them from /api/settings.
//
// FALLBACK FIRST: the page renders instantly from DEFAULT_SITE_SETTINGS.
// The fetch runs in the background with a short timeout (Render free sleeps)
// and one retry a few seconds later (see FETCH_RETRY_DELAY_MS below),
// and only replaces a value when the fetched value is real — placeholder
// values from the admin database (e.g. "01XXXXXXXXX", "support@example.com",
// "+880 1XXX-XXXXXX") are ignored so they can never leak onto the site.
// The last good fetch is cached in localStorage for the next visit.

import { useEffect, useState } from 'react';
import { STRINGS, type Lang } from './i18n';

/** One extra link on the QR links page, managed from admin Settings →
 * QR লিঙ্ক. Mirrors the admin's CustomLink (src/types/ecommerce.ts);
 * `enabled` false hides it; an empty `url` shows "শীঘ্রই আসছে". */
export interface CustomLink {
  id: string;
  name: string;
  url: string;
  description: string;
  enabled: boolean;
}

export interface SiteSettings {
  storeName: string;
  heroImageUrl: string; // '' = use the first product photo (built-in default)
  heroEyebrowBn: string;
  heroEyebrowEn: string;
  heroHeadlineBn: string;
  heroHeadlineEn: string;
  heroSubBn: string;
  heroSubEn: string;
  heroButtonBn: string;
  heroButtonEn: string;
  brandTagline: string;
  brandTaglineBn: string;
  announcementEnabled: boolean;
  announcementTextBn: string;
  announcementTextEn: string;
  whatsappNumber: string; // digits only, e.g. 8801840385567
  whatsappUrl: string; // '' = built from whatsappNumber (wa.me/<digits>)
  contactPhone: string; // display form, e.g. 01840-385567
  contactEmail: string;
  shopAddress: string;
  // Delivery — settings-driven; fallbacks are the verified 80/130
  // (live Render /api/settings, verified 2026-11-29). freeDeliveryMin
  // is the free-delivery threshold the gateway promises (trust strip +
  // footer); it comes from admin Settings too, with FREE_DELIVERY_MIN
  // in data/products.ts as the built-in default (1300).
  deliveryChargeInside: number;
  deliveryChargeOutside: number;
  freeDeliveryMin: number;
  // Social profile URLs, set in admin Settings (Settings > contact/social).
  // NO fallbacks — every icon shows only when a real URL is set there
  // (empty = icon hidden), same as TikTok/YouTube/X/Threads. Never link
  // a guessed handle: the old instagram.com/neyliilife fallback was
  // unverified.
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string; // '' = no TikTok icon in the footer
  youtubeUrl: string; // '' = no YouTube icon in the footer
  twitterUrl: string; // '' = no X icon in the footer
  threadsUrl: string; // '' = no Threads icon in the footer
  // Developer Mode (Jaber, 2026-11-30) — the single master switch.
  // MODE-EXCLUSIVE: ON = development: the gateway shows ONLY demo
  // content (the 5 built-in demo products + the demo catalogue); real
  // products are HIDDEN, not converted to demo. OFF = live: ONLY real
  // products show, demos hidden everywhere. There is NO per-item hide
  // anymore — hiddenDemoIds is gone.
  // BROWSER-LOCAL (Rule 10, 2026-11-30): the mode lives ONLY in
  // Jaber's admin-logged-in browser, via a server-issued preview
  // token (see PREVIEW_TOKEN_KEY below) — NEVER a global server
  // switch. The built-in default is OFF (fail closed): developerMode
  // turns true ONLY from a fresh token-validated fetch.
  // showDemo is the server's old name for the same value — kept as an
  // alias on the way OUT (always = developerMode). It is NEVER read
  // as an input that can turn the mode on: the live server still
  // returns showDemo:true globally, so only the token-gated
  // developerMode flag counts.
  developerMode: boolean;
  showDemo: boolean; // alias of developerMode — always the same value
  // QR links page (2026-12-01) — the public website URL the sticker QR
  // encodes (website URL + /links) and the extra links managed from
  // admin Settings → QR লিঙ্ক. '' websiteUrl = this gateway's own
  // address; when Jaber buys a domain and sets it in Settings, the QR
  // follows it with no code change. customLinks are never hardcoded.
  websiteUrl: string;
  customLinks: CustomLink[];
  /** Display order of the QR result-page links (core ids 'whatsapp' |
   * 'facebook' | 'instagram' | 'youtube' + custom link ids), as
   * arranged in admin Settings → QR লিঙ্ক. [] = default order. The
   * website link always stays first. */
  linksOrder: string[];
  // Default theme from admin Settings → সাইট ডিজাইন (P2-21): 'light'
  // unless Jaber picks 'dark'. Only decides the FIRST-visit look — a
  // visitor's stored 'neyli-theme' choice always overrides it, and an
  // absent value (old API) means light, exactly as today.
  defaultTheme: 'light' | 'dark';
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  storeName: 'Neyli Life',
  heroImageUrl: '',
  heroEyebrowBn: 'প্রিমিয়াম ওয়ারড্রোব — ঢাকা',
  heroEyebrowEn: 'PREMIUM WARDROBE — DHAKA',
  heroHeadlineBn: 'বিলাস,\nপ্রতিদিন',
  heroHeadlineEn: 'LUXURY,\nEVERY DAY',
  heroSubBn: 'নরম সুতি, যত্নে বানানো।',
  heroSubEn: 'Soft cotton, made with care.',
  heroButtonBn: 'এখনই কিনুন',
  heroButtonEn: 'SHOP NOW',
  brandTagline: 'Refined Everyday Wardrobe',
  brandTaglineBn: 'পরিমার্জিত প্রতিদিনের পোশাক',
  announcementEnabled: false,
  announcementTextBn: '',
  announcementTextEn: '',
  whatsappNumber: '8801840385567',
  whatsappUrl: '',
  contactPhone: '01840-385567',
  contactEmail: 'neylilife@gmail.com',
  shopAddress: 'Mohammadpur, Dhaka 1207',
  deliveryChargeInside: 80,
  deliveryChargeOutside: 130,
  freeDeliveryMin: 1300,
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  youtubeUrl: '',
  twitterUrl: '',
  threadsUrl: '',
  developerMode: false,
  showDemo: false,
  defaultTheme: 'light',
  websiteUrl: '',
  customLinks: [],
  linksOrder: [],
};

export const RENDER_ORIGIN = 'https://nelly-life.onrender.com';
export const SETTINGS_URL = `${RENDER_ORIGIN}/api/settings`;
const CACHE_KEY = 'neyli-site-settings';
const FETCH_TIMEOUT_MS = 2500;

// PREVIEW TOKEN — Developer Mode is BROWSER-LOCAL (Rule 10, Jaber
// 2026-11-30): the mode lives ONLY in Jaber's admin-logged-in browser.
// The server issues a 64-char hex token; this browser stores it in
// localStorage (separately on each origin) and sends it as ?preview=
// on the settings fetch. The server returns developerMode:true ONLY
// when the token is valid (exists, not revoked, not expired);
// otherwise it returns false. The public /api/settings NEVER returns
// true without a valid token — demos must NEVER leak to customers.
// The token itself is inert without server validation, so storing it
// is safe; it is what makes preview survive refresh / back-forward /
// deep links in her browser.
export const PREVIEW_TOKEN_KEY = 'neyli-preview-token';
const PREVIEW_TOKEN_RE = /^[0-9a-f]{64}$/i;

/** The stored preview token, or null when none is stored (or the
    stored value is malformed — a malformed value counts as absent). */
export function getPreviewToken(): string | null {
  try {
    const v = localStorage.getItem(PREVIEW_TOKEN_KEY);
    return v && PREVIEW_TOKEN_RE.test(v.trim()) ? v.trim() : null;
  } catch {
    return null;
  }
}

/** Store a preview token (64-char hex only). Returns false and stores
    nothing when the value is malformed. */
export function storePreviewToken(token: string): boolean {
  if (!PREVIEW_TOKEN_RE.test(token.trim())) return false;
  try {
    localStorage.setItem(PREVIEW_TOKEN_KEY, token.trim());
    return true;
  } catch {
    return false;
  }
}

/** Drop the stored preview token (self-healing: the server said the
    token is revoked/expired). */
export function clearPreviewToken(): void {
  try {
    localStorage.removeItem(PREVIEW_TOKEN_KEY);
  } catch {
    // storage unavailable — nothing to clear
  }
}

/** Prime the preview token from ?preview= in the URL (the admin shares
    a preview link with Jaber): store it, then IMMEDIATELY strip it
    from the address bar via history.replaceState, so it cannot be
    copied from the URL afterwards. Other query params and the hash
    are preserved. Returns the token when one was primed, else null.
    Safe to call with no window (no-op). */
export function primePreviewTokenFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const url = new URL(window.location.href);
    const param = url.searchParams.get('preview');
    if (!param) return null;
    const ok = storePreviewToken(param);
    url.searchParams.delete('preview');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    return ok ? param.trim() : null;
  } catch {
    return null;
  }
}

/** Append ?preview=<stored token> to a URL (inserted before any #
    fragment), for cross-origin links (shop ↔ gateway) so preview
    survives the hop. Returns the URL unchanged when no token is
    stored — customers' links never carry a token. */
export function withPreviewUrl(rawUrl: string): string {
  const token = getPreviewToken();
  if (!token) return rawUrl;
  const hashIdx = rawUrl.indexOf('#');
  const base = hashIdx === -1 ? rawUrl : rawUrl.slice(0, hashIdx);
  const hash = hashIdx === -1 ? '' : rawUrl.slice(hashIdx);
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}preview=${encodeURIComponent(token)}${hash}`;
}
// RETRY (G-P2-1): a cold Render start takes ~25s, so the first 2.5s
// attempt usually aborts while Render is still waking. The hook below
// tries once more ~6s in (2.5s attempt + 3.5s pause) with a longer
// 8s timeout, so admin changes (demo off, new hero, new phone) still
// land on this visit instead of waiting for a later warm visit. The
// page never waits: cached values stay on screen meanwhile.
const FETCH_RETRY_DELAY_MS = 3500;
const FETCH_RETRY_TIMEOUT_MS = 8000;
// Re-validation (P2-4): while a preview token is stored, re-check every
// few minutes — if Developer Mode was toggled OFF (token revoked), an
// open tab drops the demos promptly instead of only on reload.
const REVALIDATE_INTERVAL_MS = 180000;

// WAKE-UP — feather-light, nothing heavy added to the page: on every visit
// this quietly taps the backends awake in the background (fire-and-forget,
// never waited on, never shown). Two separate taps, because they do different
// jobs:
// - Vercel (static page, served from a CDN — it does not really sleep, but
//   the tap costs nothing and warms its edge cache).
// - Render admin (the one that REALLY sleeps on the free plan): the tap has
//   NO timeout on purpose — the first settings attempt gives up after 2.5s,
//   which can kill the wake request before Render finishes starting. This
//   tap stays alive in the background until Render answers, so Render is
//   genuinely awake by the time anyone needs it. Customer links never depend
//   on it: the page renders from built-in defaults even while Render sleeps.
export const VERCEL_URL = 'https://nelly-life-six.vercel.app/';
export const RENDER_HEALTH_URL = `${RENDER_ORIGIN}/api/health`;
function wakeBackends(): void {
  try {
    fetch(VERCEL_URL, { mode: 'no-cors', keepalive: true, cache: 'no-store' }).catch(() => {});
    fetch(RENDER_HEALTH_URL, { mode: 'no-cors', keepalive: true, cache: 'no-store' }).catch(() => {});
  } catch {
    // the wake-up must never touch the page
  }
}

function isRealText(v: unknown): v is string {
  if (typeof v !== 'string') return false;
  const s = v.trim();
  if (!s) return false;
  if (s.includes('XXX') || s.includes('xxx')) return false;
  if (s.includes('example.com')) return false;
  return true;
}

function isRealUrl(v: unknown): v is string {
  return isRealText(v) && /^https?:\/\//i.test(v.trim());
}

function isRealWhatsapp(v: unknown): v is string {
  if (typeof v !== 'string') return false;
  const digits = v.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15 && !/X/i.test(v);
}

function isRealMoney(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

/** Website URL for the QR code: trims, drops a trailing slash, and adds
 * https:// when Jaber types a bare domain (neylilife.com). Anything that
 * is not a URL or a domain falls back to '' — the gateway's own address
 * is used instead (see websiteHomeUrl). */
function normalizeWebsiteUrl(v: unknown): string {
  if (typeof v !== 'string') return '';
  const s = v.trim().replace(/\/+$/, '');
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(s)) return `https://${s}`;
  return '';
}

/** Extra QR links-page links (admin Settings → QR লিঙ্ক). Defensive:
 * only a JSON array of objects survives, each trimmed and capped, at
 * most 30 links; anything else falls back to []. Mirrors the admin's
 * parseCustomLinks (server/db.ts) — the two must stay in step. */
export function parseCustomLinks(raw: unknown): CustomLink[] {
  if (typeof raw !== 'string' || !raw.trim()) {
    // The admin API may already send a parsed array (older clients send
    // the raw value through); accept that too.
    if (!Array.isArray(raw)) return [];
    return sanitizeCustomLinkArray(raw);
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sanitizeCustomLinkArray(parsed);
  } catch {
    return [];
  }
}

function sanitizeCustomLinkArray(parsed: unknown[]): CustomLink[] {
  const links: CustomLink[] = [];
  for (const [i, item] of parsed.slice(0, 30).entries()) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const name = typeof r.name === 'string' ? r.name.trim().slice(0, 60) : '';
    const url = typeof r.url === 'string' ? r.url.trim().slice(0, 500) : '';
    const description = typeof r.description === 'string' ? r.description.trim().slice(0, 160) : '';
    const id = typeof r.id === 'string' && r.id.trim() ? r.id.trim().slice(0, 80) : `link-${i + 1}`;
    links.push({ id, name, url, description, enabled: r.enabled !== false });
  }
  return links;
}

/** Display order of the QR result-page links, as arranged in admin
 * Settings → QR লিঙ্ক. Defensive: only a JSON array (or a real array)
 * of non-empty strings survives, trimmed, deduped, at most 40 ids;
 * anything else falls back to [] (default order). Mirrors the admin's
 * parseLinksOrder (server/db.ts). */
export function parseLinksOrder(raw: unknown): string[] {
  const arr: unknown[] = Array.isArray(raw)
    ? raw
    : typeof raw === 'string' && raw.trim()
      ? (() => {
          try {
            const parsed: unknown = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        })()
      : [];
  const seen = new Set<string>();
  const order: string[] = [];
  for (const v of arr.slice(0, 40)) {
    if (typeof v !== 'string') continue;
    const id = v.trim().slice(0, 80);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    order.push(id);
  }
  return order;
}

/** The website's home address: the Settings website URL, or this
 * gateway's own address when none is set. Never ends with a slash. */
export function websiteHomeUrl(site: SiteSettings): string {
  const fromSettings = normalizeWebsiteUrl(site.websiteUrl);
  if (fromSettings) return fromSettings;
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return '';
}

/** The QR target — the links page's OWN URL (website URL + /links),
 * never the homepage. Follows the Settings website URL automatically:
 * when Jaber sets her bought domain in Settings, the QR points there
 * with no code change. */
export function linksPageUrl(site: SiteSettings): string {
  return `${websiteHomeUrl(site)}/links`;
}

/** WhatsApp contact link: the Settings WhatsApp URL when set, else
 * wa.me/<digits> from the WhatsApp number, else '' (shows
 * "শীঘ্রই আসছে"). */
export function whatsappLinkUrl(site: SiteSettings): string {
  if (site.whatsappUrl) return site.whatsappUrl;
  const digits = site.whatsappNumber.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15 ? `https://wa.me/${digits}` : '';
}

export type LinksPageLinkKind = 'website' | 'whatsapp' | 'facebook' | 'instagram' | 'youtube' | 'custom';

export interface LinksPageLink {
  id: string;
  kind: LinksPageLinkKind;
  name: string;
  description: string;
  /** '' = the link is not set yet — the page shows "শীঘ্রই আসছে". */
  url: string;
}

/** The links page's rows, in display order. The website link always
 * stays first; the rest follow `linksOrder` from admin Settings → QR
 * লিঙ্ক (WhatsApp / Facebook / Instagram / YouTube + the extra links,
 * in the order Jaber arranged them there). Any link missing from the
 * order falls back to its default place after the ordered ones, and
 * unknown ids in the order are ignored. A link with an empty URL stays
 * in the list and shows "শীঘ্রই আসছে"; a custom link switched OFF in
 * Settings is hidden entirely. Nothing here is hardcoded — every URL
 * comes from Settings. */
export function buildLinksList(site: SiteSettings, lang: Lang): LinksPageLink[] {
  const t = STRINGS[lang];
  const website: LinksPageLink = { id: 'website', kind: 'website', name: t.linksWebsite, description: t.linksWebsiteDesc, url: websiteHomeUrl(site) };
  const rest: LinksPageLink[] = [
    { id: 'whatsapp', kind: 'whatsapp', name: t.linksWhatsapp, description: t.linksWhatsappDesc, url: whatsappLinkUrl(site) },
    { id: 'facebook', kind: 'facebook', name: t.linksFacebook, description: '', url: site.facebookUrl },
    { id: 'instagram', kind: 'instagram', name: t.linksInstagram, description: '', url: site.instagramUrl },
    { id: 'youtube', kind: 'youtube', name: t.linksYoutube, description: '', url: site.youtubeUrl },
  ];
  for (const c of site.customLinks) {
    if (!c.enabled) continue;
    rest.push({
      id: c.id,
      kind: 'custom',
      name: c.name || c.url,
      description: c.description,
      url: c.url,
    });
  }
  const byId = new Map(rest.map((l) => [l.id, l]));
  const ordered: LinksPageLink[] = [];
  for (const id of site.linksOrder) {
    const link = byId.get(id);
    if (link) {
      ordered.push(link);
      byId.delete(id);
    }
  }
  // Anything not in the stored order keeps its default place, after.
  for (const link of rest) {
    if (byId.has(link.id)) ordered.push(link);
  }
  return [website, ...ordered];
}

/** Merge a fetched settings object over the defaults, keeping only real values.
    `opts.fromCache` marks a value read from the localStorage cache: the
    CACHE RULE (Rule 10) forces developerMode:false for any cached value
    — the cache holds the real-mode baseline only, and only a FRESH
    token-validated fetch may yield true. Developer Mode is true ONLY
    when the payload explicitly carries developerMode true/1; a missing
    flag, or the old showDemo:true on its own, never turns it on (fail
    closed — the live server still returns showDemo:true globally). */
export function sanitizeSettings(raw: unknown, opts?: { fromCache?: boolean }): SiteSettings {
  const d = DEFAULT_SITE_SETTINGS;
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  const text = (key: keyof SiteSettings, fallback: string) =>
    isRealText(r[key]) ? (r[key] as string).trim() : fallback;
  const money = (key: 'deliveryChargeInside' | 'deliveryChargeOutside' | 'freeDeliveryMin') =>
    isRealMoney(r[key]) ? (r[key] as number) : d[key];
  return {
    storeName: text('storeName', d.storeName),
    heroImageUrl: isRealUrl(r.heroImageUrl) ? (r.heroImageUrl as string).trim() : '',
    heroEyebrowBn: text('heroEyebrowBn', d.heroEyebrowBn),
    heroEyebrowEn: text('heroEyebrowEn', d.heroEyebrowEn),
    heroHeadlineBn: text('heroHeadlineBn', d.heroHeadlineBn),
    heroHeadlineEn: text('heroHeadlineEn', d.heroHeadlineEn),
    heroSubBn: text('heroSubBn', d.heroSubBn),
    heroSubEn: text('heroSubEn', d.heroSubEn),
    heroButtonBn: text('heroButtonBn', d.heroButtonBn),
    heroButtonEn: text('heroButtonEn', d.heroButtonEn),
    brandTagline: text('brandTagline', d.brandTagline),
    brandTaglineBn: text('brandTaglineBn', d.brandTaglineBn),
    announcementEnabled: r.announcementEnabled === true || r.announcementEnabled === 1,
    announcementTextBn: text('announcementTextBn', ''),
    announcementTextEn: text('announcementTextEn', ''),
    whatsappNumber: isRealWhatsapp(r.whatsappNumber)
      ? (r.whatsappNumber as string).replace(/\D/g, '')
      : d.whatsappNumber,
    whatsappUrl: isRealUrl(r.whatsappUrl) ? (r.whatsappUrl as string).trim() : '',
    contactPhone: text('contactPhone', d.contactPhone),
    contactEmail: text('contactEmail', d.contactEmail),
    shopAddress: text('shopAddress', d.shopAddress),
    deliveryChargeInside: money('deliveryChargeInside'),
    deliveryChargeOutside: money('deliveryChargeOutside'),
    freeDeliveryMin: money('freeDeliveryMin'),
    // Social links come from the admin Settings; a bad/placeholder value
    // leaves the URL empty, so the icon stays hidden — there is no
    // hardcoded fallback profile for any network.
    facebookUrl: isRealUrl(r.facebookUrl) ? (r.facebookUrl as string).trim() : '',
    instagramUrl: isRealUrl(r.instagramUrl) ? (r.instagramUrl as string).trim() : '',
    tiktokUrl: isRealUrl(r.tiktokUrl) ? (r.tiktokUrl as string).trim() : '',
    youtubeUrl: isRealUrl(r.youtubeUrl) ? (r.youtubeUrl as string).trim() : '',
    twitterUrl: isRealUrl(r.twitterUrl) ? (r.twitterUrl as string).trim() : '',
    threadsUrl: isRealUrl(r.threadsUrl) ? (r.threadsUrl as string).trim() : '',
    // Default theme: only an explicit 'dark' from the server turns it
    // dark — anything else (missing, old API, bad value) stays light.
    defaultTheme: r.defaultTheme === 'dark' ? 'dark' : 'light',
    // QR links page: the website URL drives the QR target (website URL
    // + /links); the extra links come from admin Settings, never
    // hardcoded. A bare domain gets https:// (see normalizeWebsiteUrl).
    websiteUrl: normalizeWebsiteUrl(r.websiteUrl),
    customLinks: parseCustomLinks(r.customLinks),
    linksOrder: parseLinksOrder(r.linksOrder),
    // Developer Mode: true ONLY from an explicit developerMode true/1
    // in a FRESH fetch — never from the cache, never from a missing
    // flag, never from the old showDemo value. showDemo is the alias
    // out — always the same value as developerMode.
    ...(() => {
      if (opts?.fromCache) return { developerMode: false, showDemo: false };
      const developerMode = r.developerMode === true || r.developerMode === 1;
      return { developerMode, showDemo: developerMode };
    })(),
  };
}

export function readCache(): SiteSettings {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    // A cached value can NEVER turn Developer Mode on (Rule 10) —
    // even a stale cache written before this rule, or hand-edited to
    // developerMode:true, resolves to the real-mode baseline here.
    return sanitizeSettings(JSON.parse(raw), { fromCache: true });
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function fetchSettings(timeoutMs: number = FETCH_TIMEOUT_MS): Promise<SiteSettings | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    // The stored preview token rides on the settings fetch; without
    // it the server always answers developerMode:false.
    const token = getPreviewToken();
    const url = token ? `${SETTINGS_URL}?preview=${encodeURIComponent(token)}` : SETTINGS_URL;
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const clean = sanitizeSettings(data);
    // Self-healing: a token was sent but the server says live mode —
    // the token is revoked/expired: drop it so later fetches stop
    // sending a dead token and the demos vanish.
    if (token && !clean.developerMode) clearPreviewToken();
    try {
      // CACHE RULE: the cache NEVER holds developerMode:true — store
      // the real-mode baseline only.
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ ...clean, developerMode: false, showDemo: false }),
      );
    } catch {
      // cache is best-effort only
    }
    return clean;
  } catch {
    return null; // sleeping server / offline — keep the real-mode baseline; never show demos from a failed fetch
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Returns the site settings: cached values (or built-in defaults) instantly,
 * then the live admin values once the background fetch finishes.
 * The page never waits on the network and never shows a broken layout.
 * Developer Mode starts OFF (fail closed) and turns on ONLY when a fresh
 * token-validated fetch says so — see fetchSettings / Rule 10.
 */
export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(() => readCache());
  useEffect(() => {
    let live = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    // Prime the preview token from the URL BEFORE the settings fetch,
    // so the token rides on the very first fetch of this visit.
    primePreviewTokenFromUrl();
    wakeBackends();
    const runWithRetry = () => {
      fetchSettings().then((fresh) => {
        if (fresh) {
          if (live) setSettings(fresh);
          return;
        }
        // First attempt hit the cold-start wall — try once more a few
        // seconds later, with a longer timeout (G-P2-1). Still
        // fire-and-forget: the page keeps showing cached values meanwhile.
        retryTimer = setTimeout(() => {
          fetchSettings(FETCH_RETRY_TIMEOUT_MS).then((retryFresh) => {
            if (live && retryFresh) setSettings(retryFresh);
          });
        }, FETCH_RETRY_DELAY_MS);
      });
    };
    runWithRetry();
    // Re-validate when the tab becomes visible / focused, and every few
    // minutes while a preview token is stored (P2-4): toggling Developer
    // Mode OFF drops the demos in an already-open tab. A failed
    // re-validation keeps the last good values and never turns the mode
    // on (fail closed — fetchSettings only returns a fresh value).
    const revalidate = () => {
      if (!live) return;
      fetchSettings().then((fresh) => {
        if (live && fresh) setSettings(fresh);
      });
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') revalidate();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', revalidate);
    pollTimer = setInterval(() => {
      if (getPreviewToken()) revalidate();
    }, REVALIDATE_INTERVAL_MS);
    return () => {
      live = false;
      if (retryTimer !== undefined) clearTimeout(retryTimer);
      if (pollTimer !== undefined) clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', revalidate);
    };
  }, []);
  return settings;
}
