---
title: 'Cloudflare Bot Fight Mode: Allow APIs, Zapier and Shopify'
titleTemplate: false
description: 'Bot Fight Mode blocks your API, webhooks or Shopify? See what was challenged, then build the allow rule for your IP list or a Skip rule for Super Bot Fight Mode.'
headline: 'Cloudflare Bot Fight Mode: what it blocks and how to let clients through'
date: '2026-11-28'
updated: '2026-12-31'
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
      'q': 'Why does Bot Fight Mode block my Shopify admin?',
      'a': 'The Shopify admin runs on admin.shopify.com, which is not part of your Cloudflare zone, so your Bot Fight Mode setting does not apply to it. It can challenge your storefront if your DNS records are proxied. Shopify asks you to set records that point to it to DNS only.',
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

# Cloudflare Bot Fight Mode: what it blocks and how to let clients through

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time> · Updated <time datetime="2026-12-31">31 December 2026</time></p>

<p class="lead">Cloudflare Bot Fight Mode is a free switch that challenges bot-like traffic on your whole domain. If it blocks your own API client, webhook or automation, you have three ways out: allow that client's IP addresses with an IP Access rule, turn the switch off, or move to a paid plan, where Super Bot Fight Mode accepts exceptions by path. Custom rules and Page Rules have no effect on the free version.</p>

## Build the exception

Choose your plan and paste the addresses. On Free you get IP Access rules, on a paid plan the expression for a Skip rule. Nothing you type leaves this page.

<BotException />

Two things to know before you use the Free version:

- **The dashboard can hide the option.** Cloudflare says **IP access rules** appears under **Create rule** only once at least one such rule exists. The script creates rules through the API, so it also gets you past that.
- **Allow is broad.** An allowed address skips custom rules, rate limiting and the managed WAF rules too. Add only addresses that belong to the service, and avoid allowing a whole cloud provider by its ASN.

IP Access rules take single addresses, `/16` and `/24` for IPv4, and `/32`, `/48`, `/64` and `/128` for IPv6. A service that publishes a `/20` or a `/28` has to be split up, which the builder does for you.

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

## How to whitelist an IP in Bot Fight Mode

You can exempt clients by network (an IP address, an IP range or an ASN), and nothing else. Bot Fight Mode does not trigger when an [IP Access rule](https://developers.cloudflare.com/waf/tools/ip-access-rules/) matches the request first. These rules are available on the Free plan. If the option is there in your dashboard:

1. Go to **Security**, **Security rules**.
2. Select **Create rule**, **IP access rules**.
3. Enter the IP address, IP range or ASN, choose **Allow**, and add a note such as `Payment webhooks`.

This works for a server with a fixed address or a sender that publishes its IP ranges. It does nothing for a mobile app, whose users come from any network.

Cloudflare's [false positives page](https://developers.cloudflare.com/bots/troubleshooting/false-positives/) says in one place that Bot Fight Mode is disabled when any IP Access rule is present, and in another that it still runs and only stops for requests a rule matches. Plan on the second: only the addresses you list are exempt.

## Shopify, Zapier, WordPress and webhooks

### Shopify

The admin at `admin.shopify.com` is not on your domain, so a setting in your Cloudflare account cannot challenge it. What it can challenge is your storefront, and anything that calls your store through your own domain.

That only happens if your DNS records are proxied (orange cloud), and here the two companies disagree. [Shopify's help page](https://help.shopify.com/en/manual/domains/add-a-domain/connecting-domains/connecting-to-cloudflare) says every record that points to Shopify should be **DNS only** and that Cloudflare proxy setups are not supported. [Cloudflare's Shopify guide](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/saas-customers/provider-guides/shopify/) describes a proxied setup on any plan. With **DNS only**, traffic does not pass through your Cloudflare zone and Bot Fight Mode has nothing to act on. That is the setup Shopify will help you with.

### Zapier

[Zapier says](https://help.zapier.com/hc/en-us/articles/8496216020877-Zapier-IP-addresses-and-allowlisting) it has no single fixed range: requests come from changing addresses in Amazon's `us-east-1` region, and it warns against allowing that whole region. So on the Free plan an IP rule fits only if your Zapier account uses a [static IP address](https://help.zapier.com/hc/en-us/articles/15406083674509-Use-a-static-IP-address-to-connect-to-Zapier). Otherwise turn Bot Fight Mode off. A custom rule that matches the user agent does not help on Free. On a paid plan, a Skip rule for the path Zapier calls does.

### WordPress REST API and loopback requests

On Free, allow the address of the server or service that calls `/wp-json/`. For calls WordPress makes to itself, that is your server's own public IP. On a paid plan, use `/wp-json/` as the path in the builder, and turn on [Optimize for WordPress](https://developers.cloudflare.com/bots/troubleshooting/wordpress-loopback-issue/), which lets loopback requests through.

### GitHub and Stripe webhooks

Both publish their addresses. The builder loads GitHub's current list, and Stripe keeps its webhook addresses on [its IP page](https://docs.stripe.com/ips). These lists change, so run the script again when a delivery fails. An address is not proof of the sender: keep checking the webhook signature in your code.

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

## FAQ

### What does Cloudflare Bot Fight Mode do?

It identifies traffic that matches known bot patterns across the whole domain and answers it with computationally expensive challenges. It is free and has a single on and off switch.

### Can I whitelist an IP or path in Bot Fight Mode?

Only by IP address, IP range or ASN. Cloudflare says Skip, Bypass and Allow rules have no effect on it because it runs outside the Ruleset Engine, and there are no per-path settings. An IP Access rule that matches the request first keeps it from firing. For path or user-agent exceptions, use Super Bot Fight Mode, which supports Skip rules.

### Why does Bot Fight Mode block my Shopify admin?

The Shopify admin runs on admin.shopify.com, which is not part of your Cloudflare zone, so your Bot Fight Mode setting does not apply to it. It can challenge your storefront if your DNS records are proxied. Shopify asks you to set records that point to it to DNS only.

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
