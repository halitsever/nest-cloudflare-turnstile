/** Monthly price of three captchas, from their public price pages on 30 December 2026. */
export interface Need {
  checks: number;
  widgets: number;
  hostnames: number;
}
export interface Cost {
  name: string;
  /** null: only sales can say. */
  usd: number | null;
  note: string;
}

const extra = (checks: number, free: number, rate: number) =>
  (Math.max(0, checks - free) / 1000) * rate;

/** Widgets needed on the free plan, 10 hostnames each. */
export const widgetsNeeded = (need: Need) =>
  Math.max(need.widgets, Math.ceil(need.hostnames / 10));

export function costs(need: Need): Cost[] {
  const widgets = widgetsNeeded(need);
  const fits = widgets <= 20;
  const { checks } = need;
  return [
    {
      name: 'Turnstile',
      usd: fits ? 0 : null,
      note: fits
        ? `Free plan, ${widgets} of 20 widgets used. The number of checks does not matter.`
        : `You need ${widgets} widgets and the free plan stops at 20. Enterprise has no public price.`,
    },
    {
      name: 'reCAPTCHA',
      usd: checks <= 10000 ? 0 : 8 + extra(checks, 100000, 1),
      note:
        checks <= 10000
          ? 'Inside the 10,000 free assessments a month per organization.'
          : checks <= 100000
            ? 'Flat fee from 10,001 to 100,000 assessments.'
            : '$8 for the first 100,000, then $1 per 1,000.',
    },
    {
      name: 'hCaptcha Pro',
      usd: 99 + extra(checks, 100000, 0.99),
      note:
        checks <= 100000
          ? 'Billed yearly, $139 when billed monthly. The Basic plan is free but shows most visitors a challenge.'
          : '$99 with 100,000 evaluations, billed yearly, then $0.99 per 1,000.',
    },
  ];
}
