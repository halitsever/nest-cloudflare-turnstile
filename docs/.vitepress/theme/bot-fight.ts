/** Builds what lets a trusted client past Bot Fight Mode (Free) or Super Bot Fight Mode (paid). */

export type Plan = 'free' | 'paid';
export type Target = 'ip' | 'ip6' | 'ip_range' | 'asn';
export type Rule = { target: Target; value: string };
export type Read = {
  rules: Rule[];
  cidrs: string[];
  asns: string[];
  notes: string[];
  bad: string[];
};

export const MOST_RULES = 1000;

const v4 = (text: string): number | null => {
  const parts = text.split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^(?:0|[1-9]\d{0,2})$/.test(p) || Number(p) > 255) return null;
    n = n * 256 + Number(p);
  }
  return n;
};
const show4 = (n: number) =>
  [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');

const v6 = (text: string): bigint | null => {
  if (!/^[0-9a-f:]+$/i.test(text) || text.split('::').length > 2) return null;
  const [head, tail] = text.split('::');
  const a = head ? head.split(':') : [];
  const b = tail ? tail.split(':') : [];
  const gap = 8 - a.length - b.length;
  if (tail === undefined ? gap !== 0 : gap < 1) return null;
  const all = [...a, ...Array(tail === undefined ? 0 : gap).fill('0'), ...b];
  if (all.some((x) => !/^[0-9a-f]{1,4}$/i.test(x))) return null;
  return all.reduce((n, x) => n * 65536n + BigInt(parseInt(x, 16)), 0n);
};
const show6 = (n: bigint) => {
  const parts = Array.from({ length: 8 }, (_, i) =>
    ((n >> BigInt(112 - i * 16)) & 0xffffn).toString(16),
  );
  let best = [0, 0];
  for (let i = 0; i < 8; i++) {
    let j = i;
    while (j < 8 && parts[j] === '0') j++;
    if (j - i > best[1]) best = [i, j - i];
  }
  if (best[1] < 2) return parts.join(':');
  return `${parts.slice(0, best[0]).join(':')}::${parts.slice(best[0] + best[1]).join(':')}`;
};

/** IP Access rules take single addresses, /16 and /24 for IPv4, and /32, /48, /64 and /128 for IPv6. */
export function readAddresses(text: string): Read {
  const out: Read = { rules: [], cidrs: [], asns: [], notes: [], bad: [] };
  const seen = new Set<string>();
  const add = (target: Target, value: string) => {
    if (!seen.has(value)) out.rules.push({ target, value });
    seen.add(value);
  };
  const many = (cidr: string, count: number, each: string) =>
    out.notes.push(`${cidr} becomes ${count} ${each}`);

  for (const word of text.split(/[\s,;"'\[\]{}()]+/).filter(Boolean)) {
    if (out.rules.length > MOST_RULES) break;
    const asn = /^as(\d{1,10})$/i.exec(word);
    if (asn) {
      add('asn', `AS${asn[1]}`);
      out.asns.push(asn[1]);
      continue;
    }
    const [address, bits, extra] = word.split('/');
    const n4 = v4(address);
    const n6 = n4 === null ? v6(address) : null;
    const full = n4 === null ? 128 : 32;
    const size =
      bits === undefined ? full : /^\d{1,3}$/.test(bits) ? Number(bits) : -1;
    if (
      (n4 === null && n6 === null) ||
      extra !== undefined ||
      size < 0 ||
      size > full
    ) {
      if (/[.:\d]/.test(word) && /\d/.test(word)) out.bad.push(word);
      continue;
    }
    if (n4 !== null) {
      if (size < 8) {
        out.bad.push(word);
        continue;
      }
      const base = Math.floor(n4 / 2 ** (32 - size)) * 2 ** (32 - size);
      const cidr = size === 32 ? show4(base) : `${show4(base)}/${size}`;
      out.cidrs.push(cidr);
      if (size === 32) add('ip', cidr);
      else {
        const step = size > 24 ? 32 : size > 16 ? 24 : 16;
        const count = 2 ** (step - size);
        for (let i = 0; i < count; i++)
          add(
            step === 32 ? 'ip' : 'ip_range',
            show4(base + i * 2 ** (32 - step)) +
              (step === 32 ? '' : `/${step}`),
          );
        if (count > 1)
          many(
            cidr,
            count,
            step === 32 ? 'single addresses' : `/${step} ranges`,
          );
      }
      continue;
    }
    if (size < 24) {
      out.bad.push(word);
      continue;
    }
    const shift = BigInt(128 - size);
    const base = (n6! >> shift) << shift;
    const cidr = size === 128 ? show6(base) : `${show6(base)}/${size}`;
    out.cidrs.push(cidr);
    if (size === 128) add('ip6', cidr);
    else if (size > 64) {
      add('ip_range', `${show6((base >> 64n) << 64n)}/64`);
      out.notes.push(
        `${cidr} is widened to a /64, because Cloudflare takes nothing between /64 and a single address`,
      );
    } else {
      const step = size > 48 ? 64 : size > 32 ? 48 : 32;
      const count = 2 ** (step - size);
      if (count > MOST_RULES) {
        out.bad.push(word);
        continue;
      }
      for (let i = 0; i < count; i++)
        add(
          'ip_range',
          `${show6(base + (BigInt(i) << BigInt(128 - step)))}/${step}`,
        );
      if (count > 1) many(cidr, count, `/${step} ranges`);
    }
  }
  return out;
}

/** A script, because the dashboard hides the option until a first rule exists. */
export function accessRuleScript(rules: Rule[], note: string): string {
  const label = note.replace(/[^\w .,:-]/g, '').trim() || 'Trusted client';
  const rows = rules.map((r) => `${r.target} ${r.value}`).join('\n');
  return `# export ZONE_ID=...  export CF_API_TOKEN=...
while read -r target value; do
  curl -sS "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/firewall/access_rules/rules" \\
    -H "Authorization: Bearer $CF_API_TOKEN" -H "Content-Type: application/json" \\
    --data "{\\"mode\\":\\"whitelist\\",\\"configuration\\":{\\"target\\":\\"$target\\",\\"value\\":\\"$value\\"},\\"notes\\":\\"${label}\\"}" </dev/null
  echo
done <<'RULES'
${rows}
RULES`;
}

const quote = (text: string) =>
  `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

/** The expression for a custom rule with the Skip action. */
export function skipExpression(
  read: Read,
  path: string,
  agent: string,
): string {
  const parts: string[] = [];
  const p = path.trim();
  if (p)
    parts.push(
      `starts_with(http.request.uri.path, ${quote(p.startsWith('/') ? p : `/${p}`)})`,
    );
  const who: string[] = [];
  if (read.cidrs.length)
    who.push(`ip.src in {${[...new Set(read.cidrs)].join(' ')}}`);
  if (read.asns.length)
    who.push(`ip.src.asnum in {${[...new Set(read.asns)].join(' ')}}`);
  if (who.length) parts.push(who.length > 1 ? `(${who.join(' or ')})` : who[0]);
  if (agent.trim())
    parts.push(`http.user_agent contains ${quote(agent.trim())}`);
  return parts.join('\nand ');
}
