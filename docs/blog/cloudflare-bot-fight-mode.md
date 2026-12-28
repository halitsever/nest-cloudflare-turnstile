---
title: 'Cloudflare Bot Fight Mode: What It Blocks and How to Whitelist'
titleTemplate: false
description: 'Bot Fight Mode challenges bot-like traffic on your whole Cloudflare domain. Turn it on or off, see what it blocked, whitelist an IP or use Super Bot Fight Mode.'
headline: 'Bot Fight Mode, Super Bot Fight Mode and Turnstile compared'
date: '2026-11-28'
updated: '2026-12-10'
keyword: 'cloudflare bot fight mode'
faq:
  [
    {
      'q': 'What does Cloudflare Bot Fight Mode do?',
      'a': 'It identifies traffic that matches known bot patterns across the whole domain and answers it with computationally expensive challenges. It is free and has a single on and off switch.',
    },
    {
      'q': 'Can I whitelist an IP or path in Bot Fight Mode?',
      'a': 'Only by IP address, IP range or ASN. Cloudflare says Skip, Bypass and Allow rules have no effect on it because it runs outside the Ruleset Engine, and there are no per-path settings. An IP Access rule that matches the request first keeps it from firing. For path or user-agent exceptions, use Super Bot Fight Mode, which supports Skip rules.',
    },
    {
      'q': 'Does Bot Fight Mode block Googlebot?',
      'a': 'Cloudflare says verified bots, such as search engine crawlers, have historically been excluded in default bot configurations across all plans. AI crawlers are handled by a separate setting, AI Crawler and Agent access policies, which defaults to allow on new domains.',
    },
    {
      'q': 'Should I leave Bot Fight Mode on permanently?',
      'a': 'Cloudflare describes Bot Fight Mode and Super Bot Fight Mode as aggressive tools built to stop active attacks quickly, so false positives happen. If you turned it on during an attack and the attack is over, Cloudflare suggests turning it off or moving to a product with exceptions.',
    },
    {
      'q': 'Should I use Bot Fight Mode or Turnstile?',
      'a': 'They do different jobs. Bot Fight Mode challenges suspected bots anywhere on a proxied domain. Turnstile checks a person at a specific form and your server verifies the token. A site with an API can use Turnstile on its forms and leave Bot Fight Mode off.',
    },
  ]
---

# Bot Fight Mode, Super Bot Fight Mode and Turnstile compared

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time> · Updated <time datetime="2026-12-10">10 December 2026</time></p>

<p class="lead">Cloudflare Bot Fight Mode is a free switch that challenges traffic matching known bot patterns on your whole domain. It has no settings and almost no exceptions: Skip rules, Page Rules and Allow rules do not touch it, and the only way to exempt a client is an IP Access rule that matches its address. That is why it is a common reason for an app's own API clients, webhooks or mobile app to start failing after a site moves behind Cloudflare. This post covers what it does, how to see and undo its effects, what Super Bot Fight Mode adds, and where a Turnstile widget fits instead.</p>

## What Bot Fight Mode does

Cloudflare's [Bot Fight Mode page](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/) describes it as a simple, free product. When on, it:

- identifies traffic matching patterns of known bots,
- issues computationally expensive challenges, so that sending automated requests costs the client CPU time,
- notifies Bandwidth Alliance partners where that applies.

It also turns on JavaScript detections, which cannot be disabled while it runs, which inject a small script into your pages, and it uses the [`__cf_bm` cookie](/blog/cf-bm-cookie) to follow a visitor's requests.

## Turn it on or off

The switch lives in the same place for both directions:

1. In the Cloudflare dashboard, open your domain and go to **Security**, **Settings**.
2. Filter by **Bot traffic**.
3. Find **Bot fight mode** and turn it on or off.

Turn it off before you switch on Super Bot Fight Mode on a paid plan. There is nothing else to configure: no sensitivity level, no paths, no list of bots.

## See what it challenged

