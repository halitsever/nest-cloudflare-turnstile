---
title: 'Verifying You Are Human Stuck or Looping? Test Your Browser'
titleTemplate: false
description: 'Stuck on Verifying you are human, this may take a few seconds? Test your browser for the usual causes in one click, then stop the loop.'
headline: 'Verifying you are human: find out why it is stuck'
date: '2026-11-28'
updated: '2027-01-01'
keyword: 'verifying you are human. this may take a few seconds.'
faq:
  [
    {
      'q': 'Why am I stuck on "Verifying you are human"?',
      'a': 'Usually a VPN, an ad blocker or privacy extension, blocked cookies or JavaScript, a wrong clock or an old browser. Try a private window without the VPN first. If another device on the same network is stuck too, your IP address is the likely reason.',
    },
    {
      'q': 'How long does it take?',
      'a': 'Cloudflare says a check without a click typically takes less than five seconds. If it runs for more than a minute, reload once and then look for the cause.',
    },
    {
      'q': 'Why does Cloudflare think I am a bot?',
      'a': "Cloudflare lists a high threat score for your IP address, an address with a history of abuse (common on shared VPNs and company proxies), traffic that looks automated, the site's own rules and the Browser Integrity Check.",
    },
    {
      'q': 'Is it a virus?',
      'a': 'The real page is not. It asks for a click at most. If a page tells you to press Windows+R or paste a command to prove you are human, close it: that is malware.',
    },
  ]
---

# Verifying you are human: find out why it is stuck

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time>, updated <time datetime="2027-01-01">1 January 2027</time></p>

<p class="lead">Cloudflare shows "Verifying you are human. This may take a few seconds." while it checks your browser before a site opens. Cloudflare says that typically takes less than five seconds. If it stays or keeps coming back, something in your browser, on your device or on your network is in the way. The test below looks for the usual causes.</p>

## Test your browser

The button looks at your browser version, cookies and clock, then runs Cloudflare's check with a public test key. Nothing loads from Cloudflare until you press it, and this page stores nothing.

<HumanCheck />

The test key always passes, so "OK" for the connection means the check can run here. It does not mean the other site will let you in.

## Fix the loop, in order

1. **Turn off your VPN or proxy** and reload. Many people share its address, and Cloudflare judges the address too.
2. **Open the page in a private window.** Extensions are normally off there. If the page opens, an ad blocker, script blocker or user agent switcher is the cause. Turn it off for that site.
3. **Allow cookies and JavaScript.** A passed check is stored in a cookie named `cf_clearance`. Without it you start again on every page.
4. **Set the clock to automatic.** A wrong date or time makes the check fail.
5. **Update the browser,** or try another one. Links opened inside an app such as Instagram use that app's own browser, so open them in Chrome or Safari.
6. **Try mobile data.** If that works, the cause is your network or its IP address.
7. **Send the site the Ray ID** at the bottom of the page. Only the owner can see which rule stopped you and change it.

Most of these are also in Cloudflare's [challenge solve issues page](https://developers.cloudflare.com/cloudflare-challenges/troubleshooting/challenge-solve-issues/), and it has its own [compatibility check](https://debug.challenges.cloudflare.com/). If the page says it cannot load the challenge at all, see [please unblock challenges.cloudflare.com](/blog/unblock-challenges-cloudflare-com).

## Error codes in the box

