import { useEffect, useRef, useState } from 'react';
import {
  Banknote,
  ChevronDown,
  ChevronRight,
  Facebook,
  Instagram,
  Mail,
  Menu,
  MessageCircle,
  Moon,
  Package,
  Phone,
  ShieldCheck,
  Sun,
  Truck,
  X,
  Youtube,
} from 'lucide-react';
import { STRINGS, type Lang } from './i18n';
import { useTheme } from './useTheme';
import { useSiteSettings, RENDER_ORIGIN, VERCEL_URL, type SiteSettings } from './siteSettings';
import { FREE_DELIVERY_MIN, formatTaka, PRODUCTS, type Product } from './data/products';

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
// Footer wordmark variant (v6.3): same artwork, but the dark-blue parts
// (.st1 #023386 — "Neyli Life" text + icon's first part) are WHITE and the
// orange-red accent (.st0 #f6571a — icon's second part + a few letters) is
// unchanged, so it reads on the dark footer with NO chip and NO filter.
const WORDMARK_DARK = './assets/aistudio/nylilife_for_dark_footer.svg';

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
        <HomeSections t={t} lang={lang} />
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
  // v6.3: when the menu was last opened by HOVER (mouseenter). A click
  // that lands <400ms after a hover-open is the same gesture, not a
  // deliberate close — see toggleMenu.
  const openedAt = useRef(0);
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
    // Record the hover-open time: the click that follows a mouseenter
    // arrives within ~400ms and must not toggle the menu straight back
    // closed (v6.1's failure). Keyboard opening never calls openMenu —
    // Enter/Space fire the button's click → toggleMenu — so this stamp
    // is always from a real hover and never blocks the keyboard.
    openedAt.current = Date.now();
    setMegaOpen(true);
  };
  const toggleMenu = () => {
    // v6.3 REAL click fix: moving the mouse to the Shop button fires
    // mouseenter first, which opens the menu by hover; the click that
    // follows would then toggle it closed again, so click-to-open looked
    // like nothing happened. Ignore a click that lands <400ms after a
    // hover-open (the menu simply stays open); a later deliberate click
    // still toggles it closed as before.
    if (megaOpen && Date.now() - openedAt.current < 400) return;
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
        {/* Brand SVG wordmark. Light mode: the ORIGINAL wordmark (dark royal
            blue + orange-red), exactly as the original Navbar. Dark mode:
            the SAME white-variant logo as the footer (blue parts white,
            orange-red #f6571a kept) — NO background chip anywhere; the logo
            always sits directly on its surface.
            href="/" — the logo NEVER leaves the Gateway (2026-11-29 ~15:46:
            it used to point at Vercel, so a click silently moved Jaber to
            the Vercel shop, which has no new footer). */}
        <a
          href="/"
          className="inline-flex shrink-0 items-center whitespace-nowrap"
          aria-label="Neyli Life"
        >
          <img src={dark ? WORDMARK_DARK : WORDMARK} alt="Neyli Life" className="h-[18px] w-auto sm:h-7" />
        </a>

        <nav className="hidden items-center gap-2 text-sm font-medium text-[#4a5159] dark:text-[#c9cdc4] md:flex" aria-label="Main">
          <a href="/" className={pillLink}>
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
                          className="aspect-square w-full bg-[#f4f5f2] object-contain transition-transform duration-300 group-hover/na:scale-[1.04] dark:bg-[#26292e]"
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
              href="/"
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
                            className="h-10 w-10 shrink-0 rounded bg-[#f4f5f2] object-contain dark:bg-[#26292e]"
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
                          className="aspect-square w-full rounded-md bg-[#f4f5f2] object-contain dark:bg-[#26292e]"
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
      {/* The whole hero image is a link to the shop (Jaber): tapping the big
          photo must take the customer where they can buy — the shop listing,
          from where one tap opens any product's purchase form. The hero is
          not one specific product, so it cannot point at a single form. */}
      <a href={vercelShop} aria-label={t.shop} className="block">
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
      </a>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/30 to-transparent"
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

/* ---------------- Home sections — DATA-DRIVEN, not hardcoded ----------------
   v6.3: the section list is built by grouping PRODUCTS itself — there is no
   fixed list of five blocks. Order: New Arrivals first, Featured second,
   then one section per product group in fixed order Topwear, Bottomwear,
   Traditional, then any group not in that list (a future Women/Kids) in
   the order it first appears in the data. A group with zero products
   renders NOTHING — no heading, no empty space. Add a product of a new
   group and its section appears automatically; remove the last product of
   a group and its section disappears. No fallback products filling empty
   sections (her old project's fillSectionProducts — deliberately NOT
   copied). Each section: a big hero card (the section's first product
   photo, always on the left, like her screenshots) + the remaining
   product cards. View More sits on the bottom-right corner of the last
   card and opens the shop. Every card links to its Vercel product page.
   No cart/checkout/WhatsApp here.
   v6.4 (Jaber, from her screenshots, 2026-11-29): 5-column grid — hero
   takes 2 cols × 2 rows (= 4 small thumbs), 3 cols of square thumbs
   beside it; New Arrivals has NO hero, just two lines of square thumbs.
   Small thumbs show only the price pill straddling the photo's bottom
   edge (no name, no badges on the card).
   NOTE: the product list is still the built-in static list in this build
   — the live link (admin products → gateway) is a planned next phase. */

const GROUP_ORDER = ['topwear', 'bottomwear', 'traditional'];

interface HomeSection {
  key: string;
  eyebrow: string;
  title: string;
  sub?: string;
  products: Product[];
  /** false for New Arrivals: no big hero card — just two lines of small
      square thumbs (Jaber, from her screenshots, 2026-11-29). */
  hero: boolean;
}

function buildHomeSections(t: Record<string, string>, lang: Lang): HomeSection[] {
  const sections: HomeSection[] = [];

  // 1) New Arrivals — the NEW-badge products (admin "নতুন আগমন" flag later).
  // No hero here: just the thumbs, two lines.
  const newArrivals = PRODUCTS.filter((p) => p.badge === 'new');
  if (newArrivals.length > 0) {
    sections.push({ key: 'new', eyebrow: 'NEW', title: t.megaNewArrivals, products: newArrivals, hero: false });
  }

  // 2) Featured — the products flagged featured (admin Featured checkbox).
  const featured = PRODUCTS.filter((p) => p.featured);
  if (featured.length > 0) {
    sections.push({
      key: 'featured',
      eyebrow: t.only5,
      title: t.featured,
      sub: t.featuredSub,
      products: featured,
      hero: true,
    });
  }

  // 3) One section per product group, in GROUP_ORDER, then any new group
  // in the order it first appears in the data. Zero products → no section.
  const byGroup = new Map<string, Product[]>();
  for (const p of PRODUCTS) {
    const list = byGroup.get(p.group) ?? [];
    list.push(p);
    byGroup.set(p.group, list);
  }
  const orderedGroups = [
    ...GROUP_ORDER.filter((g) => byGroup.has(g)),
    ...[...byGroup.keys()].filter((g) => !GROUP_ORDER.includes(g)),
  ];
  for (const g of orderedGroups) {
    const ps = byGroup.get(g)!;
    const first = ps[0];
    sections.push({
      key: `group-${g}`,
      eyebrow:
        g === 'topwear'
          ? 'TOPWEAR'
          : g === 'bottomwear'
            ? 'BOTTOMWEAR'
            : g === 'traditional'
              ? 'TRADITIONAL'
              : (lang === 'bn' ? first.categoryBn : first.category).toUpperCase(),
      title:
        g === 'topwear'
          ? t.megaTopwear
          : g === 'bottomwear'
            ? t.megaBottomwear
            : g === 'traditional'
              ? t.megaTraditional
              : lang === 'bn'
                ? first.categoryBn
                : first.category,
      products: ps,
      hero: true,
    });
  }
  return sections;
}

function HomeSections({ t, lang }: { t: Record<string, string>; lang: Lang }) {
  const sections = buildHomeSections(t, lang);
  return (
    <>
      {sections.map((section) => (
        <HomeSectionBlock key={section.key} section={section} t={t} lang={lang} />
      ))}
    </>
  );
}

function HomeSectionBlock({
  section,
  t,
  lang,
}: {
  section: HomeSection;
  t: Record<string, string>;
  lang: Lang;
}) {
  // Hero card = the section's first product (sections with a hero only —
  // New Arrivals has none). The thumbs show the rest, so no product is
  // shown twice. A 1-product section is just its hero.
  const [hero, ...rest] = section.products;
  const thumbs = section.hero ? rest : section.products;
  return (
    <section className="mx-auto max-w-[1060px] px-4 py-6 sm:px-6 md:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ea580c] dark:text-[#f97316]">
            {section.eyebrow}
          </p>
          {/* Section title is a link to the shop (Jaber): tapping a title must
              take the customer where they can buy, same as "View More". */}
          <h2 className="mt-2 font-display text-3xl font-medium text-[#161a1d] dark:text-[#f0f2ed] sm:text-4xl">
            <a href={vercelShop} className="transition-colors hover:text-[#056dc4] dark:hover:text-[#0c96fe]">
              {section.title}
            </a>
          </h2>
          {section.sub && <p className="mt-2 text-sm text-[#636b73] dark:text-[#9aa0a6]">{section.sub}</p>}
        </div>
      </div>
      {/* 5-column grid (Jaber, from her screenshots): the big hero takes 2
          columns × 2 rows (= 4 small thumbs); beside it, 3 columns of small
          square thumbs. New Arrivals has no hero — just the thumbs. */}
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
        {/* Big hero card: first product's photo, name + price overlaid at
            the bottom (her HomeLayoutHeroCard pattern). Spans 2 rows; on
            odd sections it sits on the right (col-start-2), otherwise left. */}
        {section.hero && (
        <a
          href={vercelProduct(hero.slug)}
          className="group relative col-span-2 block overflow-hidden rounded-md border border-[#dfe3e8] bg-[#ffffff] shadow-sm transition-all duration-200 group-hover:border-[#0c63e5] group-hover:shadow-[0_12px_28px_rgba(11,42,74,0.14)] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:group-hover:border-[#0c96fe] dark:group-hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)] lg:row-span-2"
        >
          <img
            src={hero.image}
            alt={lang === 'bn' ? hero.nameBn : hero.name}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full bg-[#f4f5f2] object-contain transition-transform duration-300 group-hover:scale-[1.04] dark:bg-[#26292e] lg:aspect-auto lg:h-full"
          />
          {hero.badge === 'new' && (
            <span className="absolute left-2 top-2 rounded-full bg-[#0b2a4a] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
              {t.newBadge}
            </span>
          )}
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent px-4 pb-4 pt-12 text-white">
            <span className="block text-[11px] font-bold uppercase tracking-[0.2em]">{section.eyebrow}</span>
            <span className="mt-1 block font-display text-2xl font-medium leading-tight">
              {lang === 'bn' ? hero.nameBn : hero.name}
            </span>
            <span className="mt-1 block font-mono text-sm tabular-nums">{formatTaka(hero.price)}</span>
          </span>
        </a>
        )}
        {thumbs.map((p, i) =>
          i === thumbs.length - 1 ? (
            <div key={p.id} className="relative">
              <ProductCard lang={lang} product={p} />
              {/* View More — on the bottom-right corner of the last card
                  (her screenshots): a small white button, just below the
                  card's corner so it never covers the price pill. It opens
                  the shop, where the whole section's products are listed. */}
              <a
                href={vercelShop}
                className="absolute -bottom-8 right-0 z-10 inline-flex items-center gap-1 rounded-md border border-[#dfe3e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#161a1d] shadow-md transition-colors hover:border-[#0c63e5] hover:text-[#056dc4] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:text-[#f0f2ed] dark:hover:border-[#0c96fe] dark:hover:text-[#0c96fe]"
              >
                {t.viewMore} <ChevronRight size={15} />
              </a>
            </div>
          ) : (
            <ProductCard key={p.id} lang={lang} product={p} />
          ),
        )}
      </div>
      {/* A section with no thumbs (hero only) still gets its View More,
          as a small button at the bottom-right. */}
      {thumbs.length === 0 && (
        <div className="mt-6 flex justify-end">
          <a
            href={vercelShop}
            className="inline-flex min-h-11 items-center gap-1 rounded-md border border-[#dfe3e8] bg-white px-5 text-sm font-semibold text-[#161a1d] shadow-sm transition-colors hover:border-[#0c63e5] hover:text-[#056dc4] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:text-[#f0f2ed] dark:hover:border-[#0c96fe] dark:hover:text-[#0c96fe]"
          >
            {t.viewMore} <ChevronRight size={18} />
          </a>
        </div>
      )}
    </section>
  );
}

/* Small square thumb (Jaber, from her screenshots): a clean square photo,
   whole card is a link, NO name and NO badges on the card — only the price
   pill, half on the photo and half just below its bottom edge (FabriLife
   style). The photo is never cropped (object-contain); the name lives on
   the product page. When a product really has a discountPrice, the pill
   shows the sale price + strikethrough old price — no discount invented. */
function ProductCard({ lang, product }: { lang: Lang; product: Product }) {
  const onSale = product.discountPrice != null && product.discountPrice < product.price;
  return (
    <a
      href={vercelProduct(product.slug)}
      className="group block pb-4 transition-transform duration-200 hover:-translate-y-1"
    >
      <div className="relative">
        <div className="relative aspect-square overflow-hidden rounded-md border border-[#dfe3e8] bg-[#ffffff] shadow-sm transition-all duration-200 group-hover:border-[#0c63e5] group-hover:shadow-[0_12px_28px_rgba(11,42,74,0.14)] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:group-hover:border-[#0c96fe] dark:group-hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]">
          <img
            src={product.image}
            alt={lang === 'bn' ? product.nameBn : product.name}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full bg-[#f4f5f2] object-contain transition-transform duration-300 group-hover:scale-[1.04] dark:bg-[#26292e]"
          />
        </div>
        {/* Price pill — centred, straddling the photo's bottom edge. */}
        <span className="absolute bottom-0 left-1/2 flex translate-y-1/2 -translate-x-1/2 items-baseline gap-1.5 whitespace-nowrap rounded-md bg-white px-3 py-1.5 text-sm font-bold tabular-nums text-[#161a1d] shadow-[0_2px_10px_rgba(0,0,0,0.18)] dark:bg-[#26292e] dark:text-[#f0f2ed]">
          {onSale ? (
            <>
              <span className="font-mono">{formatTaka(product.discountPrice!)}</span>
              <span className="font-mono font-normal text-[#9aa0a6] line-through">{formatTaka(product.price)}</span>
            </>
          ) : (
            <span className="font-mono">{formatTaka(product.price)}</span>
          )}
        </span>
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
   - v6.3: the subscribe form is now REAL — it posts to the Render
     /api/subscribe endpoint (subscribers table in the admin DB); the
     policy/track links point at the real Render routes.
   - SKIP the app-download badges (no Neyli app), the WhatsApp social link
     (no WhatsApp anywhere on the gateway), and dead policy links.
   - KEEP her dark 4-column layout, round social icons, payment chips,
     bottom copyright bar. Column 4 is Help (track order, contact, and
     her "✓ 100% Secure Payment" line, which lived in her 4th column).
   - v6.3, 2026-11-29 ~15:40 Dhaka: Jaber asked to REMOVE the New Arrivals
     column from the FOOTER ("ফুটারের অংশে নিউ আরাইভালটা রাখার দরকার নাই").
     Footer column only — the New Arrivals SECTION on the home page STAYS.
   - v6.3, 2026-11-29 ~15:43 Dhaka (FINAL): footer background is deep
     bluish navy #1e3a5f in BOTH modes — the old #161a1d vanished into the
     dark-mode page; #1e3a5f stays a separate band from stone #f4f5f2
     (light) and #161a1d (dark). Footer text stays light.
   - Real Neyli contact from Settings; all links go to real pages. */
function Footer({ t, lang, site }: { t: Record<string, string>; lang: Lang; site: SiteSettings }) {
  // Newsletter subscribe — posts to the REAL Render endpoint
  // (POST /api/subscribe, subscribers table in the admin DB).
  // 10s timeout; inline success/error text — NEVER alert().
  // The wake-up tap in siteSettings.ts already warms Render on page load.
  const [subEmail, setSubEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subState === 'busy') return;
    const email = subEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setSubState('error');
      return;
    }
    setSubState('busy');
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 10000);
    try {
      const res = await fetch(`${RENDER_ORIGIN}/api/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'gateway-footer' }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error('subscribe_failed');
      setSubState('done');
      setSubEmail('');
    } catch {
      setSubState('error');
    } finally {
      window.clearTimeout(timer);
    }
  };
  return (
    <footer id="contact" className="bg-[#1e3a5f] text-[#f0f2ed]">
      <div className="mx-auto max-w-[1060px] px-4 pb-6 pt-12 sm:px-6 md:pb-8 md:pt-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Col 1: logo + tagline + quick links */}
          <div>
            {/* Footer logo: NO background chip and NO filter — the footer
                wordmark file already has the blue parts in white and the
                orange-red accent (#f6571a) kept, so it sits directly on the
                deep-navy footer and reads cleanly. The SAME white variant
                is used in the header when dark mode is on; no chip anywhere.
                href="/" — the logo never leaves the Gateway (see header). */}
            <a href="/" className="inline-block" aria-label="Neyli Life">
              <img src={WORDMARK_DARK} alt="Neyli Life" className="h-7 w-auto" />
            </a>
            <p className="mt-4 text-sm leading-relaxed text-[#f0f2ed]/70">
              {lang === 'bn' ? site.brandTaglineBn : site.brandTagline}
            </p>
            {/* Real links only: shop on Vercel; track + policies on Render. */}
            <nav className="mt-5 space-y-2.5">
              <a href={vercelShop} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.shop}
              </a>
              <a href={`${RENDER_ORIGIN}/track-order`} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerTrackOrder}
              </a>
              <a href={`${RENDER_ORIGIN}/policy/shipping`} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerShippingPolicy}
              </a>
              <a href={`${RENDER_ORIGIN}/policy/returns`} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerReturnsPolicy}
              </a>
              <a href={`${RENDER_ORIGIN}/policy/privacy`} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerPrivacyPolicy}
              </a>
              <a href={`${RENDER_ORIGIN}/policy/contact`} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.contact}
              </a>
            </nav>
          </div>

          {/* Col 2: subscribe (real backend) + customer service */}
          <div>
            <h3 className="text-base font-medium">{t.footerDiscountTitle}</h3>
            <p className="mt-2 text-sm text-[#f0f2ed]/70">{t.footerDiscountSub}</p>
            <form onSubmit={handleSubscribe} className="mt-4">
              <div className="flex flex-col gap-2">
                <input
                  type="email"
                  value={subEmail}
                  onChange={(e) => {
                    setSubEmail(e.target.value);
                    if (subState !== 'idle') setSubState('idle');
                  }}
                  placeholder={t.footerSubscribePlaceholder}
                  aria-label={t.footerSubscribePlaceholder}
                  disabled={subState === 'busy'}
                  className="min-w-0 flex-1 rounded-md border border-white/20 bg-transparent px-4 py-2.5 text-sm text-[#f0f2ed] placeholder:text-[#f0f2ed]/50 focus:border-[#f97316] focus:outline-none disabled:opacity-60"
                  required
                />
                <button
                  type="submit"
                  disabled={subState === 'busy'}
                  className="shrink-0 cursor-pointer rounded-md bg-[#ea580c] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#f97316] disabled:opacity-60"
                >
                  {subState === 'busy' ? t.footerSubscribing : t.footerSubscribe}
                </button>
              </div>
              {subState === 'done' && (
                <p className="mt-2 text-xs font-semibold text-[#4ade80]">{t.footerSubscribeSuccess}</p>
              )}
              {subState === 'error' && (
                <p className="mt-2 text-xs font-semibold text-[#f87171]">{t.footerSubscribeError}</p>
              )}
            </form>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-6">
              <h4 className="text-sm font-medium">{t.footerService}</h4>
              <div className="space-y-2.5 text-sm">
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
                {/* WhatsApp — CONTACT ONLY (Jaber): a help/inquiry link in
                    Customer Service, never an order button. The number comes
                    from admin Settings; the prefilled text is a generic
                    inquiry, never an order. */}
                <a
                  href={`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(
                    lang === 'bn'
                      ? 'আসসালামু আলাইকুম, Neyli Life সম্পর্কে জানতে চাই।'
                      : 'Hello, I would like to know more about Neyli Life.',
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.footerWhatsappUs}</span>
                </a>
                <p className="text-xs leading-relaxed text-[#f0f2ed]/70">{site.shopAddress}</p>
              </div>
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
            {/* Follow Us — Facebook, Instagram, TikTok, YouTube. The URLs come
                from admin Settings (siteSettings); the TikTok and YouTube
                icons show ONLY when a real URL is set there — never a
                guessed handle. */}
            <div className="mt-4 flex gap-3">
              <a
                href={site.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <Facebook className="h-5 w-5 text-[#f0f2ed]/70" />
              </a>
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <Instagram className="h-5 w-5 text-[#f0f2ed]/70" />
              </a>
              {site.tiktokUrl && (
                <a
                  href={site.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                  {/* TikTok brand mark (simple-icons path); lucide has no TikTok icon. */}
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-5 w-5 text-[#f0f2ed]/70"
                  >
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                  </svg>
                </a>
              )}
              {site.youtubeUrl && (
                <a
                  href={site.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                  <Youtube className="h-5 w-5 text-[#f0f2ed]/70" />
                </a>
              )}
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

          {/* Col 4: help — real links only. No app badges (Neyli has no app,
              that would be fake). The "✓ 100% Secure Payment" line lives
              here, as in her project's 4th column. */}
          <div>
            <h3 className="text-base font-medium">{t.footerHelp}</h3>
            <nav className="mt-4 space-y-2.5">
              <a href={`${RENDER_ORIGIN}/track-order`} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerTrackOrder}
              </a>
              <a href={`${RENDER_ORIGIN}/policy/contact`} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerContactUs}
              </a>
            </nav>
            <p className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-[#f0f2ed]/60">
              <span className="font-bold text-[#f97316]">✓</span>
              <span>{t.footerSecurePayment}</span>
            </p>
          </div>
        </div>

        {/* Bottom bar: copyright + language — tight, no big gap below (Jaber) */}
        <div className="mt-8 border-t border-white/10 pt-4">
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
