import { useEffect, useRef, useState } from 'react';
import {
  AtSign,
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
  Youtube,
} from 'lucide-react';
import { STRINGS, type Lang } from './i18n';
import { useTheme } from './useTheme';
import { useSiteSettings, RENDER_ORIGIN, VERCEL_URL, withPreviewUrl, type SiteSettings } from './siteSettings';
import {
  FREE_DELIVERY_MIN,
  formatTaka,
  presentAudiences,
  productsOfAudience,
  PRODUCTS,
  type Product,
  type TopAudience,
} from './data/products';
import { DEMO_PRODUCTS, DEMO_HERO_BANNER } from './data/demoProducts';
import LinksPage from './pages/LinksPage';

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

const vercelShop = () => withPreviewUrl(`${VERCEL_URL}#/shop`);
const vercelProduct = (slug: string) => withPreviewUrl(`${VERCEL_URL}#/product/${slug}`);
const vercelShopCategory = (category: string) =>
  withPreviewUrl(`${VERCEL_URL}#/shop/category/${encodeURIComponent(category)}`);
const vercelShopAudience = (aud: string) => withPreviewUrl(`${VERCEL_URL}#/shop/audience/${aud}`);
// Group page (P1-3): #/shop/group/<groupKey> shows a whole home section
// (new / featured / topwear / bottomwear / traditional) on the shop.
const vercelShopGroup = (group: string) =>
  withPreviewUrl(`${VERCEL_URL}#/shop/group/${encodeURIComponent(group)}`);
const vercelPage = (route: string) => withPreviewUrl(`${VERCEL_URL}#/${route}`);
// Cross-origin links (above) are functions, not constants, because the
// preview token can be primed AFTER module load — a module-level
// constant would freeze the no-token URL. Every outbound shop link
// carries ?preview= while preview is active in this browser (Rule 10),
// so Jaber's browser stays in preview across origins; without a token
// the URLs are byte-identical to before.

/* Visible product list — MODE-EXCLUSIVE (Jaber, 2026-11-30):
   Developer Mode ON → ONLY demo content (the 5 built-in demo
   products + the demo catalogue); real products are HIDDEN, not
   converted to demo. OFF → ONLY real products; every demo is hidden
   everywhere. There is no per-item hide anymore — hiddenDemoIds is
   gone. Demos keep catalogue order (built-ins first, then fillers). */
export function visibleProducts(site: SiteSettings): Product[] {
  const demos = [...PRODUCTS.filter((p) => p.demo), ...DEMO_PRODUCTS];
  if (site.developerMode) return demos;
  return PRODUCTS.filter((p) => !p.demo);
}

