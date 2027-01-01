/** Cloudflare's always-pass test key: it checks the connection, not the visitor. */
const SITEKEY = '1x00000000000000000000AA';
const SCRIPT =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** A blocked iframe reports an error after 30 to 45 seconds. */
const TIMEOUT = 60_000;

export type ProbeResult = 'ok' | 'no-script' | 'no-widget';

function loadApi(): Promise<any> {
  const w = window as any;
  if (w.turnstile) return Promise.resolve(w.turnstile);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () =>
      w.turnstile ? resolve(w.turnstile) : reject(new Error('blocked'));
    script.onerror = () => {
      script.remove();
      reject(new Error('blocked'));
    };
    document.head.appendChild(script);
  });
}

/** Loads Turnstile into the container and reports how far it got. */
export function probeTurnstile(
  container: HTMLElement,
): Promise<{ result: ProbeResult; code: string }> {
  return new Promise((resolve) => {
    let widgetId: string | undefined;
    let api: any;
    let done = false;
    const finish = (result: ProbeResult, code = '') => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (api && widgetId !== undefined) api.remove(widgetId);
      resolve({ result, code });
    };
    const timer = setTimeout(
      () => finish(api ? 'no-widget' : 'no-script'),
      TIMEOUT,
    );
    loadApi().then(
      (loaded) => {
        if (done) return;
        api = loaded;
        widgetId = api.render(container, {
          sitekey: SITEKEY,
          retry: 'never',
          // Removing the widget inside its own callback makes it log an error.
          callback: () => setTimeout(() => finish('ok')),
          'error-callback': (code: string) => {
            setTimeout(() => finish('no-widget', String(code)));
            return true;
          },
        });
      },
      () => finish('no-script'),
    );
  });
}
