export interface Need {
  /** Checks a month. */
  checks: number;
  hosting: 'any' | 'hosted' | 'own';
  free: boolean;
  noPuzzle: boolean;
  noCookies: boolean;
}

interface Option {
  name: string;
  url: string;
  own: boolean;
  puzzle: boolean;
  /** The vendor says in writing that it sets no cookies. */
  noCookies: boolean;
  how: string;
  /** Monthly price, or null when the vendor wants a sales call. */
  price: (checks: number) => string | null;
}

/** The first tier that covers the number of checks. */
const tiers =
  (...list: [number, string][]) =>
  (checks: number) =>
    list.find(([limit]) => checks <= limit)?.[1] ?? null;
const FREE = 'Free';
const OWN = 'Free, on your server';

/** Plans and prices read on the vendors' own pages on 2 January 2027. */
export const OPTIONS: Option[] = [
  {
    name: 'Cloudflare Turnstile',
    url: 'https://developers.cloudflare.com/turnstile/plans/',
    own: false,
    puzzle: false,
    noCookies: false,
    how: 'Browser checks in the background, sometimes a checkbox. Up to 20 widgets on the free plan.',
    price: () => FREE,
  },
  {
    name: 'Cap',
    url: 'https://trycap.dev/',
    own: true,
    puzzle: false,
    noCookies: true,
    how: 'Browser check plus a small computation. Comes as a Docker server with a dashboard.',
    price: () => OWN,
  },
  {
    name: 'ALTCHA widget',
    url: 'https://github.com/altcha-org/altcha',
    own: true,
    puzzle: false,
    noCookies: true,
    how: 'Proof of work. A widget and libraries that you wire into your own backend.',
    price: () => OWN,
  },
  {
    name: 'mosparo',
    url: 'https://mosparo.io/',
    own: true,
    puzzle: false,
    noCookies: true,
    how: 'Reads the form text and applies your spam rules. It stops spam messages, not scripted logins.',
    price: () => OWN,
  },
  {
    name: 'hCaptcha Basic',
    url: 'https://www.hcaptcha.com/pricing',
    own: false,
    puzzle: true,
    noCookies: false,
    how: 'Most visitors see an image challenge.',
    price: () => FREE,
  },
  {
    name: 'hCaptcha Pro',
    url: 'https://www.hcaptcha.com/pricing',
    own: false,
    puzzle: false,
    noCookies: false,
    how: 'Passive for 99.9% of visitors, by its own figure. 29% less when you pay by the year.',
    price: (checks) =>
      `$${Math.round(139 + Math.ceil(Math.max(0, checks - 100000) / 1000) * 0.99).toLocaleString('en-US')} a month`,
  },
  {
    name: 'Private Captcha',
    url: 'https://privatecaptcha.com/#pricing',
    own: false,
    puzzle: false,
    noCookies: true,
    how: 'Proof of work on EU servers. You may host it yourself only for non-commercial use.',
    price: tiers(
      [5000, '€9 a month, paid yearly'],
      [10000, '€19 a month, paid yearly'],
      [1000000, 'More than €19 a month'],
    ),
  },
  {
    name: 'Friendly Captcha',
    url: 'https://friendlycaptcha.com/signup/',
    own: false,
    puzzle: false,
    noCookies: true,
    how: 'Proof of work from a German company. Free up to 1,000 checks for non-commercial sites.',
    price: tiers(
      [1000, '€9 a month'],
      [5000, '€39 a month'],
      [50000, '€200 a month'],
    ),
  },
  {
    name: 'ALTCHA Cloud',
    url: 'https://altcha.org/pricing/',
    own: false,
    puzzle: false,
    noCookies: true,
    how: 'The same widget with a managed server in the EU.',
    price: tiers(
      [15000, '€47 a month'],
      [150000, '€137 a month'],
      [300000, '€187 a month'],
    ),
  },
];

export const matches = (need: Need) =>
  OPTIONS.filter(
    (o) =>
      (need.hosting === 'any' || o.own === (need.hosting === 'own')) &&
      !(need.noPuzzle && o.puzzle) &&
      !(need.noCookies && !o.noCookies) &&
      !(need.free && !o.price(need.checks)?.startsWith('Free')),
  ).map((o) => ({ ...o, cost: o.price(need.checks) ?? 'Ask sales' }));

const hash = async (text: string) =>
  new Uint8Array(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)),
  );
const same = (a: Uint8Array, b: Uint8Array) => a.every((x, i) => x === b[i]);

/**
 * Proof of work in its simplest form: the server hashes a salt with a secret
 * number, and the browser tries numbers from zero until the hash is the same.
 */
export async function solve(
  size: number,
  secret = Math.floor(Math.random() * size),
) {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('');
  const target = await hash(salt + secret);
  const start = performance.now();
  for (let from = 0; from < size; from += 1000) {
    const batch = await Promise.all(
      Array.from({ length: Math.min(1000, size - from) }, (_, i) =>
        hash(salt + (from + i)),
      ),
    );
    const at = batch.findIndex((h) => same(h, target));
    if (at >= 0) {
      const seconds = (performance.now() - start) / 1000;
      // The whole batch was hashed, so the speed counts all of it.
      return {
        answer: from + at,
        seconds,
        speed: (from + batch.length) / seconds,
      };
    }
  }
  throw new Error('No number matched');
}

/** Seconds as people say them. */
export const span = (s: number) =>
  s < 90
    ? `${s.toFixed(s < 1 ? 2 : s < 10 ? 1 : 0)} seconds`
    : s < 5400
      ? `${Math.round(s / 60)} minutes`
      : `${Math.round(s / 3600)} hours`;
