export type Converted = { code: string; changes: string[]; todo: string[] };

const API = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const HOST =
  'https?:\\/\\/(?:www\\.)?(?:google\\.com|recaptcha\\.net)\\/recaptcha';
const KEY = 'YOUR_TURNSTILE_SITE_KEY';

function scriptUrl(query: string): string {
  const kept = query
    .replace(/^\?/, '')
    .split(/&amp;|&/)
    .filter((part) => /^onload=/.test(part) || part === 'render=explicit');
  return API + (kept.length ? `?${kept.join('&')}` : '');
}

/** Line numbers of the lines that match, for "look at line 3, 8". */
function lines(code: string, pattern: RegExp): string {
  const found = code
    .split('\n')
    .flatMap((line, i) => (pattern.test(line) ? [i + 1] : []));
  return `${found.length === 1 ? 'line' : 'lines'} ${found.join(', ')}`;
}

/** Rewrites reCAPTCHA names and addresses to Turnstile's and lists what is left to do by hand. */
export function convertRecaptcha(input: string): Converted {
  const changes: string[] = [];
  const todo: string[] = [];
  let code = input;
  const swap = (
    pattern: RegExp,
    to: string | ((...args: string[]) => string),
    text: string,
  ) => {
    const next = code.replace(pattern, to as string);
    if (next !== code) changes.push(text);
    code = next;
  };

  const v3 =
    /grecaptcha(?:\.enterprise)?\.execute\(\s*[^)\s]/.test(input) ||
    /api\.js\?(?:[^"'\s>]*&)?render=(?!explicit)/.test(input);
  const invisible = /data-size=["']invisible["']|size\s*:\s*["']invisible["']/;
  const wasInvisible = invisible.test(input);
  const onButton = /<(?:button|input)\b[^>]*\bg-recaptcha\b/.test(input);
  const hasLanguage = /api\.js\?[^"'\s>]*\bhl=/.test(input);

  swap(
    new RegExp(`${HOST}\\/(?:api|enterprise)\\.js(\\?[^"'\\s>]*)?`, 'g'),
    (_all, query) => scriptUrl(query ?? ''),
    'Script address',
  );
  swap(
    new RegExp(`${HOST}\\/api\\/siteverify`, 'g'),
    VERIFY,
    'Siteverify address',
  );
  swap(
    /g-recaptcha-response/g,
    'cf-turnstile-response',
    'Name of the token field',
  );
  swap(/\bg-recaptcha\b/g, 'cf-turnstile', 'Class of the widget');
  swap(
    /(data-sitekey=)(["'])(?![^"']*[{<$])[^"']*\2/g,
    `$1$2${KEY}$2`,
    'Site key in the HTML',
  );
  swap(
    /(\bsitekey["']?\s*:\s*)(["'])[^"']*\2/g,
    `$1$2${KEY}$2`,
    'Site key in the script',
  );
  swap(
    /\s+data-(?:size=["']invisible["']|badge=["'][^"']*["']|type=["'](?:image|audio)["'])/g,
    '',
    'Attributes that Turnstile does not have',
  );
  if (!v3)
    swap(
      /\bgrecaptcha(?:\.enterprise)?\.(ready|render|reset|getResponse|execute)\b/g,
      'turnstile.$1',
      'Calls in the script',
    );

  if (/data-sitekey|sitekey["']?\s*:/.test(code))
    todo.push('Put in the site key of your Turnstile widget.');
  if (code.includes(VERIFY)) {
    todo.push('Use the Turnstile secret key on the server.');
    if (
      /siteverify\?|siteverify["']\s*\.\s*["']\?|file_get_contents/.test(code)
    )
      todo.push(
        `Turnstile accepts only POST. This code seems to put the values in the address (${lines(code, /siteverify|file_get_contents/)}). Send them in the body.`,
      );
  }
  if (v3)
    todo.push(
      `This is reCAPTCHA v3. Turnstile has no execute(key) that returns a token without a widget. Replace ${lines(code, /grecaptcha/)} with the widget from "From reCAPTCHA v3" below.`,
    );
  if (/\bscore\b/i.test(code))
    todo.push(
      `Turnstile sends no score. Check only success on ${lines(code, /\bscore\b/i)}.`,
    );
  if (onButton)
    todo.push(
      'The widget sat on the button itself. Move the class and the data attributes to an empty div inside the form.',
    );
  if (wasInvisible)
    todo.push(
      'Invisible is a setting of the widget in the Cloudflare dashboard, not in the code.',
    );
  if (hasLanguage)
    todo.push('For a fixed language add data-language="en" to the widget.');
  if (
    /turnstile\.getResponse\([^)]*\)\s*(?:\.length|===?\s*["']{2})/.test(code)
  )
    todo.push(
      `getResponse() gives undefined, not an empty text, while there is no token. Test it with ! on ${lines(code, /turnstile\.getResponse/)}.`,
    );
  if (
    /turnstile\.ready/.test(code) &&
    /<script[^>]*api\.js[^>]*\b(?:async|defer)\b/.test(code)
  )
    todo.push(
      'turnstile.ready() does not work with async or defer on the script. Remove them, or use onload in its address.',
    );
  return { code, changes, todo };
}
