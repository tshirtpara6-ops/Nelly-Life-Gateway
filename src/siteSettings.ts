// Site Settings — live values from the Nelly Life admin (Render).
// The admin panel (/secure-admin > Settings > সাইট ডিজাইন) stores these in
// its database; the public site fetches them from /api/settings.
//
// FALLBACK FIRST: the page renders instantly from DEFAULT_SITE_SETTINGS.
// The fetch runs in the background with a short timeout (Render free sleeps),
// and only replaces a value when the fetched value is real — placeholder
// values from the admin database (e.g. "01XXXXXXXXX", "support@example.com",
// "+880 1XXX-XXXXXX") are ignored so they can never leak onto the site.
// The last good fetch is cached in localStorage for the next visit.

import { useEffect, useState } from 'react';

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
  contactPhone: string; // display form, e.g. 01840-385567
  contactEmail: string;
  shopAddress: string;
  // Delivery — settings-driven; fallbacks are the verified 80/130
  // (live Render /api/settings, verified 2026-11-29). The gateway shows
  // the free-delivery threshold from FREE_DELIVERY_MIN in data/products.ts;
  // these fees are the inside/outside Dhaka charges the shop displays.
  deliveryChargeInside: number;
  deliveryChargeOutside: number;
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
  // Demo display products (see data/demoProducts.ts): showDemo is the
  // master switch (default true — the home page is filled out with the
  // demo catalogue until Jaber turns it off in admin Settings), and
  // hiddenDemoIds hides individual demos by demoId (e.g. when a real
  // product replaces one). Both are admin-set; until the admin sends
  // them, the defaults below apply.
  showDemo: boolean;
  hiddenDemoIds: string[];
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
  contactPhone: '01840-385567',
  contactEmail: 'neylilife@gmail.com',
  shopAddress: 'Mohammadpur, Dhaka 1207',
  deliveryChargeInside: 80,
  deliveryChargeOutside: 130,
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  youtubeUrl: '',
  twitterUrl: '',
  threadsUrl: '',
  showDemo: true,
  hiddenDemoIds: [],
};

export const RENDER_ORIGIN = 'https://nelly-life.onrender.com';
export const SETTINGS_URL = `${RENDER_ORIGIN}/api/settings`;
const CACHE_KEY = 'neyli-site-settings';
const FETCH_TIMEOUT_MS = 2500;

// WAKE-UP — feather-light, nothing heavy added to the page: on every visit
// this quietly taps the backends awake in the background (fire-and-forget,
// never waited on, never shown). Two separate taps, because they do different
// jobs:
// - Vercel (static page, served from a CDN — it does not really sleep, but
//   the tap costs nothing and warms its edge cache).
// - Render admin (the one that REALLY sleeps on the free plan): the tap has
//   NO timeout on purpose — the settings fetch above gives up after 2.5s,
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

/** Merge a fetched settings object over the defaults, keeping only real values. */
export function sanitizeSettings(raw: unknown): SiteSettings {
  const d = DEFAULT_SITE_SETTINGS;
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  const text = (key: keyof SiteSettings, fallback: string) =>
    isRealText(r[key]) ? (r[key] as string).trim() : fallback;
  const money = (key: 'deliveryChargeInside' | 'deliveryChargeOutside') =>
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
    contactPhone: text('contactPhone', d.contactPhone),
    contactEmail: text('contactEmail', d.contactEmail),
    shopAddress: text('shopAddress', d.shopAddress),
    deliveryChargeInside: money('deliveryChargeInside'),
    deliveryChargeOutside: money('deliveryChargeOutside'),
    // Social links come from the admin Settings; a bad/placeholder value
    // leaves the URL empty, so the icon stays hidden — there is no
    // hardcoded fallback profile for any network.
    facebookUrl: isRealUrl(r.facebookUrl) ? (r.facebookUrl as string).trim() : '',
    instagramUrl: isRealUrl(r.instagramUrl) ? (r.instagramUrl as string).trim() : '',
    tiktokUrl: isRealUrl(r.tiktokUrl) ? (r.tiktokUrl as string).trim() : '',
    youtubeUrl: isRealUrl(r.youtubeUrl) ? (r.youtubeUrl as string).trim() : '',
    twitterUrl: isRealUrl(r.twitterUrl) ? (r.twitterUrl as string).trim() : '',
    threadsUrl: isRealUrl(r.threadsUrl) ? (r.threadsUrl as string).trim() : '',
    // showDemo defaults to true: it is false ONLY when the fetched value
    // is explicitly false or 0 — a missing value, null, or anything else
    // keeps the demo catalogue visible.
    showDemo: r.showDemo === false || r.showDemo === 0 ? false : true,
    // hiddenDemoIds accepts only a real array of strings; anything else
    // (missing, a single string, an object, mixed types) becomes [].
    // Non-string entries inside an array are dropped, not kept.
    hiddenDemoIds: Array.isArray(r.hiddenDemoIds)
      ? (r.hiddenDemoIds as unknown[]).filter((x): x is string => typeof x === 'string')
      : [],
  };
}

function readCache(): SiteSettings {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

async function fetchSettings(): Promise<SiteSettings | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(SETTINGS_URL, { signal: ctrl.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const clean = sanitizeSettings(data);
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(clean));
    } catch {
      // cache is best-effort only
    }
    return clean;
  } catch {
    return null; // sleeping server / offline — keep the built-in defaults
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Returns the site settings: cached values (or built-in defaults) instantly,
 * then the live admin values once the background fetch finishes.
 * The page never waits on the network and never shows a broken layout.
 */
export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(() => readCache());
  useEffect(() => {
    let live = true;
    wakeBackends();
    fetchSettings().then((fresh) => {
      if (live && fresh) setSettings(fresh);
    });
    return () => {
      live = false;
    };
  }, []);
  return settings;
}
