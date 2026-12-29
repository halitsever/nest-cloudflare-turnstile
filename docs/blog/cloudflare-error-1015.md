---
title: 'Error 1015: You Are Being Rate Limited. How Long It Lasts'
titleTemplate: false
description: 'Error 1015 means a website is limiting how fast you can load it. How long the block lasts, what to do now, and how to fix the rule if the site is yours.'
headline: 'Error 1015: you are being rate limited'
date: '2026-12-27'
keyword: 'error 1015'
faq:
  [
    {
      'q': 'What does error 1015 mean?',
      'a': 'The website uses Cloudflare and has a limit on how many requests one visitor can send in a given time. You, or someone sharing your internet address, went over it, so Cloudflare blocks you for a while.',
    },
    {
      'q': 'How long does error 1015 last?',
      'a': "The website chooses the time. Cloudflare allows 10 seconds on its Free plan, up to an hour on Pro and up to a day on Business. Enterprise sites can set their own time. The error page doesn't say which one applies.",
    },
    {
      'q': 'Why am I being rate limited when I did nothing?',
      'a': 'The limit is often counted per IP address. On an office network, a VPN or a mobile network, many people can share one address and use up the limit together. Browser extensions and pages that refresh themselves also send requests you do not see.',
    },
    {
      'q': 'Will clearing cookies fix error 1015?',
      'a': "Not if the limit counts your IP address, which is the only option on Cloudflare's Free and Pro plans. Waiting is the reliable fix.",
    },
    {
      'q': 'Is error 1015 the same as error 429?',
      'a': '429 is the HTTP status for too many requests, and any server can send it. 1015 is the number Cloudflare shows on its own block page, which uses status 429 by default.',
    },
  ]
---

# Error 1015: you are being rate limited

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-27">27 December 2026</time></p>

<p class="lead">Error 1015 means the website got more requests from you than it allows, so Cloudflare is blocking you for a while. Your device and account are fine. Close the tab, wait ten minutes and open the page once.</p>

