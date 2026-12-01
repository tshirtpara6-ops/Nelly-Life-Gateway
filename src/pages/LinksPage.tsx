import { useEffect, useState } from 'react';
import {
  Banknote,
  ChevronRight,
  Facebook,
  Globe,
  Instagram,
  Link2,
  MessageCircle,
  Moon,
  Package,
  QrCode,
  ShieldCheck,
  Sun,
  Truck,
  Youtube,
} from 'lucide-react';
import { toString as qrToString } from 'qrcode';
import { STRINGS, type Lang } from '../i18n';
import {
  buildLinksList,
  linksPageUrl,
  type LinksPageLink,
  type SiteSettings,
} from '../siteSettings';
import { formatTaka } from '../data/products';

/* ---------------------------------------------------------------------------
   Neyli Life — QR LINKS PAGE (/links)
   Reached ONLY by scanning the QR code (QR-only entry, Jaber 2026-12-01):
   no link anywhere on the website points here, and this page has no
   gateway nav or footer. Every link comes from admin Settings (the same
   settings fetch as the homepage) — nothing is hardcoded: the website
   button goes to the Settings website URL, Facebook/Instagram/YouTube to
   their Settings URLs, and the extra links are the ones Jaber adds in
   Settings → QR লিঙ্ক. A link whose URL is empty stays visible and shows
   "শীঘ্রই আসছে" (her rule). The QR card at the bottom points back at
   this very page (website URL + /links) and follows the Settings website
   URL automatically — when she sets her bought domain, the QR follows
   with no code change. Standalone page: sets its own title + noindex.
--------------------------------------------------------------------------- */

function iconFor(link: LinksPageLink) {
  switch (link.kind) {
    case 'website':
      return Globe;
    case 'whatsapp':
      return MessageCircle;
    case 'facebook':
      return Facebook;
    case 'instagram':
      return Instagram;
    case 'youtube':
      return Youtube;
    default: {
      const hay = `${link.url} ${link.name}`.toLowerCase();
      if (hay.includes('facebook.com') || hay.includes('fb.com')) return Facebook;
      if (hay.includes('instagram.com')) return Instagram;
      if (hay.includes('youtube.com') || hay.includes('youtu.be')) return Youtube;
      if (hay.includes('wa.me') || hay.includes('whatsapp')) return MessageCircle;
      return Link2;
    }
  }
}