export default function App() {
  const [lang, setLang] = useState<Lang>('bn');
  const [mobileNav, setMobileNav] = useState(false);
  const t = STRINGS[lang];

  // Live site settings from the admin (Render) — renders instantly from
  // built-in defaults, then upgrades in the background when the fetch lands.
  // This hook also fires the wake-up taps (Vercel + Render) on page load.
  // Declared before useTheme: the admin Default Theme setting feeds it.
  const site = useSiteSettings();

  // Dark / light theme — the admin Default Theme setting decides the
  // first-visit look; the visitor's own stored choice overrides it, and
  // the choice persists in localStorage, applied before first paint
  // (index.html).
  const { dark, toggleTheme } = useTheme(site.defaultTheme);

  const announcement =
    site.announcementEnabled && (lang === 'bn' ? site.announcementTextBn : site.announcementTextEn);

  // QR links page (2026-12-01): /links renders the standalone links
  // page instead of the homepage. QR-ONLY ENTRY — no link anywhere on
  // this site points to /links; it opens only by scanning the sticker
  // QR. Branch AFTER every hook above so hook order never changes.
  // Cloudflare Pages serves /links from index.html via public/_redirects.
  if (typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/links') {
    return (
      <LinksPage
        lang={lang}
        setLang={setLang}
        dark={dark}
        toggleTheme={toggleTheme}
        site={site}
        wordmark={WORDMARK}
        wordmarkDark={WORDMARK_DARK}
        freeMin={effectiveFreeMin(site)}
      />
    );
  }

  return (
    <div
      lang={lang}
      className="flex min-h-screen flex-col bg-[#f4f5f2] text-[#161a1d] dark:bg-[#161a1d] dark:text-[#f0f2ed]"
    >
      {announcement && (
        // P3-21: truncate — a long announcement used to wrap full-width and
        // push the header down; the 120-char cap lives on the Settings
        // inputs (AdminSettingsTab), this is the render-side guard.
        <p className="truncate bg-[#161a1d] px-4 py-2 text-center text-xs font-semibold tracking-wide text-white dark:bg-black dark:text-[#f0f2ed]">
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
        site={site}
      />
      <main className="flex-1">
        <Hero t={t} lang={lang} site={site} />
        <TrustStrip t={t} lang={lang} freeMin={effectiveFreeMin(site)} />
        <HomeSections t={t} lang={lang} site={site} />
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
  site,
}: {
  t: Record<string, string>;
  lang: Lang;
  setLang: (l: Lang) => void;
  mobileNav: boolean;
  setMobileNav: (v: boolean) => void;
  dark: boolean;
  toggleTheme: () => void;
  site: SiteSettings;
}) {
  // Mega menu — FabriLife style, rebuilt to the reference screenshot
  // (Jaber, 2026-11-29): a wide white panel under the nav with three
  // plain text-link columns (accent-colour caps headings), a vertical
  // divider, NEW ARRIVALS thumbnails (2x2) on the right, and a "View All"
  // link at the bottom left under a divider line. The columns list
  // CATEGORY links (like FabriLife's Half Sleeve T-shirt / Polo T-shirt
  // lists), not product names — ours are the real categories of the
  // products in each group, so they fill out as she adds products.
  // One shared panel serves Shop AND the audience items (Men / Women /
  // Teens / Kids): hovering any of them opens the panel with that item's
  // columns; the panel content is derived from the product data.
  // HOVER ONLY (Jaber): moving the mouse over "Shop" opens the menu;
  // there is NO arrow/chevron next to Shop. CLICKING "Shop" itself goes
  // to the shop page (Vercel #/shop) — it does not toggle the menu.
  // The menu closes 150ms after the mouse leaves the nav + panel zone
  // (Nielsen Norman hover-delay rule), on Escape, or on outside click.
  // Touch devices use the mobile nav instead (tap Shop there expands
  // the same content inline).
  const [menuOpen, setMenuOpen] = useState<'shop' | TopAudience | null>(null);
  const [mobileCat, setMobileCat] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setMenuOpen(null), 150);
  };
  const openMenu = (kind: 'shop' | TopAudience) => {
    cancelClose();
    setMenuOpen(kind);
  };

  // FabriLife-style panel content — CATEGORY links, not product names
  // (Jaber, 2026-11-29, from the FabriLife mega-menu screenshot). The
  // columns are derived from the product data, so they fill out as she
  // adds products — nothing invented. One shared panel serves Shop AND
  // the audience items (Men / Women / Teens / Kids): hovering any of
  // them opens the panel with that item's columns.
  type MegaLink = { href: string; label: string };
  type MegaColumn = { key: string; heading: string; links: MegaLink[] };
  const groupHeading = (g: string) =>
    g === 'topwear'
      ? t.megaTopwear
      : g === 'bottomwear'
        ? t.megaBottomwear
        : g === 'traditional'
          ? t.megaTraditional
          : g;
  const categoryLink = (p: Product): MegaLink => ({
    // The shop reads #/shop/category/<name> (its parseHash); until the
    // shop restore lands, this degrades to the plain shop listing.
    href: vercelShopCategory(p.category),
    label: lang === 'bn' ? p.categoryBn : p.category,
  });
  const distinctCategoryLinks = (ps: Product[]): MegaLink[] => {
    const seen = new Set<string>();
    const links: MegaLink[] = [];
    for (const p of ps) {
      if (seen.has(p.category)) continue;
      seen.add(p.category);
      links.push(categoryLink(p));
    }
    return links;
  };
  // Columns for a set of products: one column per group present, listing
  // that group's DISTINCT categories (a category appears once even if
  // several products share it).
  const groupColumns = (ps: Product[]): MegaColumn[] => {
    const byGroup = new Map<string, Product[]>();
    for (const p of ps) {
      const list = byGroup.get(p.group) ?? [];
      list.push(p);
      byGroup.set(p.group, list);
    }
    const ordered = [
      ...GROUP_ORDER.filter((g) => byGroup.has(g)),
      ...[...byGroup.keys()].filter((g) => !GROUP_ORDER.includes(g)),
    ];
    return ordered.map((g) => ({
      key: g,
      heading: groupHeading(g),
      links: distinctCategoryLinks(byGroup.get(g)!),
    }));
  };
  // Columns for Teens / Kids: one column per sub-audience (Teen Boys /
  // Teen Girls, Boys / Girls) listing that sub-audience's categories;
  // products tagged directly with the top audience get their own column.
  // Teens is never nested inside Kids — each has its own columns.
  const subColumns = (aud: 'teens' | 'kids', ps: Product[]): MegaColumn[] => {
    const subs: { key: string; audience: string; heading: string }[] =
      aud === 'teens'
        ? [
            { key: 'teens-boys', audience: 'teens-boys', heading: t.audTeenBoys },
            { key: 'teens-girls', audience: 'teens-girls', heading: t.audTeenGirls },
          ]
        : [
            { key: 'kids-boys', audience: 'kids-boys', heading: t.audBoys },
            { key: 'kids-girls', audience: 'kids-girls', heading: t.audGirls },
          ];
    const cols: MegaColumn[] = [];
    for (const s of subs) {
      const sub = ps.filter((p) => p.audience === s.audience);
      if (sub.length === 0) continue;
      cols.push({ key: s.key, heading: s.heading, links: distinctCategoryLinks(sub) });
    }
    const direct = ps.filter((p) => p.audience === aud);
    if (direct.length > 0) {
      cols.push({
        key: aud,
        heading: aud === 'teens' ? t.audTeens : t.audKids,
        links: distinctCategoryLinks(direct),
      });
    }
    return cols;
  };
  const audLabel = (aud: TopAudience) =>
    aud === 'men' ? t.audMen : aud === 'women' ? t.audWomen : aud === 'teens' ? t.audTeens : t.audKids;
  // The menu works off the VISIBLE list (mode-exclusive: demos while
  // Developer Mode is ON, real products while OFF). Demos share the
  // real categories and carry no audience, so the columns and the
  // audience items are unchanged by them — only New Arrivals grows,
  // and it is CAPPED AT 4 (2x2) so the panel never grows to 10 thumbs.
  const allProducts = visibleProducts(site);
  const newArrivals = allProducts.filter((p) => p.badge === 'new').slice(0, 4);
  // The panel for whatever is open right now (null = closed).
  const panel =
    menuOpen === null
      ? null
      : menuOpen === 'shop'
        ? {
            columns: groupColumns(allProducts),
            newArrivals,
            viewAllHref: vercelShop(),
            viewAllLabel: t.viewAll,
          }
        : {
            columns:
              menuOpen === 'men' || menuOpen === 'women'
                ? groupColumns(productsOfAudience(allProducts, menuOpen))
                : subColumns(menuOpen, productsOfAudience(allProducts, menuOpen)),
            newArrivals: productsOfAudience(allProducts, menuOpen)
              .filter((p) => p.badge === 'new')
              .slice(0, 4),
            viewAllHref: vercelShopAudience(menuOpen),
            viewAllLabel: `${t.viewAll} ${audLabel(menuOpen)}`,
          };
  useEffect(() => {
    if (menuOpen === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(null);
    };
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMenuOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [menuOpen]);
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
      <div className="mx-auto flex h-14 max-w-[1060px] items-center justify-between gap-1 px-3 sm:gap-8 sm:px-6">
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
          {/* Real logo image, always one line (G-P2-3): the wordmark never
              wraps and never shrinks — h-4 on small phones so the header
              controls still fit at ~320px; the controls shrink instead. */}
          <img src={dark ? WORDMARK_DARK : WORDMARK} alt="Neyli Life" className="h-4 w-auto shrink-0 sm:h-7" />
        </a>

        <nav className="hidden items-center gap-2 text-sm font-medium text-[#4a5159] dark:text-[#c9cdc4] md:flex" aria-label="Main">
          <a href="/" className={pillLink}>
            {t.home}
          </a>
          {/* Shop — HOVER opens the mega menu (no chevron, Jaber);
              CLICKING Shop goes to the shop page. The panel lives below. */}
          <div onMouseEnter={() => openMenu('shop')} onMouseLeave={scheduleClose}>
            <a
              href={vercelShop()}
              aria-haspopup="true"
              aria-expanded={menuOpen === 'shop'}
              className={`inline-flex cursor-pointer items-center gap-1 ${pillLink} ${
                menuOpen === 'shop' ? 'bg-[#eff2f5] text-[#161a1d] dark:bg-[#26292e] dark:text-[#f0f2ed]' : ''
              }`}
            >
              {t.shop}
            </a>
          </div>
          {/* Audience nav — Men / Women / Teens / Kids, DATA-DRIVEN:
              an item appears only when at least one product carries that
              audience (see presentAudiences). Hovering opens the SAME
              shared mega panel as Shop, with that audience's columns;
              clicking the label goes to that audience's shop page. */}
          {presentAudiences(allProducts).map((aud) => (
            <div key={aud} onMouseEnter={() => openMenu(aud)} onMouseLeave={scheduleClose}>
              <a
                href={vercelShopAudience(aud)}
                aria-haspopup="true"
                aria-expanded={menuOpen === aud}
                className={`inline-flex cursor-pointer items-center gap-1 ${pillLink} ${
                  menuOpen === aud ? 'bg-[#eff2f5] text-[#161a1d] dark:bg-[#26292e] dark:text-[#f0f2ed]' : ''
                }`}
              >
                {audLabel(aud)}
              </a>
            </div>
          ))}
          <a href="#contact" className={pillLink}>
            {t.contact}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex h-9 shrink-0 items-center gap-0.5 rounded-md border border-[#dfe3e8] bg-[#f4f5f2] p-0.5 text-[10px] font-medium dark:border-[#2e3237] dark:bg-[#161a1d] sm:h-10 sm:text-[11px]"
          >
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`h-7 cursor-pointer whitespace-nowrap rounded border px-2 transition-colors sm:h-8 sm:px-2.5 ${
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
              className={`h-7 cursor-pointer whitespace-nowrap rounded border px-2 transition-colors sm:h-8 sm:px-2.5 ${
                lang === 'en'
                  ? 'border-transparent bg-[#0c63e5] font-semibold text-white'
                  : 'border-transparent text-[#4a5159] hover:bg-white hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]'
              }`}
            >
              <span className="sm:hidden">EN</span>
              <span className="hidden sm:inline">English</span>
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
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#dfe3e8] bg-[#ffffff] text-[#161a1d] transition-colors hover:bg-[#eff2f5] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:text-[#f0f2ed] dark:hover:bg-[#26292e] sm:h-10 sm:w-10"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileNav(!mobileNav)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#dfe3e8] bg-[#ffffff] text-[#161a1d] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:text-[#f0f2ed] sm:h-10 sm:w-10 md:hidden"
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
      {panel !== null && (
        <div
          className="absolute left-1/2 top-full hidden w-[min(980px,calc(100vw-2rem))] -translate-x-1/2 rounded-b-lg border border-[#dfe3e8] bg-white shadow-[0_24px_50px_rgba(11,42,74,0.14)] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:shadow-[0_24px_50px_rgba(0,0,0,0.5)] md:block"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="px-6 py-6">
            <div className="flex gap-8">
              {/* Left: text-link columns — CATEGORY links (FabriLife
                  pattern), derived from the product data. */}
              <div className="flex flex-1 gap-10">
                {panel.columns.map((g) => (
                  <div key={g.key} className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ea580c] dark:text-[#f97316]">
                      {g.heading}
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {g.links.map((l) => (
                        <li key={l.href}>
                          <a
                            href={l.href}
                            className="text-sm text-[#3d444a] transition-colors hover:text-[#056dc4] dark:text-[#c9cdc4] dark:hover:text-[#0c96fe]"
                          >
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {/* Vertical divider + NEW ARRIVALS, 2x2 photo grid — only
                  when this panel has new products. */}
              {panel.newArrivals.length > 0 && (
                <>
              <div aria-hidden="true" className="w-px shrink-0 self-stretch bg-[#dfe3e8] dark:bg-[#2e3237]" />
              <div className="w-[296px] shrink-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ea580c] dark:text-[#f97316]">
                  {t.megaNewArrivals}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {panel.newArrivals.map((p) => (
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
                </>
              )}
            </div>
            {/* Bottom bar: "View All" at the bottom left, under a divider
                line (FabriLife pattern) — "View All Men" etc. on audience
                panels. */}
            <div className="mt-5 border-t border-[#dfe3e8] pt-4 dark:border-[#2e3237]">
              <a
                href={panel.viewAllHref}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#ea580c] transition-colors hover:text-[#c2410c] dark:text-[#f97316] dark:hover:text-[#fb923c]"
              >
                {panel.viewAllLabel} <ChevronRight size={14} />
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
            {/* Mobile: tapping the "Shop" label navigates straight to the
                Vercel shop (same as desktop); only the chevron expands
                the category list inline. The old whole-row button only
                expanded and never navigated, so the first tap on mobile
                went nowhere — the likely cause of "links don't take me
                to the shop". */}
            <div className="flex h-11 items-center justify-between rounded-md border border-transparent px-3 text-sm font-medium text-[#3d444a] transition-colors hover:bg-[#eff2f5] hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]">
              <a
                href={vercelShop()}
                onClick={() => setMobileNav(false)}
                className="flex flex-1 items-center self-stretch"
              >
                {t.shop}
              </a>
              <button
                type="button"
                onClick={() => setMobileCat((v) => !v)}
                aria-expanded={mobileCat}
                aria-label={t.shop}
                className="-mr-2 flex h-11 w-8 cursor-pointer items-center justify-center"
              >
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${mobileCat ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
            {mobileCat && (
              <div className="mb-1 ml-3 space-y-4 border-l-2 border-[#dfe3e8] pl-3 dark:border-[#2e3237]">
                {groupColumns(allProducts).map((g) => (
                  <div key={g.key}>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ea580c] dark:text-[#f97316]">
                      {g.heading}
                    </p>
                    <div className="mt-2 flex flex-col gap-1">
                      {g.links.map((l) => (
                        <a
                          key={l.href}
                          href={l.href}
                          onClick={() => setMobileNav(false)}
                          className="rounded-md px-2 py-2 text-sm font-medium text-[#3d444a] transition-colors hover:bg-[#eff2f5] hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]"
                        >
                          {l.label}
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
                  href={vercelShop()}
                  onClick={() => setMobileNav(false)}
                  className="inline-flex items-center gap-1 px-2 py-2 text-xs font-semibold text-[#ea580c] dark:text-[#f97316]"
                >
                  {t.viewAll} <ChevronRight size={14} />
                </a>
              </div>
            )}
            {/* Audience links on mobile — plain links, no hover on touch.
                Only audiences that have products appear (data-driven). */}
            {presentAudiences(allProducts).map((aud) => (
              <a
                key={aud}
                href={vercelShopAudience(aud)}
                onClick={() => setMobileNav(false)}
                className="flex h-11 items-center rounded-md border border-transparent px-3 text-sm font-medium text-[#3d444a] transition-colors hover:bg-[#eff2f5] hover:text-[#161a1d] dark:text-[#c9cdc4] dark:hover:bg-[#26292e] dark:hover:text-[#f0f2ed]"
              >
                {aud === 'men' ? t.audMen : aud === 'women' ? t.audWomen : aud === 'teens' ? t.audTeens : t.audKids}
              </a>
            ))}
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
  // HERO IMAGE PRIORITY: (1) the URL Jaber uploads in admin Settings
  // (সাইট ডিজাইন → হিরোর বড় ছবি, Cloudinary) — her own image ALWAYS
  // wins; (2) the demo hero banner (DEMO_HERO_BANNER, bundled with the
  // demo catalogue) while Developer Mode is ON, so the page looks
  // finished before she sets her own image; (3) the plain navy brand
  // block when Developer Mode is OFF and no image is set — never a
  // broken image.
  // The button label comes from Settings too. Both buttons open Vercel.
  const heroImg = site.heroImageUrl || (site.developerMode ? DEMO_HERO_BANNER : '');
  const button = lang === 'bn' ? site.heroButtonBn : site.heroButtonEn;
  return (
    <section className="relative">
      {/* The whole hero image is a link to the shop (Jaber): tapping the big
          photo must take the customer where they can buy — the shop listing,
          from where one tap opens any product's purchase form. The hero is
          not one specific product, so it cannot point at a single form. */}
      <a href={vercelShop()} aria-label={t.shop} className="block">
        {heroImg ? (
          <img
            src={heroImg}
            alt="Neyli Life"
            width={2736}
            height={912}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            // Mobile hero is shorter (P2-9): ~38vh / 240px min under
            // 640px, so the image is far less cropped on phones.
            // Desktop hero unchanged.
            className="h-[38vh] min-h-[240px] w-full object-cover sm:h-[66vh] sm:min-h-[380px]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-[38vh] min-h-[240px] w-full bg-[#0b2a4a] sm:h-[66vh] sm:min-h-[380px]"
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
          href={vercelShop()}
          className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#161a1d]/90 px-5 text-xs font-semibold tracking-[0.12em] text-white backdrop-blur transition-colors hover:bg-[#161a1d] dark:bg-black/85 dark:hover:bg-black"
        >
          {button}
        </a>
        <a
          href={withPreviewUrl(VERCEL_URL)}
          className="inline-flex min-h-9 items-center justify-center rounded-full bg-white/90 px-5 text-xs font-semibold tracking-[0.12em] text-[#161a1d] backdrop-blur transition-colors hover:bg-white dark:bg-[#f0f2ed]/90 dark:text-[#161a1d] dark:hover:bg-[#f0f2ed]"
        >
          {t.viewCollection}
        </a>
      </div>
    </section>
  );
}

/* Free-delivery threshold from admin Settings (G-P2-2), with the 1300
   constant as fallback — freeDeliveryMin is being added to SiteSettings
   by the fix coordinator, so this works before and after it lands. */
function effectiveFreeMin(site: SiteSettings): number {
  const v = (site as unknown as { freeDeliveryMin?: number }).freeDeliveryMin;
  return typeof v === 'number' && v > 0 ? v : FREE_DELIVERY_MIN;
}

/* Slim, quiet trust strip — one row, small icons, no cards. */
function TrustStrip({ t, lang, freeMin }: { t: Record<string, string>; lang: Lang; freeMin: number }) {
  const items = [
    { icon: Banknote, label: t.trustCod },
    { icon: Truck, label: t.trustDelivery },
    { icon: ShieldCheck, label: t.trustFabric },
    // Free-delivery micro-line. The threshold comes from admin Settings
    // (effectiveFreeMin), with FREE_DELIVERY_MIN as fallback.
    {
      icon: Package,
      label:
        lang === 'bn'
          ? `${formatTaka(freeMin)}-র উপরে ফ্রি ডেলিভারি`
          : `Free delivery over ${formatTaka(freeMin)}`,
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
   — the live link (admin products → gateway) is a planned next phase.
   v6.5 (demo catalogue, superseded 2026-11-30 by Developer Mode):
   sections are now determined by the VISIBLE products only —
   MODE-EXCLUSIVE: demos while Developer Mode is ON, real products
   while OFF. New Arrivals: up to 10 thumbs, no hero. Hero sections:
   hero + up to 6 thumbs. The section hero is the first visible
   featured product, else the first visible product — a demo in dev
   mode, real in live mode. */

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

function buildHomeSections(t: Record<string, string>, lang: Lang, site: SiteSettings): HomeSection[] {
  const sections: HomeSection[] = [];

  // MODE-EXCLUSIVE (Jaber, 2026-11-30): sections derive from the
  // VISIBLE products only — demos while Developer Mode is ON, real
  // products while OFF. No real/demo split here anymore: in dev ON the
  // demos ARE the catalogue; in dev OFF they are hidden and sections
  // come from real products only. Zero visible products → zero
  // sections (the gateway's honest empty state: a group with no
  // products renders nothing).
  const visible = visibleProducts(site);

  // 1) New Arrivals — the NEW-badge products. No hero here: just the
  // thumbs, two lines, capped at 10 total.
  const newArrivals = visible.filter((p) => p.badge === 'new').slice(0, 10);
  if (newArrivals.length > 0) {
    sections.push({ key: 'new', eyebrow: 'NEW', title: t.megaNewArrivals, products: newArrivals, hero: false });
  }

  // 2) Featured — the products flagged featured.
  const featured = visible.filter((p) => p.featured);
  if (featured.length > 0) {
    sections.push({
      key: 'featured',
      eyebrow: t.featuredLabel,
      title: t.featured,
      sub: t.featuredSub,
      products: featured,
      hero: true,
    });
  }

  // 3) One section per visible product group, in GROUP_ORDER, then any
  // new group in the order it first appears in the data. Zero visible
  // products → no section.
  const byGroup = new Map<string, Product[]>();
  for (const p of visible) {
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

  // 4) One section per top-level audience that has products (Men / Women /
  // Teens / Kids) — appears automatically when the audience's first
  // product is added; an audience with no products renders NOTHING.
  // Teens is its own section, never inside Kids.
  for (const aud of presentAudiences(visible)) {
    const ps = productsOfAudience(visible, aud);
    if (ps.length === 0) continue;
    sections.push({
      key: `audience-${aud}`,
      eyebrow: aud === 'men' ? 'MEN' : aud === 'women' ? 'WOMEN' : aud === 'teens' ? 'TEENS' : 'KIDS',
      title:
        aud === 'men' ? t.audMen : aud === 'women' ? t.audWomen : aud === 'teens' ? t.audTeens : t.audKids,
      products: ps,
      hero: true,
    });
  }
  return sections;
}

function HomeSections({ t, lang, site }: { t: Record<string, string>; lang: Lang; site: SiteSettings }) {
  const sections = buildHomeSections(t, lang, site);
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
  // Hero card = the section's first VISIBLE product carrying the
  // featured flag; if a section has no featured product, its first
  // visible product (Jaber, 2026-11-29). Mode-exclusive: in dev mode
  // that hero is a demo, in live mode it is real — the hero always
  // comes from the visible list, never from a hidden product.
  // The hero is TAKEN FROM the products — never a separate/uploaded
  // image — and it never also appears in the thumbs. A 1-product
  // section is just its hero. Thumbs are capped so a filled section
  // stays at the v6.4 geometry: hero + up to 6 thumbs, New Arrivals
  // up to 10 thumbs (already capped when the section was built).
  const hero = section.products.find((p) => p.featured) ?? section.products[0];
  const thumbs = (
    section.hero ? section.products.filter((p) => p.slug !== hero.slug) : section.products
  ).slice(0, section.hero ? 6 : 10);
  // View More / section-name link (P1-3): a group section opens its whole
  // group page on the shop, an audience section its audience page;
  // New Arrivals / Featured open their own group pages too, so every
  // section product is reachable — not just the first category (P2-10).
  const sectionShopLink =
    section.key === 'new'
      ? vercelShopGroup('new')
      : section.key === 'featured'
        ? vercelShopGroup('featured')
        : section.key.startsWith('group-')
          ? vercelShopGroup(section.key.slice('group-'.length))
          : section.key.startsWith('audience-')
            ? vercelShopAudience(section.key.slice('audience-'.length))
            : vercelShop();
  return (
    <section className="mx-auto max-w-[1060px] px-4 py-3 sm:px-6 md:py-4">
      {/* Thin eyebrow label only (Jaber, 2026-11-29: the thin TOPWEAR /
          BOTTOMWEAR line is beautiful — keep it, sitting in the gap).
          The big section title moved ONTO the hero image (bottom,
          small, light — FabriLife screenshot); a section with no hero
          keeps its name here, small. */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ea580c] dark:text-[#f97316]">
            {section.eyebrow}
          </p>
          {!section.hero && (
            <h2 className="mt-1 text-base font-semibold text-[#161a1d] dark:text-[#f0f2ed]">
              <a href={sectionShopLink} className="transition-colors hover:text-[#056dc4] dark:hover:text-[#0c96fe]">
                {section.title}
              </a>
            </h2>
          )}
        </div>
      </div>
      {/* 5-column grid (Jaber, from her screenshots): the big hero takes 2
          columns × 2 rows (= 4 small thumbs); beside it, 3 columns of small
          square thumbs. New Arrivals has no hero — just the thumbs.
          Geometry (Jaber, 2026-11-29 — the blank strip under the hero):
          the hero is square at 2 cols + 1 gap wide, so two thumb rows
          equal it EXACTLY only when the thumbs carry no bottom padding
          and the row gap equals the column gap: gap-y-4 (16px) + pb-0.
          The price pill sits inside the photo now (P3-33), so it hangs
          below nothing. View More sits in the flow under the grid. */}
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
        {/* Big hero card: the section's featured product's photo, shown
            big and SQUARE. No product name and no price on it — only the
            SECTION name, small and light at the bottom-left (Jaber,
            2026-11-29, FabriLife screenshot). Spans 2 rows. The wrapper
            is the grid item (relative) so the section name can sit on
            the hero image, bottom-left. */}
        {section.hero && (
        <div className="relative col-span-2 lg:row-span-2">
          {/* Clean hero image: the photo is the section's featured
              product, square on every screen, full photo visible, never
              cropped. NEW badge stays — that is not a name or a price.
              Clicking the photo goes to that product's page; the section
              name at the bottom-left is its own link to the shop. */}
          <a
            href={vercelProduct(hero.slug)}
            className="group relative block overflow-hidden rounded-md border border-[#dfe3e8] bg-[#ffffff] shadow-sm transition-all duration-200 group-hover:border-[#0c63e5] group-hover:shadow-[0_12px_28px_rgba(11,42,74,0.14)] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:group-hover:border-[#0c96fe] dark:group-hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
          >
            <img
              src={hero.image}
              alt={lang === 'bn' ? hero.nameBn : hero.name}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full bg-[#f4f5f2] object-contain transition-transform duration-300 group-hover:scale-[1.04] dark:bg-[#26292e]"
            />
            {hero.badge === 'new' && (
              <span className="absolute left-2 top-2 rounded-full bg-[#0b2a4a] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                {t.newBadge}
              </span>
            )}
            {/* Bottom fade so the section name reads on any photo. */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
          </a>
          {/* Section name ON the hero image — bottom-left, small and
              light (Jaber, 2026-11-29). Tapping it opens the shop. */}
          <a
            href={sectionShopLink}
            className="absolute bottom-3 left-3 z-10 max-w-[85%] truncate text-sm font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] transition-opacity hover:opacity-85 sm:text-base"
          >
            {section.title}
          </a>
        </div>
        )}
        {thumbs.map((p) => (
          <ProductCard key={p.id} lang={lang} product={p} />
        ))}
      </div>
      {/* View More — in the normal flow under the grid, right-aligned
          (P3-4): the old -bottom-12 absolute button hung 48px below the
          last card and protruded into the next section. */}
      <div className="mt-4 flex justify-end">
        <a
          href={sectionShopLink}
          className="inline-flex items-center gap-1 rounded-md border border-[#dfe3e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#161a1d] shadow-md transition-colors hover:border-[#0c63e5] hover:text-[#056dc4] dark:border-[#2e3237] dark:bg-[#1d1f24] dark:text-[#f0f2ed] dark:hover:border-[#0c96fe] dark:hover:text-[#0c96fe]"
        >
          {t.viewMore} <ChevronRight size={15} />
        </a>
      </div>
    </section>
  );
}

/* Small square thumb (Jaber, from her screenshots): a clean square photo,
   whole card is a link, NO name and NO badges on the card — only the price
   pill, sitting INSIDE the photo at the bottom (P3-33: the same placement
   as the shop — the old pill straddled the bottom edge and hung 12px
   below the photo, overlapping the next row). The photo is never cropped
   (object-contain); the name lives on the product page. When a product
   really has a discountPrice, the pill shows the sale price +
   strikethrough old price — no discount invented. */
function ProductCard({ lang, product }: { lang: Lang; product: Product }) {
  const onSale = product.discountPrice != null && product.discountPrice < product.price;
  return (
    <a
      href={vercelProduct(product.slug)}
      className="group block transition-transform duration-200 hover:-translate-y-1"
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
        {/* Price pill — small and compact (Jaber, 2026-11-29: the old pill
            was too big): centred, INSIDE the photo at the bottom (P3-33,
            shop placement) — no longer straddling the edge. */}
        <span className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-baseline gap-1 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs font-bold tabular-nums text-[#161a1d] shadow-[0_1px_6px_rgba(0,0,0,0.15)] dark:bg-[#26292e] dark:text-[#f0f2ed]">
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
     policy/track links point at the SHOP on Vercel (#/track-order,
     #/policy/<slug>) — the old Render links 302'd to /secure-admin
     (Render is admin-only), so every footer link landed on staff
     sign-in (fixed 2026-11-29).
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
            {/* Real link only: shop on Vercel. Track order + policies live
                in the Help column, so all four columns weigh the same. */}
            <nav className="mt-5 space-y-2.5">
              <a href={vercelShop()} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.shop}
              </a>
            </nav>
            {/* Customer Service lives here now (was column 2): brand +
                contact together, so column 1 is not the lightest one. */}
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
                  {/* WhatsApp mark, OUTLINE ONLY (Jaber, 2026-11-29: the
                      lucide MessageCircle bubble was ugly/generic). The real
                      WhatsApp shape — speech bubble with tail + phone
                      handset — drawn as a stroke (fill none, stroke
                      currentColor, width 2, round joins) so it matches the
                      Phone/Mail lucide outline icons exactly: same h-4 w-4,
                      same colour. No filled logo, no green. Geometry is the
                      canonical WhatsApp mark (simple-icons path, verified):
                      the outer bubble contour + the handset, as two stroked
                      paths. The full filled path is NOT stroked as-is —
                      it would double-stroke the bubble ring. */}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path d="M20.463 3.488A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347Z" />
                  </svg>
                  <span>{t.footerWhatsappUs}</span>
                </a>
                <p className="text-xs leading-relaxed text-[#f0f2ed]/70">{site.shopAddress}</p>
              </div>
            </div>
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
            <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#f0f2ed]/60">
              {/* Each phrase stays whole (live check, 2026-11-29): the line
                  used to break mid-phrase and leave "ডেলিভারি" alone on
                  the second line — now it breaks only at the "·". */}
              <span className="whitespace-nowrap">{t.trustDelivery}</span>
              {' · '}
              {/* Delivery charges from admin Settings (P2-13) + the free-
                  delivery threshold (G-P2-2). Each phrase stays whole. */}
              <span className="whitespace-nowrap">
                {lang === 'bn'
                  ? `ঢাকায় ${formatTaka(site.deliveryChargeInside)} · বাইরে ${formatTaka(site.deliveryChargeOutside)}`
                  : `${formatTaka(site.deliveryChargeInside)} in Dhaka · ${formatTaka(site.deliveryChargeOutside)} outside`}
              </span>
              {' · '}
              <span className="whitespace-nowrap">
                {lang === 'bn'
                  ? `${formatTaka(effectiveFreeMin(site))}-র উপরে ফ্রি ডেলিভারি`
                  : `Free delivery over ${formatTaka(effectiveFreeMin(site))}`}
              </span>
            </p>
          </div>

          {/* Col 3: follow us — round icons — + payment methods */}
          <div>
            <h3 className="text-base font-medium">{t.footerFollow}</h3>
            {/* Follow Us — Facebook, Instagram, TikTok, YouTube, X, Threads.
                The URLs come from admin Settings (siteSettings); EVERY icon
                shows ONLY when a real URL is set there — never a guessed
                handle and never an empty href (Batch A/B removed the
                hardcoded fallbacks, so an unset URL renders no icon). */}
            <div className="mt-4 flex flex-wrap gap-3">
              {site.facebookUrl && (
                <a
                  href={site.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                  <Facebook className="h-5 w-5 text-[#f0f2ed]/70" />
                </a>
              )}
              {site.instagramUrl && (
                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                  <Instagram className="h-5 w-5 text-[#f0f2ed]/70" />
                </a>
              )}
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
              {site.twitterUrl && (
                <a
                  href={site.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                  {/* X brand mark (simple-icons path); lucide has no X logo. */}
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-5 w-5 text-[#f0f2ed]/70"
                  >
                    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                  </svg>
                </a>
              )}
              {site.threadsUrl && (
                <a
                  href={site.threadsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Threads"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                  {/* Threads — lucide AtSign (@); lucide has no Threads mark. */}
                  <AtSign className="h-5 w-5 text-[#f0f2ed]/70" />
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
              here, as in her project's 4th column. Track order + policies
              live on the SHOP (Vercel hash routes): the old Render links
              302'd to /secure-admin (Render is admin-only), so every
              footer link landed on staff sign-in. */}
          <div>
            <h3 className="text-base font-medium">{t.footerHelp}</h3>
            <nav className="mt-4 space-y-2.5">
              <a href={vercelPage('track-order')} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerTrackOrder}
              </a>
              <a href={vercelPage('policy/shipping')} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerShippingPolicy}
              </a>
              <a href={vercelPage('policy/returns')} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerReturnsPolicy}
              </a>
              <a href={vercelPage('policy/privacy')} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
                {t.footerPrivacyPolicy}
              </a>
              <a href={vercelPage('policy/contact')} className="block text-sm text-[#f0f2ed]/70 transition-colors hover:text-[#f97316]">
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
