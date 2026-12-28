/** Reads the headers of a chain of answers and says where it goes round in circles. */
export interface Hop {
  url: string;
  status: number;
  to: string | null;
  cloudflare: boolean;
}
export type Kind =
  | 'none'
  | 'broken'
  | 'cookie'
  | 'flexible'
  | 'proxy'
  | 'scheme'
  | 'host'
  | 'slash'
  | 'growing'
  | 'other'
  | 'open';
export interface Result {
  hops: Hop[];
  loop: string[];
  kind: Kind;
}

function follow(to: string, base: string): string | null {
  try {
    return new URL(to, base).href;
  } catch {
    return null;
  }
}

export function startUrl(input: string): string | null {
  const text = input.trim();
  if (!text) return null;
  const url = follow(
    /^https?:\/\//i.test(text) ? text : `http://${text}`,
    'http://x',
  );
  return url && new URL(url).hostname.includes('.') ? url : null;
}

export function readChain(start: string, text: string): Result {
  const blocks: { status: number; headers: Map<string, string> }[] = [];
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.replace(/^\s*<?\s*/, '');
    const status = /^HTTP\/[\d.]+\s+(\d{3})/i.exec(line);
    const header = /^([a-z0-9-]+):\s*(.*)$/i.exec(line);
    if (status) blocks.push({ status: Number(status[1]), headers: new Map() });
    else if (header && blocks.length)
      blocks[blocks.length - 1].headers.set(
        header[1].toLowerCase(),
        header[2].trim(),
      );
  }
  const hops: Hop[] = [];
  let url: string | null = start;
  let cookies = 0;
  for (const { status, headers } of blocks) {
    /** 1xx answers come before the real one. */
    if (status < 200 || !url) continue;
    const location = headers.get('location');
    const to: string | null =
      status >= 300 && status < 400 && location ? follow(location, url) : null;
    if (to && headers.has('set-cookie')) cookies++;
    hops.push({
      url,
      status,
      to,
      cloudflare: headers.get('server')?.toLowerCase() === 'cloudflare',
    });
    url = to;
  }
  const bare = (u: string) => u.replace(/#.*$/, '');
  const seen = hops.map((h) => bare(h.url));
  const last = hops[hops.length - 1];
  if (!last) return { hops, loop: [], kind: 'none' };
  if (!last.to)
    return { hops, loop: [], kind: last.status >= 400 ? 'broken' : 'none' };

  const back = seen.indexOf(bare(last.to));
  if (back < 0) {
    const tail = seen.slice(-4);
    const grows =
      tail.length === 4 &&
      tail.every((u, i) => !i || u.length > tail[i - 1].length);
    return { hops, loop: [], kind: grows ? 'growing' : 'open' };
  }
  const loop = [...new Set(seen.slice(back))];
  return { hops, loop, kind: name(loop, hops[back], cookies) };
}

function name(loop: string[], first: Hop, cookies: number): Kind {
  const urls = loop.map((u) => new URL(u));
  const count = (part: (u: URL) => string) => new Set(urls.map(part)).size;
  const host = (u: URL) => u.host.replace(/^www\./, '');
  const path = (u: URL) => u.pathname.replace(/\/+$/, '') + u.search;
  if (loop.length === 1) {
    if (urls[0].protocol === 'http:') return cookies ? 'cookie' : 'other';
    return first.cloudflare ? 'flexible' : cookies > 1 ? 'cookie' : 'proxy';
  }
  if (count(host) > 1 || count(path) > 1) return 'other';
  if (count((u) => u.host) > 1) return 'host';
  if (count((u) => u.protocol) > 1) return 'scheme';
  if (count((u) => u.pathname) > 1) return 'slash';
  return 'other';
}
