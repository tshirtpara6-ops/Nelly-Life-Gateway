import { useEffect, useRef, useState } from 'react';
import {
  Banknote,
  ChevronDown,
  ChevronRight,
  Facebook,
  Instagram,
  Mail,
  Menu,
  Moon,
  Package,
  Phone,
  ShieldCheck,
  Sun,
  Truck,
  X,
} from 'lucide-react';
import { STRINGS, type Lang } from './i18n';
import { useTheme } from './useTheme';
import { useSiteSettings, VERCEL_URL, type SiteSettings } from './siteSettings';
import { FACEBOOK_URL, FREE_DELIVERY_MIN, formatTaka, PRODUCTS, type Product } from './data/products';

/* ---------------------------------------------------------------------------
   Neyli Life — LIGHT GATEWAY (Cloudflare)
   This page is only the front door. It faithfully matches the ORIGINAL
   website's look (Google AI Assistant build): stone background #f4f5f2,
   1060px container, Cormorant Garamond display + Manrope sans + Noto Serif
   Bengali, white rounded-md cards with #dfe3e8 borders, the SVG wordmark,
   and a white footer. No cart, no shop page, no product detail, no
   checkout here — every action link opens the matching page on Vercel
   (https://nelly-life-six.vercel.app/), which serves the full storefront
   with the same hash routes (#/shop, #/product/<slug>).
   The wake-up logic + settings fetch live in siteSettings.ts and are
   untouched: on every visit the page quietly wakes Vercel and Render
   in the background while rendering instantly from built-in defaults.
--------------------------------------------------------------------------- */

const WORDMARK = './assets/aistudio/nylilifebg_for_light_b_7d91a838.svg';
const INSTAGRAM_URL = 'https://www.instagram.com/neyliilife';

const vercelShop = `${VERCEL_URL}#/shop`;
const vercelProduct = (slug: string) => `${VERCEL_URL}#/product/${slug}`;

export default function App() {
  const [lang, setLang] = useState<Lang>('bn');
  const [mobileNav, setMobileNav] = useState(false);
  const t = STRINGS[lang];

  // Dark / light theme — light is the default face; the choice persists
  // in localStorage and is applied before first paint (index.html).
  const { dark, toggleTheme } = useTheme();

  // Live site settings from the admin (Render) — renders instantly from
  // built-in defaults, then upgrades in the background when the fetch lands.
  // This hook also fires the wake-up taps (Vercel + Render) on page load.
  const site = useSiteSettings();

  const announcement =
    site.announcementEnabled && (lang === 'bn' ? site.announcementTextBn : site.announcementTextEn);

  return (
    <div
      lang={lang}
      className="flex min-h-screen flex-col bg-[#f4f5f2] text-[#161a1d] dark:bg-[#161a1d] dark:text-[#f0f2ed]"
    >
      {announcement && (
        <p className="bg-[#161a1d] px-4 py-2 text-center text-xs font-semibold tracking-wide text-white dark:bg-black dark:text-[#f0f2ed]">
          {announcement}
        </p>
      )}
      <Header
        t={t}
        lang={lang}
        setLang={setLang}
        mobileNav={mobileNav}
        setMobileNav={setMobileNav}
        dark={dark}
        toggleTheme={toggleTheme}
      />
      <main className="flex-1">
        <Hero t={t} lang={lang} site={site} />
        <TrustStrip t={t} lang={lang} />
        <Featured t={t} lang={lang} />
      </main>
      <Footer t={t} lang={lang} site={site} />
    </div>
  );
}

/* ---------------- Header — original Navbar ---------------- */

