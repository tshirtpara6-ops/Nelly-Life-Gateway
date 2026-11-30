import cottonTeeWhite from '../assets/images/cotton_tee_white.jpg';
import linenShirtSky from '../assets/images/linen_shirt_sky.jpg';
import poloNavy from '../assets/images/polo_navy.jpg';
import chinosKhaki from '../assets/images/chinos_khaki.jpg';
import panjabiCream from '../assets/images/panjabi_cream.jpg';

export interface ProductColor {
  name: string;
  nameBn: string;
  image: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  nameBn: string;
  category: string;
  categoryBn: string;
  price: number;
  /* Optional sale price. When set (and lower than price) the card shows
     the sale price + strikethrough old price + % OFF badge. Leave unset
     unless a real discount exists — never invent a discount price. */
  discountPrice?: number;
  /* Optional card badge: 'new' shows a small NEW pill, 'sale' is used
     together with discountPrice. Leave unset for a plain card. */
  badge?: 'new' | 'sale';
  /* Featured flag — drives the Featured section on the home page
     (same meaning as the admin panel's Featured checkbox). */
  featured?: boolean;
  /* Demo product (Jaber, 2026-11-30): ALL currently existing content
     is demo — the 5 built-in products AND the demo fillers
     (data/demoProducts.ts). The word "demo" never appears on the
     storefront; it is code-only, used for the mode-exclusive filtering
     (developerMode in siteSettings.ts). */
  demo?: boolean;
  demoId?: string;
  /* Section group for the home page sections (data-driven): products are
     grouped by this field — 'topwear', 'bottomwear', 'traditional', or any
     future group (e.g. 'women', 'kids'). A group with no products renders
     no section at all. The section title for the three known groups comes
     from i18n; any other group uses the product's own category name. */
  group: string;
  /* Audience taxonomy (Jaber, 2026-11-29): which top-level nav audience
     this product belongs to — 'men' | 'women' | 'teens' | 'teens-boys' |
     'teens-girls' | 'kids' | 'kids-boys' | 'kids-girls'. Leave unset (no
     audience) for products that are not audience-specific. The top nav
     shows Men / Women / Teens / Kids ONLY for audiences that have at
     least one product; an audience with no products shows NOTHING —
     no nav item, no hover menu, no home section. Teens is always
     separate from Kids, never nested inside it. To make a new audience
     appear (e.g. Kids), give its first product an audience here (in the
     admin this will come from the product data once admin products feed
     the site) — no products are invented for these audiences. */
  audience?: '' | 'men' | 'women' | 'teens' | 'teens-boys' | 'teens-girls' | 'kids' | 'kids-boys' | 'kids-girls';
  fabric: string;
  fabricBn: string;
  detail: string;
  detailBn: string;
  image: string;
  gallery: string[];
  colors: ProductColor[];
  sizes: string[];
}

export const FACEBOOK_URL = 'https://www.facebook.com/neylilife';

/* Free-delivery threshold in taka — the BUILT-IN DEFAULT / fallback.
   The live value comes from admin Settings via SiteSettings.freeDeliveryMin
   (siteSettings.ts, sanitized with this same 1300 default); App.tsx must
   read site.freeDeliveryMin so a threshold change in admin reaches the
   gateway trust strip + footer. Change this ONE number to change the
   fallback everywhere — Jaber picks the final value. */
export const FREE_DELIVERY_MIN = 1300;