If the site is yours, go to [fixing the rule](#if-the-site-is-yours).

## How to fix it as a visitor

1. **Stop reloading.** Cloudflare warns that repeated attempts [may extend the block](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-1xxx-errors/error-1015/). Close every tab of that site, on your phone too.
2. **Wait ten minutes, then try once.** If it's still blocked, leave it for an hour, and after that until the next day.
3. **Turn off your VPN.** Everyone on the same VPN server shares an address, and the limit is often counted per address.
4. **Turn off extensions that load pages for you,** such as auto refresh, price trackers and stock alerts.
5. **Contact the website.** Send a screenshot that includes the Ray ID at the bottom of the error page, so they can find your request. Cloudflare can't lift the block, because the website sets the limit.

In a ticket queue, a product drop or a visa appointment system, refreshing is what sets off the limit. Keep one tab open, and if the site has its own waiting page, let that page refresh itself.

## How long error 1015 lasts

The website picks the time, and the error page doesn't show it. What it can pick depends on its [Cloudflare plan](https://developers.cloudflare.com/waf/rate-limiting-rules/#availability):

| Plan       | Block lasts                                          |
| ---------- | ---------------------------------------------------- |
| Free       | 10 seconds                                           |
| Pro        | Up to 1 hour                                         |
| Business   | Up to 1 day                                          |
| Enterprise | Up to 1 day, or a time the site sets through the API |

You can't tell a site's plan from the outside. By default, the block covers every matching request until the time is up, even if you slow down.

## Why it happens when you did nothing wrong

- **You share an address.** Offices, schools, VPNs and some mobile networks send many people out through one IP address. On Cloudflare's Free and Pro plans, sites can only count by IP address.
- **One page can be many requests.** A page may load dozens of files and API calls, and a tight rule can count all of them.
- **The rule is too strict.** Someone set the limit for bots, and normal visitors reach it too.

## If the site is yours

**1. Find the rule.** In the Cloudflare dashboard, open your domain, go to **Analytics** and choose the **Events** tab. Filter by the visitor's IP address and look at the entries from rate limiting rules. The Free plan shows sampled logs only, but they name the action and the Cloudflare product behind it.

**2. Loosen it.** Try these in order:

- **Limit the path you want to protect,** such as `/login` or `/api/`, and not the whole site. The Free plan supports path in a rule.
- **Use a longer counting period.** Cloudflare suggests moving from 1 second to 10 seconds if short bursts trigger the rule.
- **Change the action from Block to Managed Challenge.** A person can then pass a check and go on, and passing it resets their counter to zero.
- **On Business and above, count by "IP with NAT support".** It tells apart visitors who share an address, using the [`_cfuvid` cookie](/blog/cf-bm-cookie#related-cookies-you-may-see).

**3. Know what the counter does.** Each Cloudflare data center keeps [its own count](https://developers.cloudflare.com/waf/rate-limiting-rules/request-rate/), so a visitor who changes location may start from zero. Counts can also lag by a few seconds, so a few extra requests get through.

If the limit is there to stop bots on a login or sign-up form, a check on the form is a better fit than a low limit. [Turnstile](/blog/what-is-cloudflare-turnstile) does that, and your server verifies the result.

## If your script or bot gets 1015

Slow down and wait between tries. This function waits as long as the server asks, or 10, 20 and 40 seconds if it doesn't say:

```js
async function fetchWithRetry(url, options = {}, attempts = 4) {
  for (let i = 0; ; i++) {
    const res = await fetch(url, options);
    if (res.status !== 429 || i === attempts - 1) return res;

    const after = Number(res.headers.get('retry-after'));
    const seconds = after > 0 ? after : 10 * 2 ** i;
    await new Promise((r) => setTimeout(r, seconds * 1000));
  }
}
```

We ran it in Node.js 26 against a test server that answered 429 twice, first with `Retry-After: 2` and then without. The requests went out at 0, 2 and 22 seconds, and the third one succeeded.

**Discord** uses the same words for a different limit. Its API answers with status 429, the message "You are being rate limited." and a `retry_after` value in seconds. [Discord's docs](https://docs.discord.com/developers/topics/rate-limits) tell bots to wait that long. In the Discord app, stop retrying and wait.

## Similar errors

| Error                                                                                                                              | What it means                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1015                                                                                                                               | Too many requests. It ends by itself.                                         |
| [1020](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-1xxx-errors/error-1020/)             | A security rule blocked the request. Waiting won't help, so contact the site. |
| [1006, 1007, 1008](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-1xxx-errors/error-1006/) | The site has banned your IP address.                                          |
| 429 without a Cloudflare page                                                                                                      | The site's own server is limiting you.                                        |
| "Unable to purge" with 1015                                                                                                        | A failed cache purge in the Cloudflare dashboard. Try the purge again.        |

An error 1015 in iTunes or Finder while you restore an iPhone comes from Apple and has nothing to do with this one.

## FAQ

### What does error 1015 mean?

The website uses Cloudflare and has a limit on how many requests one visitor can send in a given time. You, or someone sharing your internet address, went over it, so Cloudflare blocks you for a while.

### How long does error 1015 last?

The website chooses the time. Cloudflare allows 10 seconds on its Free plan, up to an hour on Pro and up to a day on Business. Enterprise sites can set their own time. The error page doesn't say which one applies.

### Why am I being rate limited when I did nothing?

The limit is often counted per IP address. On an office network, a VPN or a mobile network, many people can share one address and use up the limit together. Browser extensions and pages that refresh themselves also send requests you do not see.

### Will clearing cookies fix error 1015?

Not if the limit counts your IP address, which is the only option on Cloudflare's Free and Pro plans. Waiting is the reliable fix.

### Is error 1015 the same as error 429?

429 is the HTTP status for too many requests, and any server can send it. 1015 is the number Cloudflare shows on its own block page, which uses status 429 by default.

## Related posts

- [Please unblock challenges.cloudflare.com to proceed: how to fix it](/blog/unblock-challenges-cloudflare-com)
- [What happens while Cloudflare is verifying you are human](/blog/verifying-you-are-human)
- [Bot Fight Mode, Super Bot Fight Mode and Turnstile compared](/blog/cloudflare-bot-fight-mode)
- [Error 521: web server is down](/blog/cloudflare-error-521)
- [Error 522: connection timed out](/blog/cloudflare-error-522)
- [Too many redirects: find the loop and fix it](/blog/too-many-redirects)
- [All posts](/blog/)
