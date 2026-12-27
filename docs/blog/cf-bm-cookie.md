---
title: '__cf_bm Cookie: What It Is, Value Format and Decoder'
titleTemplate: false
description: 'What the Cloudflare __cf_bm cookie does, how its value is built and when it expires. Paste one to read its timestamp, or fix the invalid domain warning.'
headline: 'The __cf_bm cookie: what it does and how to read its value'
date: '2026-11-28'
updated: '2026-12-27'
keyword: '__cf_bm'
faq:
  [
    {
      'q': 'What is the __cf_bm cookie?',
      'a': "It is a Cloudflare cookie for its bot products. Sites that use Bot Management or Bot Fight Mode get it set on visitors' browsers so Cloudflare can compute a reliable bot score across a visitor's requests.",
    },
    {
      'q': 'Can I decode the __cf_bm cookie value?',
      'a': 'Only the time. The value has four parts joined by dashes, and the second is the Unix time when the cookie was set. The rest is encrypted, and Cloudflare says only it can decrypt it.',
    },
    {
      'q': 'Does __cf_bm need consent under cookie rules?',
      'a': "Cloudflare's cookie page says all its listed cookies are strictly necessary for the services customers request, and encourages customers to disclose them. Whether your banner must list it depends on your jurisdiction, so check with whoever handles your privacy policy.",
    },
    {
      'q': 'How long does the __cf_bm cookie last?',
      'a': 'It expires after 30 minutes of continuous inactivity. Responses seen between 28 November and 27 December 2026 set it with an Expires time 30 minutes ahead.',
    },
    {
      'q': 'Why does Firefox say Cookie __cf_bm has been rejected for invalid domain?',
      'a': 'The response came from a Cloudflare site through a different host, usually a dev server proxy on localhost. The cookie carries Domain set to the Cloudflare site, which does not match the page host, so the browser drops it. Remove or rewrite the Domain attribute in the proxy, for example cookieDomainRewrite in Vite.',
    },
  ]
---

# The \_\_cf_bm cookie: what it does and how to read its value

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time> · Updated <time datetime="2026-12-27">27 December 2026</time></p>

<p class="lead"><code>__cf_bm</code> is the cookie Cloudflare sets for its bot products, Bot Management and Bot Fight Mode. It lives 30 minutes, its contents are encrypted apart from a timestamp, and a separate one is made for every site, so it does not follow you across the web. Cloudflare classes it as strictly necessary. Paste a value below to see when it was set and when it runs out.</p>

<CfBmReader />

The reader runs in your browser and sends nothing anywhere. To copy a value, open your browser's developer tools, go to **Application** (Chrome) or **Storage** (Firefox), then **Cookies**, and pick the site.

## Who sets it

Cloudflare's [cookie reference](https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/) says `__cf_bm` is placed on visitors' devices for sites protected by **Bot Management** or **Bot Fight Mode**, and that those products need it to work. Bot Management is an Enterprise add-on; Bot Fight Mode is Cloudflare's free bot product ([Bot Fight Mode compared](/blog/cloudflare-bot-fight-mode)).

A site using Turnstile alone does not need it. Turnstile is a widget on a page, and it works on sites that do not run through Cloudflare's network at all.

## The value format

```text
<43 characters>-<Unix time>.<fraction>-1.0.1.1-<encrypted data>
```

| Part | Example              | What it tells you                                          |
| ---- | -------------------- | ---------------------------------------------------------- |
| 1    | `9PZfB1qa…`          | Nothing readable                                           |
| 2    | `1798392578.5890462` | When the cookie was set, in seconds since 1970             |
| 3    | `1.0.1.1`            | The same in every value we saw, so it looks like a version |
| 4    | `i06qOv2z…`          | Encrypted. Cloudflare says only it can decrypt this        |

Cloudflare doesn't document this layout; it comes from looking at real responses. On 27 December 2026 we requested the home pages of npmjs.com, udemy.com, zoominfo.com, vimeo.com, canva.com and hub.docker.com, plus registry.npmjs.org. All seven sent the same four parts, with a time that matched the request to the second or two. Since it isn't documented, it can change, so don't build anything on it.

To read the time in JavaScript:

```js
const time = Number(value.match(/-(\d{10})(?:\.\d+)?-/)?.[1]);
new Date(time * 1000).toISOString();
```

`_cfuvid`, the cookie for Cloudflare's rate limiting rules, has the same four parts.

## What a real response looks like

A `curl` request to `https://www.cloudflare.com/` with a browser User-Agent on 10 December 2026 returned this header (value shortened):

```text
date: Thu, 10 Dec 2026 10:48:23 GMT
set-cookie: __cf_bm=26bPUvGE…-1796899703.524826-1.0.1.1-FD3I.9vj…; HttpOnly; SameSite=None; Partitioned; Secure; Path=/; Domain=www.cloudflare.com; Expires=Thu, 10 Dec 2026 11:18:23 GMT
```

`Expires` is exactly 30 minutes after `date`. The value has four parts joined by dashes, and the second one is readable: `1796899703` is the Unix time of the response, 10:48:23 UTC, the same second as the `date` header. The parts around it are opaque. openai.com and npmjs.com, tested a few minutes later, sent the same layout and the same attributes for their own domains, and a test on 28 November gave the same result.