export default function LinksPage({
  lang,
  setLang,
  dark,
  toggleTheme,
  site,
  wordmark,
  wordmarkDark,
  freeMin,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  dark: boolean;
  toggleTheme: () => void;
  site: SiteSettings;
  wordmark: string;
  wordmarkDark: string;
  freeMin: number;
}) {
  const t = STRINGS[lang];
  const links = buildLinksList(site, lang);
  const qrTarget = linksPageUrl(site);
  const [qrSvg, setQrSvg] = useState('');

  // The QR that points at this page, drawn by the qrcode library
  // (installed in this repo — no CDN, no network). Regenerates when the
  // Settings website URL changes.
  useEffect(() => {
    let alive = true;
    qrToString(qrTarget, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 1,
      color: { dark: '#0B2A4A', light: '#FFFFFF' },
    })
      .then((svg) => {
        if (alive) setQrSvg(svg);
      })
      .catch(() => {
        if (alive) setQrSvg('');
      });
    return () => {
      alive = false;
    };
  }, [qrTarget]);

  // Standalone page: own title + noindex (it is QR-only, not for search).
  useEffect(() => {
    const prevTitle = document.title;
    document.title = `Neyli Life — ${t.linksHeading}`;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.title = prevTitle;
      meta.remove();
    };
  }, [t.linksHeading]);

  const trustItems = [
    { icon: Banknote, label: t.trustCod },
    { icon: Truck, label: t.trustDelivery },
    { icon: ShieldCheck, label: t.trustFabric },
    {
      icon: Package,
      label:
        lang === 'bn'
          ? `${formatTaka(freeMin)}-র উপরে ফ্রি ডেলিভারি`
          : `Free delivery over ${formatTaka(freeMin)}`,
    },
  ];

  return (
    <div
      lang={lang}
      className="flex min-h-screen flex-col bg-[#f4f5f2] text-[#161a1d] dark:bg-[#161a1d] dark:text-[#f0f2ed]"
    >
      {/* Minimal header — logo + language + theme only. No nav, no shop
          links: the page is reached by QR scan, not by browsing. */}
      <header className="sticky top-0 z-40 border-b border-[#dfe3e8] bg-[#ffffff]/95 backdrop-blur-md dark:border-[#2e3237] dark:bg-[#1d1f24]/95">
        <div className="mx-auto flex h-14 max-w-[560px] items-center justify-between gap-2 px-4 sm:px-6">
          <img
            src={dark ? wordmarkDark : wordmark}
            alt="Neyli Life"
            className="h-5 w-auto shrink-0 sm:h-6"
          />
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <div
              role="group"
              aria-label="Language"
              className="inline-flex h-9 shrink-0 items-center gap-0.5 rounded-md border border-[#dfe3e8] bg-[#f4f5f2] p-0.5 text-[10px] font-medium dark:border-[#2e3237] dark:bg-[#161a1d] sm:text-[11px]"
            >
              <button
                type="button"
                onClick={() => setLang('bn')}
                aria-pressed={lang === 'bn'}
                className={`h-7 cursor-pointer whitespace-nowrap rounded border px-2 transition-colors ${
                  lang === 'bn'
                    ? 'border-transparent bg-[#0c63e5] font-semibold text-white'
                    : 'border-transparent text-[#4a5159] hover:bg-white hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`h-7 cursor-pointer whitespace-nowrap rounded border px-2 transition-colors ${
                  lang === 'en'
                    ? 'border-transparent bg-[#0c63e5] font-semibold text-white'
                    : 'border-transparent text-[#4a5159] hover:bg-white hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]'
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? t.themeLight : t.themeDark}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#dfe3e8] bg-white text-[#4a5159] transition-colors hover:bg-[#f4f5f2] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:text-[#c9cdc4] dark:hover:bg-[#26292e]"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[560px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="text-center">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{t.linksHeading}</h1>
          <p className="mt-1 text-sm text-[#4a5159] dark:text-[#c9cdc4]">{t.linksSub}</p>
        </div>

        {/* Link rows — big tappable cards. An empty URL is NOT hidden:
            it stays as a disabled row with "শীঘ্রই আসছে". */}
        <div className="mt-6 space-y-2.5">
          {links.map((link) => {
            const Icon = iconFor(link);
            const ready = link.url.trim().length > 0;
            const row = (
              <>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0c63e5]/10 text-[#056dc4] dark:text-[#7fbfff]">
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-semibold">{link.name}</span>
                  {link.description && (
                    <span className="block truncate text-xs text-[#4a5159] dark:text-[#c9cdc4]">
                      {link.description}
                    </span>
                  )}
                </span>
                {ready ? (
                  <ChevronRight size={18} className="shrink-0 text-[#9aa1a8] dark:text-[#6b7280]" />
                ) : (
                  <span className="shrink-0 rounded-full bg-[#f4f5f2] px-2.5 py-1 text-[11px] font-medium text-[#4a5159] dark:bg-[#26292e] dark:text-[#c9cdc4]">
                    {t.linksComingSoon}
                  </span>
                )}
              </>
            );
            const cls =
              'flex w-full items-center gap-3 rounded-xl border border-[#dfe3e8] bg-white px-4 py-3.5 text-left transition-colors dark:border-[#2e3237] dark:bg-[#1d1f24]';
            return ready ? (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${cls} hover:border-[#0c63e5]/50 hover:bg-[#f8fbff] dark:hover:border-[#0c96fe]/50 dark:hover:bg-[#20242a]`}
              >
                {row}
              </a>
            ) : (
              <div key={link.id} className={`${cls} cursor-not-allowed opacity-70`} aria-disabled="true">
                {row}
              </div>
            );
          })}
        </div>

        {/* QR card — the same QR that is printed on the courier sticker:
            it points at this page (website URL + /links). */}
        <div className="mt-6 rounded-xl border border-[#dfe3e8] bg-white px-4 py-5 text-center dark:border-[#2e3237] dark:bg-[#1d1f24]">
          <p className="text-sm font-semibold">{t.linksQrTitle}</p>
          <p className="mt-0.5 text-xs text-[#4a5159] dark:text-[#c9cdc4]">{t.linksQrDesc}</p>
          <div className="mx-auto mt-4 flex h-44 w-44 items-center justify-center rounded-lg bg-white p-2">
            {qrSvg ? (
              <div
                className="h-full w-full [&_svg]:h-full [&_svg]:w-full"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
                aria-label={qrTarget}
              />
            ) : (
              <QrCode size={48} className="text-[#9aa1a8]" />
            )}
          </div>
          <p className="mt-3 break-all font-mono text-[11px] text-[#4a5159] dark:text-[#c9cdc4]">
            {qrTarget}
          </p>
        </div>

        {/* Slim trust strip — same four promises as the homepage. */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {trustItems.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3d444a] dark:text-[#c9cdc4]"
            >
              <item.icon size={14} className="text-[#056dc4] dark:text-[#0c96fe]" />
              {item.label}
            </span>
          ))}
        </div>
      </main>

      <footer className="border-t border-[#dfe3e8] py-5 text-center dark:border-[#2e3237]">
        {site.contactPhone && (
          <p className="text-xs font-medium text-[#4a5159] dark:text-[#c9cdc4]">{site.contactPhone}</p>
        )}
        <p className="mt-1 px-4 text-[11px] text-[#9aa1a8] dark:text-[#6b7280]">{t.footerRights}</p>
      </footer>
    </div>
  );
}
