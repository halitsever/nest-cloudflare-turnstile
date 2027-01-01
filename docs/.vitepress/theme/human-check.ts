export type Check = { name: string; ok: boolean; text: string };

/** First major versions of 2022. Cloudflare calls browsers over five years old limited. */
const OLDEST: [RegExp, number, string][] = [
  [/Firefox\/(\d+)/, 96, 'Firefox'],
  [/Chrome\/(\d+)/, 97, 'Chrome'],
  [/Version\/(\d+).*Safari/, 16, 'Safari'],
];

export function checkBrowser(ua: string): Check {
  if (/MSIE |Trident\//.test(ua))
    return {
      name: 'Browser',
      ok: false,
      text: 'Internet Explorer is not supported. Use another browser.',
    };
  if (/FBAN|FBAV|Instagram|Line\/|MicroMessenger|; wv\)/.test(ua))
    return {
      name: 'Browser',
      ok: false,
      text: "You are inside an app's own browser, which can fail the check. Open the page in Chrome, Safari or Firefox.",
    };
  for (const [pattern, oldest, name] of OLDEST) {
    const version = Number(ua.match(pattern)?.[1]);
    if (!version) continue;
    return version < oldest
      ? {
          name: 'Browser',
          ok: false,
          text: `Version ${version} of ${name} is too old. Update it.`,
        }
      : { name: 'Browser', ok: true, text: 'New enough.' };
  }
  return {
    name: 'Browser',
    ok: true,
    text: 'Not one this test knows. Check that it is up to date.',
  };
}

export function checkClock(here: number, server: number): Check {
  const off = Math.round((here - server) / 1000);
  const abs = Math.abs(off);
  if (!Number.isFinite(off))
    return { name: 'Clock', ok: true, text: 'Could not be compared.' };
  if (abs <= 60)
    return { name: 'Clock', ok: true, text: 'Right to within a minute.' };
  const [n, unit] =
    abs < 7200
      ? [Math.round(abs / 60), 'minute']
      : abs < 172800
        ? [Math.round(abs / 3600), 'hour']
        : [Math.round(abs / 86400), 'day'];
  return {
    name: 'Clock',
    ok: false,
    text: `Your device is ${n} ${unit}${n === 1 ? '' : 's'} ${off > 0 ? 'ahead' : 'behind'}. Turn on automatic time in its settings.`,
  };
}

export function checkCookies(): Check {
  let ok = false;
  try {
    document.cookie = 'human_check=1; path=/; SameSite=Lax';
    ok = document.cookie.includes('human_check=1');
    document.cookie = 'human_check=; path=/; max-age=0';
  } catch {
    // Blocked.
  }
  return {
    name: 'Cookies',
    ok,
    text: ok
      ? 'Allowed on this site.'
      : 'Blocked. A passed check is stored in a cookie, so the page asks again every time.',
  };
}

export function checkAutomation(webdriver: boolean | undefined): Check {
  return {
    name: 'Automation',
    ok: !webdriver,
    text: webdriver
      ? 'This browser says a program controls it. Close it and open it normally.'
      : 'The browser does not report any.',
  };
}
