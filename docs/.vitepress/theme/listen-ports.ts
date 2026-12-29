/** Reads the output of `ss -ltnp` or `netstat -tlnp` and finds out why a web port refuses connections. */
export interface Listener {
  address: string;
  port: number;
  program: string;
  reach: 'local' | 'v6' | 'all' | 'one';
}

export type Verdict =
  'empty' | 'open' | 'local' | 'v6' | 'one' | 'other' | 'app' | 'down';

const LOCAL = /^(127\.|\[?::1\]?$|\[?::ffff:127\.)/;

export function readListeners(text: string): Listener[] {
  const list: Listener[] = [];
  for (const line of text.split('\n')) {
    if (!/\bLISTEN\b/.test(line)) continue;
    const local = line
      .trim()
      .split(/\s+/)
      .find((part) =>
        /^(\[[^\]]*\]|\*|[\da-f.:]+)(%[\w.-]+)?:\d+$/i.test(part),
      );
    if (!local) continue;
    const cut = local.lastIndexOf(':');
    const address = local.slice(0, cut).replace(/%.*$/, '');
    const program =
      line.match(/users:\(\("([^"]+)"/)?.[1] ??
      line.match(/\s\d+\/([^\s:]+)/)?.[1] ??
      '';
    const reach = LOCAL.test(address)
      ? 'local'
      : address === '[::]'
        ? 'v6'
        : ['0.0.0.0', '*', '::'].includes(address)
          ? 'all'
          : 'one';
    list.push({ address, port: Number(local.slice(cut + 1)), program, reach });
  }
  return list;
}

const WEB =
  /nginx|apache|httpd|caddy|litespeed|lshttpd|openresty|haproxy|traefik|envoy/i;
const APP = /node|python|gunicorn|uvicorn|java|php|ruby|puma|dotnet|bun|deno/i;

export function judge(
  list: Listener[],
  port: 80 | 443,
): { verdict: Verdict; hit?: Listener } {
  if (!list.length) return { verdict: 'empty' };
  const here = list.filter((l) => l.port === port);
  const find = (reach: Listener['reach']) =>
    here.find((l) => l.reach === reach);
  if (find('all')) return { verdict: 'open', hit: find('all') };
  if (find('one')) return { verdict: 'one', hit: find('one') };
  if (find('v6')) return { verdict: 'v6', hit: find('v6') };
  if (find('local')) return { verdict: 'local', hit: find('local') };
  const twin = list.find(
    (l) => l.port === (port === 443 ? 80 : 443) && l.reach !== 'local',
  );
  if (twin) return { verdict: 'other', hit: twin };
  const app = list.find(
    (l) =>
      WEB.test(l.program) ||
      APP.test(l.program) ||
      [3000, 5000, 8000, 8080, 8443, 8888].includes(l.port),
  );
  return app ? { verdict: 'app', hit: app } : { verdict: 'down' };
}