function Header({
  t,
  lang,
  setLang,
  mobileNav,
  setMobileNav,
  dark,
  toggleTheme,
}: {
  t: Record<string, string>;
  lang: Lang;
  setLang: (l: Lang) => void;
  mobileNav: boolean;
  setMobileNav: (v: boolean) => void;
  dark: boolean;
  toggleTheme: () => void;
}) {
  // Mega menu — FabriLife style, as Jaber chose from her screenshot:
  // three plain text-link columns (TOPWEAR / BOTTOMWEAR / TRADITIONAL),
  // a vertical divider, then NEW ARRIVALS with a 2x2 grid of the 2 NEW
  // products' photos, and "View all" in orange at the bottom left.
  // Opens on hover AND click (keyboard Enter/Space on the button is a
  // click, so it opens too); closes 150ms after the mouse
  // leaves the nav + panel zone (Nielsen Norman hover-delay rule),
  // on Escape, or on outside click. Click toggles it — the v5 bug
  // (click closed it and hover would not reopen until the pointer left
  // and came back) is fixed: pointer movement over the trigger reopens
  // it, after a short guard so the click's own movement does not
  // instantly reopen the panel it just closed.
  // NOTE (v6.1): do NOT open on focus — clicking the button focuses it
  // first, so a focus-open followed by the click's toggle closed the
  // menu again and click-to-open looked broken.
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileCat, setMobileCat] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const closedByClickAt = useRef(0);
  const headerRef = useRef<HTMLElement | null>(null);

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 150);
  };
  const openMenu = () => {
    cancelClose();
    setMegaOpen(true);
  };
  const toggleMenu = () => {
    if (megaOpen) {
      // Remember the click-close so the pointer movement caused by the
      // click itself does not instantly reopen the panel.
      closedByClickAt.current = Date.now();
      setMegaOpen(false);
    } else {
      cancelClose();
      setMegaOpen(true);
    }
  };
  // Hover must reopen the panel even when the pointer never left the
  // trigger (right after a click closed it): mouseenter does not refire,
  // so pointer movement over the trigger reopens it instead.
  const handleTriggerMove = () => {
    if (!megaOpen && Date.now() - closedByClickAt.current > 300) openMenu();
  };

  // FabriLife-style grouping of our 5 real products — no invented items.
  const bySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug)!;
  const megaGroups = [
    {
      key: 'topwear',
      heading: t.megaTopwear,
      products: [
        bySlug('premium-combed-cotton-tee'),
        bySlug('breathable-linen-casual-shirt'),
        bySlug('classic-pique-cotton-polo'),
      ],
    },
    {
      key: 'bottomwear',
      heading: t.megaBottomwear,
      products: [bySlug('comfort-stretch-chinos')],
    },
    {
      key: 'traditional',
      heading: t.megaTraditional,
      products: [bySlug('classic-cotton-panjabi')],
    },
  ];
  const newArrivals = PRODUCTS.filter((p) => p.badge === 'new');
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [megaOpen]);
  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  const pillLink =
    'shrink-0 whitespace-nowrap rounded-md border border-transparent px-3 py-1.5 transition-colors hover:bg-[#eff2f5] hover:text-[#161a1d] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]';
  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#dfe3e8] bg-[#ffffff]/95 backdrop-blur-md dark:border-[#2e3237] dark:bg-[#1d1f24]/95"
    >
      <div className="mx-auto flex h-14 max-w-[1060px] items-center justify-between gap-2 px-4 sm:gap-8 sm:px-6">
        {/* Brand SVG wordmark (light asset), exactly as the original Navbar.
            The wordmark is dark royal blue on transparent, so in dark mode
            it sits on a small light chip — the logo itself never changes. */}
        <a
          href={VERCEL_URL}
          className="inline-flex shrink-0 items-center whitespace-nowrap dark:rounded-md dark:bg-[#f4f5f2] dark:px-2 dark:py-1"
          aria-label="Neyli Life"
        >
          <img src={WORDMARK} alt="Neyli Life" className="h-[18px] w-auto sm:h-7" />
        </a>

        <nav className="hidden items-center gap-2 text-sm font-medium text-[#4a5159] dark:text-[#c9cdc4] md:flex" aria-label="Main">
          <a href={VERCEL_URL} className={pillLink}>
            {t.home}
          </a>
          {/* Shop — hover AND click open the mega menu; click
              toggles it. The panel itself lives below. */}
          <div
            onMouseEnter={openMenu}
            onMouseMove={handleTriggerMove}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              onClick={toggleMenu}
              aria-expanded={megaOpen}
              aria-haspopup="true"
              className={`inline-flex cursor-pointer items-center gap-1 ${pillLink} ${
                megaOpen ? 'bg-[#eff2f5] text-[#161a1d] dark:bg-[#26292e] dark:text-[#f0f2ed]' : ''
              }`}
            >
              {t.shop}
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
          <a href="#contact" className={pillLink}>
            {t.contact}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex h-10 shrink-0 items-center gap-0.5 rounded-md border border-[#dfe3e8] bg-[#f4f5f2] p-0.5 text-[11px] font-medium dark:border-[#2e3237] dark:bg-[#161a1d]"
          >
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`h-8 cursor-pointer whitespace-nowrap rounded border px-2.5 transition-colors ${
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
              className={`h-8 cursor-pointer whitespace-nowrap rounded border px-2.5 transition-colors ${
                lang === 'en'
                  ? 'border-transparent bg-[#0c63e5] font-semibold text-white'
                  : 'border-transparent text-[#4a5159] hover:bg-white hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]'
              }`}
            >
              English
            </button>
          </div>

          {/* Theme toggle — small minimal sun/moon button, same style as the
              other header controls. Moon in light mode, sun in dark mode. */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? t.themeLight : t.themeDark}
            aria-pressed={dark}
            title={dark ? t.themeLight : t.themeDark}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#dfe3e8] bg-[#ffffff] text-[#161a1d] transition-colors hover:bg-[#eff2f5] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:text-[#f0f2ed] dark:hover:bg-[#26292e]"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileNav(!mobileNav)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#dfe3e8] bg-[#ffffff] text-[#161a1d] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:text-[#f0f2ed] md:hidden"
            aria-label="Menu"
          >
            {mobileNav ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mega menu panel — FabriLife style, as Jaber chose from her
          screenshot: three plain text-link columns on the left (small
          orange caps headings), a vertical divider, then a NEW ARRIVALS
          column on the right with a 2x2 grid of the 2 NEW products'
          photos + truncated names, and "View all" in orange at the
          bottom left. Only our 5 real products, Neyli colours, works
          in dark and light mode. */}
      {megaOpen && (
        <div
          className="absolute left-1/2 top-full hidden w-[min(980px,calc(100vw-2rem))] -translate-x-1/2 rounded-b-lg border border-[#dfe3e8] bg-white shadow-[0_24px_50px_rgba(11,42,74,0.14)] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:shadow-[0_24px_50px_rgba(0,0,0,0.5)] md:block"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="px-6 py-6">
            <div className="flex gap-8">
              {/* Left: three text-link columns */}
              <div className="flex flex-1 gap-10">
                {megaGroups.map((g) => (
                  <div key={g.key} className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ea580c] dark:text-[#f97316]">
                      {g.heading}
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {g.products.map((p) => (
                        <li key={p.id}>
                          <a
                            href={vercelProduct(p.slug)}
                            className="text-sm text-[#3d444a] transition-colors hover:text-[#056dc4] dark:text-[#c9cdc4] dark:hover:text-[#0c96fe]"
                          >
                            {lang === 'bn' ? p.nameBn : p.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {/* Vertical divider */}
              <div aria-hidden="true" className="w-px shrink-0 self-stretch bg-[#dfe3e8] dark:bg-[#2e3237]" />
              {/* Right: NEW ARRIVALS, 2x2 photo grid */}
              <div className="w-[296px] shrink-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ea580c] dark:text-[#f97316]">
                  {t.megaNewArrivals}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {newArrivals.map((p) => (
                    <a key={p.id} href={vercelProduct(p.slug)} className="group/na block min-w-0">
                      <div className="overflow-hidden rounded-md border border-[#dfe3e8] bg-white transition-colors duration-200 group-hover/na:border-[#0c63e5] dark:border-[#2e3237] dark:bg-[#26292e] dark:group-hover/na:border-[#0c96fe]">
                        <img
                          src={p.image}
                          alt={lang === 'bn' ? p.nameBn : p.name}
                          loading="lazy"
                          decoding="async"
                          className="aspect-square w-full object-cover transition-transform duration-300 group-hover/na:scale-[1.04]"
                        />
                      </div>
                      <p className="mt-1.5 truncate text-xs font-medium text-[#3d444a] transition-colors group-hover/na:text-[#056dc4] dark:text-[#c9cdc4] dark:group-hover/na:text-[#0c96fe]">
                        {lang === 'bn' ? p.nameBn : p.name}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
            {/* Bottom left: View all, in orange like FabriLife's red */}
            <div className="mt-5">
              <a
                href={vercelShop}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#ea580c] transition-colors hover:text-[#c2410c] dark:text-[#f97316] dark:hover:text-[#fb923c]"
              >
                {t.viewAll5} <ChevronRight size={14} />
              </a>
            </div>
          </div>
        </div>
      )}

      {mobileNav && (
        <div className="border-t border-[#dfe3e8] bg-[#ffffff] px-4 py-3 dark:border-[#2e3237] dark:bg-[#1d1f24] md:hidden">
          <nav className="flex flex-col gap-1">
            <a
              href={VERCEL_URL}
              onClick={() => setMobileNav(false)}
              className="flex h-11 items-center rounded-md border border-transparent px-3 text-sm font-medium text-[#3d444a] transition-colors hover:bg-[#eff2f5] hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]"
            >
              {t.home}
            </a>
            {/* Mobile: Shop works by tap — expands the same FabriLife
                content inline: the 3 link columns stacked, then NEW
                ARRIVALS photos, then the View-all link. */}
            <button
              type="button"
              onClick={() => setMobileCat((v) => !v)}
              aria-expanded={mobileCat}
              className="flex h-11 cursor-pointer items-center justify-between rounded-md border border-transparent px-3 text-sm font-medium text-[#3d444a] transition-colors hover:bg-[#eff2f5] hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]"
            >
              <span>{t.shop}</span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${mobileCat ? 'rotate-180' : ''}`}
              />
            </button>
            {mobileCat && (
              <div className="mb-1 ml-3 space-y-4 border-l-2 border-[#dfe3e8] pl-3 dark:border-[#2e3237]">
                {megaGroups.map((g) => (
                  <div key={g.key}>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ea580c] dark:text-[#f97316]">
                      {g.heading}
                    </p>
                    <div className="mt-2 flex flex-col gap-1">
                      {g.products.map((p) => (
                        <a
                          key={p.id}
                          href={vercelProduct(p.slug)}
                          onClick={() => setMobileNav(false)}
                          className="flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium text-[#3d444a] transition-colors hover:bg-[#eff2f5] hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]"
                        >
                          <img
                            src={p.image}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-10 w-10 shrink-0 rounded object-cover"
                          />
                          <span className="min-w-0 flex-1 truncate">
                            {lang === 'bn' ? p.nameBn : p.name}
                          </span>
                          <span className="text-xs tabular-nums text-[#636b73] dark:text-[#9aa0a6]">
                            {formatTaka(p.price)}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ea580c] dark:text-[#f97316]">
                    {t.megaNewArrivals}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {newArrivals.map((p) => (
                      <a
                        key={p.id}
                        href={vercelProduct(p.slug)}
                        onClick={() => setMobileNav(false)}
                        className="block min-w-0"
                      >
                        <img
                          src={p.image}
                          alt={lang === 'bn' ? p.nameBn : p.name}
                          loading="lazy"
                          decoding="async"
                          className="aspect-square w-full rounded-md object-cover"
                        />
                        <p className="mt-1 truncate text-xs font-medium text-[#3d444a] dark:text-[#c9cdc4]">
                          {lang === 'bn' ? p.nameBn : p.name}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
                <a
                  href={vercelShop}
                  onClick={() => setMobileNav(false)}
                  className="inline-flex items-center gap-1 px-2 py-2 text-xs font-semibold text-[#ea580c] dark:text-[#f97316]"
                >
                  {t.viewAll5} <ChevronRight size={14} />
                </a>
              </div>
            )}
            <a
              href="#contact"
              onClick={() => setMobileNav(false)}
              className="flex h-11 items-center rounded-md border border-transparent px-3 text-sm font-medium text-[#3d444a] transition-colors hover:bg-[#eff2f5] hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]"
            >
              {t.contact}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

/* ---------------- Hero — one big image only, no text on it ---------------- */

function Hero({ t, lang, site }: { t: Record<string, string>; lang: Lang; site: SiteSettings }) {
  // The one and only main hero — FabriLife model, as Jaber approved:
  // ONLY the big image, no headline, no tagline, no text on the image.
  // HERO IMAGE COMES FROM CLOUDINARY ONLY: the URL is the one Jaber
  // uploads in admin Settings (সাইট ডিজাইন → হিরোর বড় ছবি). There is
  // deliberately NO local fallback photo — nothing heavy lives on
  // Cloudflare. Until she sets it, the hero is a plain navy brand block
  // with the pill buttons still visible, never a broken image.
  // The button label comes from Settings too. Both buttons open Vercel.
  const heroImg = site.heroImageUrl; // '' = not set yet
  const button = lang === 'bn' ? site.heroButtonBn : site.heroButtonEn;
  return (
    <section className="relative">
      {heroImg ? (
        <img
          src={heroImg}
          alt="Neyli Life"
          width={1600}
          height={1000}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          sizes="100vw"
          className="h-[60vh] min-h-[380px] w-full object-cover sm:h-[66vh]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="h-[60vh] min-h-[380px] w-full bg-[#0b2a4a] sm:h-[66vh]"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/30 to-transparent"
      />
      {/* Small Apple-style pill buttons, centred at the bottom — quiet, not bold. */}
      <div className="absolute inset-x-0 bottom-5 flex flex-wrap items-center justify-center gap-2 px-4">
        <a
          href={vercelShop}
          className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#161a1d]/90 px-5 text-xs font-semibold tracking-[0.12em] text-white backdrop-blur transition-colors hover:bg-[#161a1d] dark:bg-black/85 dark:hover:bg-black"
        >
          {button}
        </a>
        <a
          href={VERCEL_URL}
          className="inline-flex min-h-9 items-center justify-center rounded-full bg-white/90 px-5 text-xs font-semibold tracking-[0.12em] text-[#161a1d] backdrop-blur transition-colors hover:bg-white dark:bg-[#f0f2ed]/90 dark:text-[#161a1d] dark:hover:bg-[#f0f2ed]"
        >
          {t.viewCollection}
        </a>
      </div>
    </section>
  );
}

/* Slim, quiet trust strip — one row, small icons, no cards. */
function TrustStrip({ t, lang }: { t: Record<string, string>; lang: Lang }) {
  const items = [
    { icon: Banknote, label: t.trustCod },
    { icon: Truck, label: t.trustDelivery },
    { icon: ShieldCheck, label: t.trustFabric },
    // Free-delivery micro-line. The threshold comes from ONE constant,
    // FREE_DELIVERY_MIN in data/products.ts — change it there and this
    // line updates everywhere.
    {
      icon: Package,
      label:
        lang === 'bn'
          ? `${formatTaka(FREE_DELIVERY_MIN)}-র উপরে ফ্রি ডেলিভারি`
          : `Free delivery over ${formatTaka(FREE_DELIVERY_MIN)}`,
    },
  ];
  return (
    <div className="border-b border-[#dfe3e8] bg-white dark:border-[#2e3237] dark:bg-[#1d1f24]">
      <div className="mx-auto flex max-w-[1060px] flex-wrap items-center justify-center gap-x-8 gap-y-1 px-4 py-3 sm:justify-between sm:px-6">
        {items.map((item) => (
          <span key={item.label} className="inline-flex items-center gap-2 text-xs font-semibold text-[#3d444a] dark:text-[#c9cdc4]">
            <item.icon size={15} className="text-[#056dc4] dark:text-[#0c96fe]" />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Featured — original ProductCard style ---------------- */

function Featured({ t, lang }: { t: Record<string, string>; lang: Lang }) {
  return (
    <section className="mx-auto max-w-[1060px] px-4 py-6 sm:px-6 md:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ea580c] dark:text-[#f97316]">{t.only5}</p>
          <h2 className="mt-2 font-display text-3xl font-medium text-[#161a1d] dark:text-[#f0f2ed] sm:text-4xl">
            {t.featured}
          </h2>
          <p className="mt-2 text-sm text-[#636b73] dark:text-[#9aa0a6]">{t.featuredSub}</p>
        </div>
        <a
          href={vercelShop}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#056dc4] dark:text-[#0c96fe]"
        >
          {t.viewAll5} <ChevronRight size={18} />
        </a>
      </div>
      {/* Small featured row: 3 products, exactly like the original cards.
          Each card opens its product page on Vercel. */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        {PRODUCTS.slice(0, 3).map((p) => (
          <ProductCard key={p.id} t={t} lang={lang} product={p} />
        ))}
      </div>
    </section>
  );
}

/* Jaber's Figma card system, kept minimal: clean square thumbnail,
   name + price only, whole card is a link. Premium touches: soft
   shadow on hover, slightly deeper lift, a touch more image zoom.
   NEW badge on the newest products; when a product really has a
   discountPrice, the card shows the sale price + strikethrough old
   price + % OFF — no discount is ever invented. */
function ProductCard({ t, lang, product }: { t: Record<string, string>; lang: Lang; product: Product }) {
  const onSale = product.discountPrice != null && product.discountPrice < product.price;
  const offPct = onSale ? Math.round((1 - product.discountPrice! / product.price) * 100) : 0;
  return (
    <a
      href={vercelProduct(product.slug)}
      className="group block transition-transform duration-200 hover:-translate-y-1"
    >
      <div className="relative overflow-hidden rounded-md border border-[#dfe3e8] bg-[#ffffff] shadow-sm transition-all duration-200 group-hover:border-[#0c63e5] group-hover:shadow-[0_12px_28px_rgba(11,42,74,0.14)] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:group-hover:border-[#0c96fe] dark:group-hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]">
        <img
          src={product.image}
          alt={lang === 'bn' ? product.nameBn : product.name}
          loading="lazy"
          decoding="async"
          className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
        {product.badge === 'new' && (
          <span className="absolute left-2 top-2 rounded-full bg-[#0b2a4a] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
            {t.newBadge}
          </span>
        )}
        {onSale && (
          <span className="absolute left-2 top-2 rounded-full bg-[#ea580c] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
            -{offPct}%
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-col gap-1">
        <h3 className="truncate text-sm font-medium text-[#161a1d] transition-colors group-hover:text-[#056dc4] dark:text-[#f0f2ed] dark:group-hover:text-[#0c96fe]">
          {lang === 'bn' ? product.nameBn : product.name}
        </h3>
        <div className="flex flex-wrap items-baseline gap-2 text-sm tabular-nums">
          {onSale ? (
            <>
              <span className="font-mono font-semibold text-[#161a1d] dark:text-[#f0f2ed]">
                {formatTaka(product.discountPrice!)}
              </span>
              <span className="font-mono text-[#9aa0a6] line-through">{formatTaka(product.price)}</span>
              <span className="text-xs font-bold text-[#ea580c] dark:text-[#f97316]">-{offPct}%</span>
            </>
          ) : (
            <span className="font-mono text-[#3d444a] dark:text-[#c9cdc4]">{formatTaka(product.price)}</span>
          )}
        </div>
      </div>
    </a>
  );
}

/* ---------------- Footer — Jaber's own design, from her project ----------------
   Her Footer.tsx (jabermuhammad/neylilife, "Design premium e-commerce UI"):
   dark footer, 4 columns — (1) logo + link list, (2) subscribe + customer
   service, (3) follow-us round icons + payment methods, (4) app download
   badges — plus a bottom bar (© + sitemap/accessibility/language).
   Adapted for Neyli Life, keeping only REAL things:
   - SKIP the newsletter subscribe (it only showed a fake alert, no backend),
     the app-download badges (no Neyli app), the WhatsApp social link
     (no WhatsApp anywhere on the gateway), and dead policy links.
   - KEEP her dark 4-column layout, round social icons, payment chips,
     bottom copyright bar. Column 4 becomes New Arrivals (real products).
   - Real Neyli contact from Settings; all links go to real pages. */
function Footer({ t, lang, site }: { t: Record<string, string>; lang: Lang; site: SiteSettings }) {
  const newArrivals = PRODUCTS.filter((p) => p.badge === 'new');
  return (
    <footer id="contact" className="bg-[#161a1d] text-[#f0f2ed]">
      <div className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Col 1: logo + tagline + quick links */}
          <div>
            <a href={VERCEL_URL} className="inline-block rounded-md bg-[#f4f5f2] px-2 py-1" aria-label="Neyli Life">
              <img src={WORDMARK} alt="Neyli Life" className="h-7 w-auto" />
            </a>
            <p className="mt-4 text-sm leading-relaxed text-[#f0f2ed]/70">
              {lang === 'bn' ? site.brandTaglineBn : site.brandTagline}
            </p>
            <nav className="mt-5 space-y-2.5">
              <a href={vercelShop} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.shop}
              </a>
              <a href={VERCEL_URL} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.viewCollection}
              </a>
              <a href="#contact" className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.contact}
              </a>
            </nav>
          </div>

          {/* Col 2: customer service — real phone, email, address */}
          <div>
            <h3 className="text-base font-medium">{t.footerService}</h3>
            <div className="mt-4 space-y-2.5 text-sm">
              <a
                href={`tel:${site.contactPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]"
              >
                <Phone className="h-4 w-4" />
                <span className="font-mono tabular-nums">{site.contactPhone}</span>
              </a>
              <a
                href={`mailto:${site.contactEmail}`}
                className="flex items-center gap-2 text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]"
              >
                <Mail className="h-4 w-4" />
                <span>{site.contactEmail}</span>
              </a>
              <p className="text-xs leading-relaxed text-[#f0f2ed]/70">{site.shopAddress}</p>
            </div>
            <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#f0f2ed]/60">
              {t.trustDelivery} ·{' '}
              {lang === 'bn'
                ? `${formatTaka(FREE_DELIVERY_MIN)}-র উপরে ফ্রি ডেলিভারি`
                : `Free delivery over ${formatTaka(FREE_DELIVERY_MIN)}`}
            </p>
          </div>

          {/* Col 3: follow us — round icons — + payment methods */}
          <div>
            <h3 className="text-base font-medium">{t.footerFollow}</h3>
            <div className="mt-4 flex gap-3">
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <Facebook className="h-5 w-5 text-[#f0f2ed]/70" />
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <Instagram className="h-5 w-5 text-[#f0f2ed]/70" />
              </a>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#f0f2ed]/60">{t.footerFollowSub}</p>
            <div className="mt-6 border-t border-white/10 pt-5">
              <h4 className="text-sm font-medium">{t.footerPayment}</h4>
              <div className="mt-3 flex flex-wrap gap-2">
                {['COD', 'bKash', 'Nagad'].map((m) => (
                  <span key={m} className="bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#f0f2ed]/70">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Col 4: new arrivals — the 2 NEW products, real links */}
          <div>
            <h3 className="text-base font-medium">{t.footerNew}</h3>
            <div className="mt-4 space-y-3">
              {newArrivals.map((p) => (
                <a key={p.id} href={vercelProduct(p.slug)} className="group flex items-center gap-3">
                  <img
                    src={p.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-12 w-12 shrink-0 rounded object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-[#f0f2ed]/80 transition-colors group-hover:text-[#f97316]">
                      {lang === 'bn' ? p.nameBn : p.name}
                    </span>
                    <span className="mt-0.5 block font-mono text-xs tabular-nums text-[#f0f2ed]/60">
                      {formatTaka(p.price)}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar: copyright + language */}
        <div className="mt-12 border-t border-white/10 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 md:flex-row">
            <p className="text-sm text-[#f0f2ed]/60">{t.footerRights}</p>
            <p className="text-xs text-[#f0f2ed]/60">
              {t.footerLang}: <span className="text-[#f97316]">{lang === 'bn' ? 'বাংলা' : 'English'}</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