Go to **Security**, **Analytics** and open the **Events** tab. Requests that Bot Fight Mode challenged carry **Bot Fight Mode** in the **Service** field, so you can filter on it and read the path, user agent and IP of each one. When an API client or webhook breaks after you turn it on, this is where you confirm the cause before changing anything.

## Does it block Googlebot and other good bots?

Cloudflare keeps a list of [verified bots](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/), bots that identify themselves honestly through Web Bot Auth signatures, published IP lists or reverse DNS, and obey `robots.txt`. Search engine crawlers such as Googlebot and Bingbot are on it, as are monitoring services. Cloudflare's page says verified bots have historically been excluded in default bot configurations across all plans.

AI crawlers are a separate setting. **AI Crawler and Agent access policies**, under the same **Bot traffic** filter, set allow or block per behavior (search, agent, training), and new domains start on allow. Turning Bot Fight Mode on does not change those policies.

Your own scripts, uptime checkers that are not on the verified list, and server-to-server calls get no such pass.

## Its limits

Cloudflare lists them plainly:

- **It protects the entire domain.** There are no per-path settings.
- **It cannot be customized through WAF custom rules.** Skip, Bypass and Allow have no effect, because it runs in a separate pipeline outside the Ruleset Engine. Page Rules cannot skip it either.
- **It may challenge API and mobile app traffic.** A JSON client or a webhook sender cannot solve a JavaScript challenge.
- **Content Security Policy.** For JavaScript detections, scripts under `/cdn-cgi/challenge-platform/` must be allowed, and a policy without nonces causes "Refused to execute inline script" errors. Nonces set in a `<meta>` tag are not supported.

## How to whitelist traffic in Bot Fight Mode

