/** Cloudflare's published Turnstile test keys and the answers its siteverify API gave to them on 30 December 2026. */
export const SITE_KEYS = {
  pass: '1x00000000000000000000AA',
  fail: '2x00000000000000000000AB',
  click: '3x00000000000000000000FF',
  hiddenPass: '1x00000000000000000000BB',
  hiddenFail: '2x00000000000000000000BB',
} as const;
export const SECRETS = {
  pass: '1x0000000000000000000000000000000AA',
  fail: '2x0000000000000000000000000000000AA',
  spent: '3x0000000000000000000000000000000AA',
} as const;

export interface Case {
  id: string;
  label: string;
  site: string;
  hiddenSite?: string;
  secret: string;
  browser: string;
  /** null: no token, so there is nothing to send. */
  answer: string | null;
  server: string;
}

const PASSED = `{
  "success": true,
  "error-codes": [],
  "challenge_ts": "2026-12-30T05:32:43.983Z",
  "hostname": "example.com",
  "metadata": { "result_with_testing_key": true }
}`;
const failed = (code: string) => `{
  "success": false,
  "error-codes": ["${code}"],
  "messages": [],
  "metadata": { "result_with_testing_key": true }
}`;

export const CASES: Case[] = [
  {
    id: 'ok',
    label: 'Everything works',
    site: SITE_KEYS.pass,
    hiddenSite: SITE_KEYS.hiddenPass,
    secret: SECRETS.pass,
    browser: 'The widget passes and puts the dummy token in the form.',
    answer: PASSED,
    server: 'Your form is accepted.',
  },
  {
    id: 'widget',
    label: 'The widget fails',
    site: SITE_KEYS.fail,
    hiddenSite: SITE_KEYS.hiddenFail,
    secret: SECRETS.pass,
    browser: 'The widget shows an error and makes no token.',
    answer: null,
    server: 'Your server has to refuse the form because the token is missing.',
  },
  {
    id: 'server',
    label: 'The server says no',
    site: SITE_KEYS.pass,
    hiddenSite: SITE_KEYS.hiddenPass,
    secret: SECRETS.fail,
    browser: 'The widget passes, so the page looks fine.',
    answer: failed('invalid-input-response'),
    server: 'Your form has to show an error and offer a new try.',
  },
  {
    id: 'spent',
    label: 'The token was used before',
    site: SITE_KEYS.pass,
    hiddenSite: SITE_KEYS.hiddenPass,
    secret: SECRETS.spent,
    browser: 'The widget passes, as when a form is sent twice.',
    answer: failed('timeout-or-duplicate'),
    server: 'Your page has to reset the widget and get a fresh token.',
  },
  {
    id: 'click',
    label: 'The visitor must click',
    site: SITE_KEYS.click,
    secret: SECRETS.pass,
    browser: 'The widget waits for a click before it makes a token.',
    answer: PASSED,
    server: 'Your submit button should wait for the token.',
  },
];

export function envFile(item: Case, invisible: boolean): string {
  const site = invisible && item.hiddenSite ? item.hiddenSite : item.site;
  return `TURNSTILE_SITE_KEY=${site}\nTURNSTILE_SECRET_KEY=${item.secret}`;
}