export const PRODUCTS: Product[] = [
  {
    id: 1,
    slug: 'premium-combed-cotton-tee',
    name: 'Premium Combed Cotton Tee',
    nameBn: 'প্রিমিয়াম কম্বড কটন টি',
    category: 'Essential Tee',
    categoryBn: 'এসেনশিয়াল টি',
    price: 1250,
    badge: 'new',
    featured: true,
    demo: true,
    demoId: 'premium-combed-cotton-tee',
    group: 'topwear',
    fabric: '100% Combed Cotton · 180 GSM',
    fabricBn: '১০০% কম্বড কটন · ১৮০ জিএসএম',
    detail:
      'Soft, breathable everyday tee in smooth combed cotton with a clean ribbed collar and a comfortable regular fit — made for Dhaka heat.',
    detailBn:
      'নরম, শ্বাস নেওয়া যায় এমন প্রতিদিনের টি — মসৃণ কম্বড কটন, পরিষ্কার রিবড কলার আর আরামদায়ক রেগুলার ফিট। ঢাকার গরমের জন্য বানানো।',
    image: cottonTeeWhite,
    gallery: [cottonTeeWhite],
    colors: [{ name: 'Classic White', nameBn: 'ক্লাসিক হোয়াইট', image: cottonTeeWhite }],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 2,
    slug: 'breathable-linen-casual-shirt',
    name: 'Breathable Linen Casual Shirt',
    nameBn: 'শ্বাস নেওয়া লিনেন ক্যাজুয়াল শার্ট',
    category: 'Casual Shirts',
    categoryBn: 'ক্যাজুয়াল শার্ট',
    price: 1850,
    badge: 'new',
    featured: true,
    demo: true,
    demoId: 'breathable-linen-casual-shirt',
    group: 'topwear',
    fabric: '100% Linen',
    fabricBn: '১০০% লিনেন',
    detail:
      'Airy pure linen shirt with a button-down collar and a relaxed fit that stays cool and fresh all day, even in humid weather.',
    detailBn:
      'হালকা খাঁটি লিনেন শার্ট — বাটন-ডাউন কলার আর রিলাক্সড ফিট, ভ্যাপসা গরমেও সারাদিন ঠান্ডা আর সতেজ লাগবে।',
    image: linenShirtSky,
    gallery: [linenShirtSky],
    colors: [{ name: 'Sky Blue', nameBn: 'আকাশি নীল', image: linenShirtSky }],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 3,
    slug: 'classic-pique-cotton-polo',
    name: 'Classic Pique Cotton Polo',
    nameBn: 'ক্লাসিক পিকে কটন পোলো',
    category: 'Knitwear',
    categoryBn: 'নিটওয়্যার',
    price: 1450,
    featured: true,
    demo: true,
    demoId: 'classic-pique-cotton-polo',
    group: 'topwear',
    fabric: '100% Pique Cotton · 220 GSM',
    fabricBn: '১০০% পিকে কটন · ২২০ জিএসএম',
    detail:
      'Smart everyday polo in breathable pique cotton with a neat collar, two-button placket and ribbed cuffs — office, outing or adda, it fits everywhere.',
    detailBn:
      'শ্বাস নেওয়া যায় এমন পিকে কটনে স্মার্ট প্রতিদিনের পোলো — পরিষ্কার কলার, দুই বোতামের প্ল্যাকেট আর রিবড কাফ। অফিস, ঘোরাঘুরি বা আড্ডা — সব জায়গায় মানাবে।',
    image: poloNavy,
    gallery: [poloNavy],
    colors: [{ name: 'Deep Navy', nameBn: 'গাঢ় নেভি', image: poloNavy }],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 4,
    slug: 'comfort-stretch-chinos',
    name: 'Comfort Stretch Chinos',
    nameBn: 'কমফোর্ট স্ট্রেচ চিনোস',
    category: 'Trousers',
    categoryBn: 'ট্রাউজার',
    price: 1950,
    demo: true,
    demoId: 'comfort-stretch-chinos',
    group: 'bottomwear',
    fabric: '97% Cotton / 3% Spandex',
    fabricBn: '৯৭% কটন / ৩% স্প্যানডেক্স',
    detail:
      'Everyday chinos in soft stretch cotton twill with a clean flat front, deep pockets and a tapered leg — comfortable from morning to night.',
    detailBn:
      'নরম স্ট্রেচ কটন টুইলে প্রতিদিনের চিনোস — পরিষ্কার ফ্ল্যাট ফ্রন্ট, গভীর পকেট আর টেপারড লেগ। সকাল থেকে রাত পর্যন্ত আরামদায়ক।',
    image: chinosKhaki,
    gallery: [chinosKhaki],
    colors: [{ name: 'Khaki', nameBn: 'খাকি', image: chinosKhaki }],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 5,
    slug: 'classic-cotton-panjabi',
    name: 'Classic Cotton Panjabi',
    nameBn: 'ক্লাসিক কটন পাঞ্জাবি',
    category: 'Panjabi',
    categoryBn: 'পাঞ্জাবি',
    price: 2450,
    demo: true,
    demoId: 'classic-cotton-panjabi',
    group: 'traditional',
    fabric: '100% Cotton',
    fabricBn: '১০০% কটন',
    detail:
      'Elegant everyday panjabi in soft breathable cotton with a mandarin collar, front button placket and side slits — for Jummah, Eid and family occasions.',
    detailBn:
      'নরম, শ্বাস নেওয়া যায় এমন কটনে মার্জিত প্রতিদিনের পাঞ্জাবি — ম্যান্ডারিন কলার, সামনের বোতামের প্ল্যাকেট আর সাইড স্লিট। জুম্মা, ঈদ আর পারিবারিক অনুষ্ঠানের জন্য।',
    image: panjabiCream,
    gallery: [panjabiCream],
    colors: [{ name: 'Cream', nameBn: 'ক্রিম', image: panjabiCream }],
    sizes: ['S', 'M', 'L', 'XL'],
  },
];

export const CATEGORIES = [...new Set(PRODUCTS.map((p) => p.category))];

/* Audience nav derivation — the top-level nav (Men / Women / Teens /
   Kids) is built from the product data, never hardcoded. A top-level
   audience appears only when at least one product carries it (or one of
   its sub-audiences, e.g. 'kids-boys' makes Kids appear). Order is fixed:
   Men, Women, Teens, Kids — Teens separate from Kids. */
export type TopAudience = 'men' | 'women' | 'teens' | 'kids';
export function presentAudiences(products: Product[]): TopAudience[] {
  const has = (pred: (p: Product) => boolean) => products.some(pred);
  const out: TopAudience[] = [];
  if (has((p) => p.audience === 'men')) out.push('men');
  if (has((p) => p.audience === 'women')) out.push('women');
  if (has((p) => p.audience === 'teens' || p.audience === 'teens-boys' || p.audience === 'teens-girls'))
    out.push('teens');
  if (has((p) => p.audience === 'kids' || p.audience === 'kids-boys' || p.audience === 'kids-girls'))
    out.push('kids');
  return out;
}

/** Products of one top-level audience (including its sub-audiences). */
export function productsOfAudience(products: Product[], audience: TopAudience): Product[] {
  if (audience === 'teens')
    return products.filter(
      (p) => p.audience === 'teens' || p.audience === 'teens-boys' || p.audience === 'teens-girls',
    );
  if (audience === 'kids')
    return products.filter(
      (p) => p.audience === 'kids' || p.audience === 'kids-boys' || p.audience === 'kids-girls',
    );
  return products.filter((p) => p.audience === audience);
}

export function formatTaka(n: number): string {
  return '৳' + n.toLocaleString('en-IN');
}