You can exempt clients by network (an IP address, an IP range or an ASN), and nothing else. The bot docs say Bot Fight Mode does not trigger when an [IP Access rule](https://developers.cloudflare.com/waf/tools/ip-access-rules/) matches the request first, for example a rule that matches the connecting IP. IP Access rules are available on the Free plan:

1. Go to **Security**, **Security rules**.
2. Select **Create rule**, **IP access rules**.
3. Enter the IP address, IP range or ASN, choose **Allow**, and add a note such as `Payment webhooks`.

This works for a server with a fixed address or a webhook sender that publishes its IP ranges. It does nothing for a mobile app, whose users come from any network, or for a client whose IPs change.

Cloudflare's [false positives page](https://developers.cloudflare.com/bots/troubleshooting/false-positives/) also says Bot Fight Mode is disabled when any IP Access rule is present, while the same page and the main Bot Fight Mode page say it still runs and only stops for requests a rule matches. Plan on the narrower reading: only the IPs you list are exempt.

To exempt a path, such as `/api/` or `/webhooks/`, you need a product that runs on the Ruleset Engine.

## Super Bot Fight Mode

[Super Bot Fight Mode](https://developers.cloudflare.com/bots/get-started/super-bot-fight-mode/) comes with Pro, Business and Enterprise plans. Compared with Bot Fight Mode it adds:

- a chosen action (allow, challenge or block) per category: definitely automated, likely automated, verified bots,
- protection for static resources and bot analytics,
- **exceptions through WAF custom rules with the Skip action**, which run before it.

An exception for an API path is one custom rule. Set the expression to:

```text
starts_with(http.request.uri.path, "/api/")
```

choose the **Skip** action, and tick **All Super Bot Fight Mode rules**. The request still goes through everything else; only the bot check is skipped.

Cloudflare warns that sites using Cloudflare Tunnel should keep **Definitely automated** set to **Allow**, or tunnel connections can fail with `websocket: bad handshake`.

Above both sits Bot Management, an Enterprise add-on that gives every request a [bot score](/blog/cloudflare-bot-score) from 1 to 99 for your own rules.

## Should you leave it on?

Cloudflare's false positives page says both Bot Fight Mode and Super Bot Fight Mode are built to stop active attacks quickly, and that their aggressive nature leads to false positives. For a site that turned Bot Fight Mode on during an attack, Cloudflare's suggestion once the attack is over is to turn it off or move to Bot Management, which has thresholds and exception rules.

So it depends on what the site serves. A blog or brochure site with no API loses little by leaving it on. A site with an API, webhooks, a mobile app or monitoring that is not on the verified list pays for it in broken integrations, and on the Free plan you cannot carve those out except by IP.

## Where Turnstile fits

|                        | Bot Fight Mode       | Super Bot Fight Mode          | Turnstile                               |
| ---------------------- | -------------------- | ----------------------------- | --------------------------------------- |
| Price                  | Free                 | Pro plan and up               | Free plan available                     |
| Scope                  | Whole proxied domain | Whole domain, with Skip rules | The forms or calls you choose           |
| Needs Cloudflare proxy | Yes                  | Yes                           | No                                      |
| Exceptions             | IP Access rules only | WAF Skip rules                | Not needed: only protected routes check |
| Decision made by       | Cloudflare's edge    | Cloudflare's edge             | Your server, from the siteverify answer |
| Effect on API clients  | May challenge them   | May, unless skipped           | None on unprotected routes              |

Turnstile runs on the same challenge platform as Cloudflare's other checks, but you place it: a widget on the login or signup form produces a token, and your backend verifies it ([how Turnstile works](/blog/what-is-cloudflare-turnstile)). Machine clients that call other routes are never challenged. With NestJS, that is one decorator on the route:

```ts
@Post('signup')
@TurnstileCaptcha({ action: 'signup' })
signUp(@Body() body: SignUpDto) {
  return this.users.create(body);
}
```

The guard rejects a missing or invalid token with `400 Bad Request` before the handler runs ([get started](/get-started)).

## Choosing

- A content site with no API, on the free plan: Bot Fight Mode is a reasonable default. Watch Security Events for requests labelled **Bot Fight Mode**.
- A site with an API, webhooks or a mobile app on the free plan: leave Bot Fight Mode off and protect the forms that attract abuse with Turnstile. Fixed-IP partners can go in IP Access rules if you keep it on.
- On Pro or higher: Super Bot Fight Mode with Skip rules for your API paths, plus Turnstile on forms where you want proof of a person.

## FAQ

### What does Cloudflare Bot Fight Mode do?

It identifies traffic that matches known bot patterns across the whole domain and answers it with computationally expensive challenges. It is free and has a single on and off switch.

### Can I whitelist an IP or path in Bot Fight Mode?

Only by IP address, IP range or ASN. Cloudflare says Skip, Bypass and Allow rules have no effect on it because it runs outside the Ruleset Engine, and there are no per-path settings. An IP Access rule that matches the request first keeps it from firing. For path or user-agent exceptions, use Super Bot Fight Mode, which supports Skip rules.

### Does Bot Fight Mode block Googlebot?

Cloudflare says verified bots, such as search engine crawlers, have historically been excluded in default bot configurations across all plans. AI crawlers are handled by a separate setting, AI Crawler and Agent access policies, which defaults to allow on new domains.

### Should I leave Bot Fight Mode on permanently?

Cloudflare describes Bot Fight Mode and Super Bot Fight Mode as aggressive tools built to stop active attacks quickly, so false positives happen. If you turned it on during an attack and the attack is over, Cloudflare suggests turning it off or moving to a product with exceptions.

### Should I use Bot Fight Mode or Turnstile?

They do different jobs. Bot Fight Mode challenges suspected bots anywhere on a proxied domain. Turnstile checks a person at a specific form and your server verifies the token. A site with an API can use Turnstile on its forms and leave Bot Fight Mode off.

## Related posts

- [How Cloudflare scores requests from bot to human](/blog/cloudflare-bot-score)
- [The \_\_cf_bm cookie: what it does and how to read its value](/blog/cf-bm-cookie)
- [What happens while Cloudflare is verifying you are human](/blog/verifying-you-are-human)
- [How much Cloudflare Turnstile costs, and what Enterprise adds](/blog/cloudflare-turnstile-pricing)
- [Error 522: connection timed out](/blog/cloudflare-error-522)
- [All posts](/blog/)