| Attribute                    | Why                                                                                                                                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HttpOnly`                   | Page scripts cannot read it.                                                                                                                                      |
| `Secure`                     | Only sent over HTTPS.                                                                                                                                             |
| `SameSite=None; Partitioned` | It works when the site is embedded in another site, but the browser keeps a separate copy per top-level site (CHIPS), so it is not shared across unrelated sites. |
| `Expires` 30 minutes ahead   | Cloudflare says it expires after 30 minutes of continuous inactivity.                                                                                             |

## What it contains

Per Cloudflare's docs, the cookie holds information used to calculate Cloudflare's proprietary bot score and, when Anomaly Detection is enabled, a session identifier. Everything except time-related information is encrypted, and only Cloudflare can decrypt it. That matches the readable timestamp in the sample above.

The [bot score docs](https://developers.cloudflare.com/bots/concepts/bot-score/) explain the purpose: Cloudflare uses the cookie to smooth out the bot score for real user sessions and reduce false positives. One request in isolation can look odd; a pattern of requests from the same browser is a better signal. [How Cloudflare scores requests](/blog/cloudflare-bot-score) covers the score itself.

## Does it track you?

Cloudflare's answer, from the same page:

- A separate `__cf_bm` is generated for each site you visit. Cloudflare does not track users from site to site or from session to session with it.
- It is generated by Cloudflare independently and does not correspond to any user ID in the site's own application.
- The partitioned attribute keeps embedded copies apart per top-level site.

Like the other cookies on that page, Cloudflare classes it as strictly necessary for the service the site requested, and it encourages sites to disclose its cookies to visitors. Some jurisdictions require that disclosure.

## Can a site turn it off?

Yes. Cloudflare documents a `bm_cookie_enabled` field in the Bot Management API to disable the cookie. Without it, bot scores lose the session signal that the cookie provides.

## Related cookies you may see

| Cookie         | Set by                                   | Purpose                                                                                               |
| -------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `cf_clearance` | Challenge pages, Turnstile pre-clearance | Proof that the visitor passed a challenge ([verifying you are human](/blog/verifying-you-are-human)). |
| `__cfseq`      | Bot Management sequence rules            | Order and timing of requests.                                                                         |
| `_cfuvid`      | Rate limiting rules                      | Telling apart visitors behind one IP address ([error 1015](/blog/cloudflare-error-1015)).             |
| `__cflb`       | Load Balancer session affinity           | Sending a visitor back to the same origin.                                                            |

## Cookie “\_\_cf_bm” has been rejected for invalid domain

Firefox prints this in the console when a response sets `__cf_bm` with a `Domain` attribute that does not match the host the page was loaded from. Chrome drops the same cookie without a console message; in the same test its DevTools Protocol reported the blocked cookie with the reason `InvalidDomain`.

The usual cause is a proxy in development. A Vite or webpack dev server on `localhost` forwards `/api` to a backend behind Cloudflare, and the backend's `Set-Cookie: __cf_bm=…; Domain=api.example.com` comes back to the browser unchanged. The browser is on `localhost`, so it refuses a cookie for another domain.

Reproduced on 10 December 2026: a small Node proxy on `http://localhost:8787` passing `www.cloudflare.com` through unchanged made Firefox 157 log `Cookie “__cf_bm” has been rejected for invalid domain.` once for the page and once for every font, stylesheet and script. The same proxy with the `Domain` attribute removed produced no errors, and Firefox stored `__cf_bm` for `localhost`.

The message is harmless for your app: your own cookies are not affected, and the bot check works the same on the real site. To silence it, strip or rewrite the domain in the proxy. In Vite:

```ts
// vite.config.ts
export default {
  server: {
    proxy: {
      '/api': {
        target: 'https://api.example.com',
        changeOrigin: true,
        cookieDomainRewrite: '', // drops Domain, so the cookie is stored for localhost
      },
    },
  },
};
```

Checked against Vite 8.3.5 behind the same test: `cookieDomainRewrite: ''` removed `Domain=www.cloudflare.com` from the `Set-Cookie` header. Proxies built on `http-proxy-middleware` take the same option. If the warning comes from a third-party embed you do not control, there is nothing to fix on your side.

## For an API behind Cloudflare

`__cf_bm` is set on responses, so a browser sends it back automatically. An API client that does not keep cookies just gets a new one each time. If your NestJS API checks Turnstile tokens with this site's guard, the guard does not read any Cloudflare cookie: it verifies the token in the request with Cloudflare's siteverify API ([server-side verification](/blog/verify-captcha-server-side)).

## FAQ

### What is the \_\_cf_bm cookie?

It is a Cloudflare cookie for its bot products. Sites that use Bot Management or Bot Fight Mode get it set on visitors' browsers so Cloudflare can compute a reliable bot score across a visitor's requests.

### Can I decode the \_\_cf_bm cookie value?

Only the time. The value has four parts joined by dashes, and the second is the Unix time when the cookie was set. The rest is encrypted, and Cloudflare says only it can decrypt it.

### Does \_\_cf_bm need consent under cookie rules?

Cloudflare's cookie page says all its listed cookies are strictly necessary for the services customers request, and encourages customers to disclose them. Whether your banner must list it depends on your jurisdiction, so check with whoever handles your privacy policy.

### How long does the \_\_cf_bm cookie last?

It expires after 30 minutes of continuous inactivity. Responses seen between 28 November and 27 December 2026 set it with an Expires time 30 minutes ahead.

### Why does Firefox say Cookie \_\_cf_bm has been rejected for invalid domain?

The response came from a Cloudflare site through a different host, usually a dev server proxy on `localhost`. The cookie carries `Domain` set to the Cloudflare site, which does not match the page host, so the browser drops it. Remove or rewrite the `Domain` attribute in the proxy, for example `cookieDomainRewrite` in Vite.

## Related posts

- [Error 1015: you are being rate limited](/blog/cloudflare-error-1015)
- [How Cloudflare scores requests from bot to human](/blog/cloudflare-bot-score)
- [Bot Fight Mode, Super Bot Fight Mode and Turnstile compared](/blog/cloudflare-bot-fight-mode)
- [What happens while Cloudflare is verifying you are human](/blog/verifying-you-are-human)
- [All posts](/blog/)