Some pages show a number when the check fails. These are the ones a visitor can do something about, from [Cloudflare's list](https://developers.cloudflare.com/turnstile/troubleshooting/client-side-errors/error-codes/):

| Code          | Meaning                 | What to do                  |
| ------------- | ----------------------- | --------------------------- |
| `110600`      | Timed out               | Check the clock             |
| `200100`      | Wrong clock or old copy | Set the clock, reload       |
| `200500`      | Frame is blocked        | Turn off the ad blocker     |
| `300…` `600…` | Looks like a bot        | Turn off VPN and extensions |

Codes that start with `110` (except `110600` and `110620`) or `400` are mistakes in the site's setup. You can't fix those.

In the developer tools, a `401` for a Private Access Token and failed lookups for subdomains of `challenges.cloudflare.com` are normal and not the cause.

## What the page is

Cloudflare calls it an [interstitial Challenge Page](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/). It holds the request, evaluates the browser for signs of automation and lets the request through only when the challenge passes. The wording has changed over time. A challenge page loaded in headless Chrome on 28 November 2026 read "Performing security verification" and "This website uses a security service to protect against malicious bots", with a Ray ID at the bottom.

You can see the same page without a browser. Fetched with `curl` on that day, one protected login page answered:

```text
HTTP/2 403
content-type: text/html; charset=UTF-8
cf-mitigated: challenge
server: cloudflare
```

with a body titled "Just a moment..." that says "Enable JavaScript and cookies to continue", and scripts from `/cdn-cgi/challenge-platform/` plus frames from `challenges.cloudflare.com`. Cloudflare's [supported browsers page](https://developers.cloudflare.com/cloudflare-challenges/reference/supported-browsers/) says tools such as curl and wget cannot pass, since the checks need JavaScript.

## The three kinds of challenge

A site owner picks the challenge type as the action of a firewall (WAF) rule. Bot Management and rate limiting rules can trigger it too.

| Type                                | What you see                                                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Non-interactive                     | Only the waiting screen while your browser runs Cloudflare's JavaScript. Cloudflare says this typically takes less than five seconds. |
| Managed (recommended by Cloudflare) | Cloudflare picks the check per request. Most visitors pass with no click and see "Successful"; some get a checkbox.                   |
| Interactive                         | Always asks you to interact.                                                                                                          |

Cloudflare's [challenge overview](https://developers.cloudflare.com/cloudflare-challenges/) says none of these use image puzzles or distorted text. Once you pass, a `cf_clearance` cookie records it, and the site does not challenge you again at that level until the clearance expires, after a period the site owner sets ([clearance](https://developers.cloudflare.com/cloudflare-challenges/concepts/clearance/)).

Turnstile, the widget this site's NestJS guard verifies, runs on the same challenge platform but inside a form instead of in front of the whole site; [what is Cloudflare Turnstile](/blog/what-is-cloudflare-turnstile) explains the difference.

## Why Cloudflare thinks you might be a bot

Cloudflare's [troubleshooting page](https://developers.cloudflare.com/cloudflare-challenges/troubleshooting/) lists the usual reasons a real person is challenged:

- **High threat score** for your IP address.
- **IP reputation**: an address with a history of suspicious activity. Cloudflare names shared VPNs and corporate proxies as common cases.
- **Bot detection** on traffic that resembles automation. On sites with Bot Management, every request gets a [bot score](/blog/cloudflare-bot-score).
- **The site's own WAF rules**, which may target regions, user agents or paths.
- **Browser Integrity Check**, which tests that the browser behaves like a standard one.

None of these mean the site has decided you are a bot. They mean it asks for proof before letting the request through.

## For site owners

- Prefer **Managed Challenge** over the other types, as Cloudflare recommends.
- Challenge pages break `fetch` and XHR calls, which expect JSON and get an HTML page. Cloudflare suggests Turnstile with pre-clearance for API routes, or a Turnstile widget on the form itself with the token checked on your server. The [get started guide](/get-started) does the latter for NestJS.
- Exempt your own monitors and integrations with a WAF **Skip** rule placed before the challenge rule. Skip rules do not reach Bot Fight Mode; see [how to whitelist traffic in Bot Fight Mode](/blog/cloudflare-bot-fight-mode#how-to-whitelist-traffic-in-bot-fight-mode).
- Combining challenges with other Rules features can cause loops, per Cloudflare's caution on the challenge page docs.

## A fake version to watch for

A real Cloudflare check asks, at most, for a click. Pages that copy this screen and tell you to press Windows+R or paste a command are a malware trick; see [fake captcha scams](https://projects.halit.org/e-captcha-solver/blog/fake-captcha-scam).

## FAQ

### Why am I stuck on "Verifying you are human"?

Usually a VPN, an ad blocker or privacy extension, blocked cookies or JavaScript, a wrong clock or an old browser. Try a private window without the VPN first. If another device on the same network is stuck too, your IP address is the likely reason.

### How long does it take?

Cloudflare says a check without a click typically takes less than five seconds. If it runs for more than a minute, reload once and then look for the cause.

### Why does Cloudflare think I am a bot?

Cloudflare lists a high threat score for your IP address, an address with a history of abuse (common on shared VPNs and company proxies), traffic that looks automated, the site's own rules and the Browser Integrity Check.

### Is it a virus?

The real page is not. It asks for a click at most. If a page tells you to press Windows+R or paste a command to prove you are human, close it: that is malware.

## Related posts

- [Error 1015: you are being rate limited](/blog/cloudflare-error-1015)
- [Please unblock challenges.cloudflare.com to proceed: how to fix it](/blog/unblock-challenges-cloudflare-com)
- [How Cloudflare scores requests from bot to human](/blog/cloudflare-bot-score)
- [Bot Fight Mode, Super Bot Fight Mode and Turnstile compared](/blog/cloudflare-bot-fight-mode)
- [Error 522: connection timed out](/blog/cloudflare-error-522)
- [Too many redirects: find the loop and fix it](/blog/too-many-redirects)
- [All posts](/blog/)
