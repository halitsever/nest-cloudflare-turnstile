---
title: 'hCaptcha vs reCAPTCHA vs Turnstile: We Measured All Three'
titleTemplate: false
description: 'Try hCaptcha, reCAPTCHA and Turnstile side by side, and compare page weight from our test, free plans, prices and puzzles to pick the right one.'
headline: 'hCaptcha vs reCAPTCHA vs Turnstile, measured and compared'
date: '2026-11-28'
updated: '2027-01-01'
keyword: 'hcaptcha vs recaptcha'
faq:
  [
    {
      'q': 'What is the difference between hCaptcha and reCAPTCHA?',
      'a': 'They come from different companies and answer differently. reCAPTCHA is from Google and its v3 returns a score without showing anything. hCaptcha is from Intuition Machines, shows most visitors a challenge on the free plan and answers yes or no outside Enterprise. The code is nearly the same, because hCaptcha is API-compatible with reCAPTCHA v2.',
    },
    {
      'q': 'Which captcha is the lightest?',
      'a': 'Turnstile in our test: 337 KB in 3 requests, against 465 KB in 13 requests for reCAPTCHA v2 and 571 KB in 4 requests for hCaptcha. We used the public test keys, so live keys can differ.',
    },
    {
      'q': 'How long is an hCaptcha token valid?',
      'a': '120 seconds by default, and only for one check. After that, siteverify answers expired-input-response. reCAPTCHA tokens also last two minutes, Turnstile tokens 300 seconds.',
    },
    {
      'q': 'Is hCaptcha better than reCAPTCHA?',
      'a': 'It depends on what you need. hCaptcha is API-compatible with reCAPTCHA v2 and easy to swap in, while reCAPTCHA v3 gives a score without any challenge. Compare the free plans and the challenge your visitors would see.',
    },
    {
      'q': 'Does Cloudflare Turnstile return a score like reCAPTCHA v3?',
      'a': "No. Turnstile's siteverify answer says whether the token is valid, with the hostname, action and cdata. There is no score to compare against a threshold.",
    },
    {
      'q': 'Can I verify hCaptcha or reCAPTCHA tokens with nest-cloudflare-turnstile?',
      'a': "No. The guard only talks to Cloudflare's siteverify endpoint, so it verifies Turnstile tokens.",
    },
  ]
---

# hCaptcha vs reCAPTCHA vs Turnstile, measured and compared

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time>, updated <time datetime="2027-01-01">1 January 2027</time></p>

<p class="lead">Pick reCAPTCHA v3 if you need a score, hCaptcha if you want a quick swap away from Google that keeps your reCAPTCHA v2 code, and Turnstile if you want no image puzzles on a free plan. We also loaded all three on an empty page: hCaptcha was the heaviest and Turnstile the lightest.</p>

## Try all three here

Each button loads the real widget with the vendor's public test key. Before you click, none of the three is loaded. The red lines in them only appear with test keys. Once a widget is solved, you see how long your server has to verify the token.

<CaptchaTry />

People often fill in a long form after the captcha. Two minutes are short for that, so put the widget at the end of the form, or ask for a new token when the old one expires.

## What each widget adds to your page

We put each vendor's checkbox widget on an otherwise empty page, with the public test key from its own docs, and counted what the browser downloaded before anyone clicked.

|              | Requests | Downloaded | Domains | Cookies set   |
| ------------ | -------- | ---------- | ------- | ------------- |
| hCaptcha     | 4        | 571 KB     | 3       | `__cf_bm`     |
| reCAPTCHA v2 | 13       | 465 KB     | 3       | `_GRECAPTCHA` |
| Turnstile    | 3        | 337 KB     | 1       | none          |

These are the middle values of three loads each, in Chrome on a Mac on 27 December 2026, with an empty cache every time. The sizes are compressed, as they travel over the network. Three limits to keep in mind:

- Test keys skip the real risk check. With a live key a widget may load more, and a puzzle adds its images on top.
- reCAPTCHA v3 is a different script, so its numbers will differ from the v2 checkbox here.
- The files are cached, so a returning visitor downloads much less.

If the form sits far down the page, load the widget when the visitor gets near it. Then the people who never reach the form download none of this.

## The short version

|                      | Google reCAPTCHA                                              | hCaptcha                                                            | Cloudflare Turnstile                                                           |
| -------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Widget types         | v2 checkbox, v2 invisible, v3 score                           | Checkbox by default; passive modes on Enterprise                    | Managed, non-interactive, invisible                                            |
| What the server gets | `success`; v3 adds a `score` from 0.0 to 1.0                  | `success`; a risk score on Enterprise                               | `success`, plus `action` and `cdata` you set on the widget                     |
| Token lifetime       | Two minutes, verified once                                    | Verified once, 120 seconds by default                               | 300 seconds, verified once                                                     |
| Siteverify request   | `POST https://www.google.com/recaptcha/api/siteverify`        | `POST https://api.hcaptcha.com/siteverify`, form-encoded only       | `POST https://challenges.cloudflare.com/turnstile/v0/siteverify`, form or JSON |
| Browser field        | `g-recaptcha-response`                                        | `h-captcha-response`                                                | `cf-turnstile-response`                                                        |
| Free plan            | Essentials: up to 10,000 assessments a month per organization | Basic: up to 10,000 requests a month, most visitors see a challenge | Up to 20 widgets, no cap on challenges                                         |

**What it costs above the free plan.** hCaptcha Pro is $99 a month when you pay for a year, or $139 month by month, with 100,000 evaluations. reCAPTCHA takes $8 a month from 10,001 to 100,000 assessments, and even the free tier needs a payment method in Google Cloud. Turnstile's free plan doesn't count checks. For your own numbers, use the [captcha price calculator](/blog/cloudflare-turnstile-pricing).

None of the three right for you? [Filter seven reCAPTCHA alternatives](/blog/recaptcha-alternatives), three of them open source, by price, cookies and hosting.

The figures come from each vendor's documentation and pricing page as of November 2026, with plans and prices read again on 1 January 2027: [reCAPTCHA v3](https://developers.google.com/recaptcha/docs/v3), [reCAPTCHA verify](https://developers.google.com/recaptcha/docs/verify), [reCAPTCHA tiers](https://docs.cloud.google.com/recaptcha/docs/compare-tiers), [hCaptcha docs](https://docs.hcaptcha.com/), [hCaptcha Pro](https://www.hcaptcha.com/pro), [hCaptcha pricing](https://www.hcaptcha.com/pricing), [hCaptcha plans](https://www.hcaptcha.com/plans), [Turnstile server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) and [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/). Prices and limits change, so check those pages before you choose.

## hCaptcha vs reCAPTCHA: the difference in short

- **Company.** reCAPTCHA belongs to Google. hCaptcha belongs to Intuition Machines, which sells it as the choice for sites that do not want to send visitors to Google.
- **What visitors see.** reCAPTCHA v3 shows nothing. The v2 checkbox shows images only to some visitors. hCaptcha shows a challenge to most visitors on the free plan.
- **What you get back.** reCAPTCHA v3 gives a score from 0.0 to 1.0. hCaptcha gives a yes or no, with a risk score on Enterprise.
- **Code.** The two are close enough that a v2 integration usually moves with new keys, a new script URL and a new siteverify address.

## How each one challenges a visitor

**reCAPTCHA** comes in two families. Version 2 is the "I'm not a robot" checkbox, or an invisible badge that only prompts the most suspicious traffic. Version 3 never shows a challenge: it returns a score, where 1.0 is very likely a person and 0.0 very likely a bot, and Google suggests 0.5 as a starting threshold. Your server decides what to do with the score.

**hCaptcha** is API-compatible with reCAPTCHA, which is its main selling point for a switch. By default its script installs a `window.grecaptcha` hook (`recaptchacompat`, on by default), so existing reCAPTCHA v2 code often needs only new keys and a new script URL. On the free plan most visitors see a challenge; the Pro plan's "99.9% Passive" mode and the Enterprise "No-CAPTCHA" modes cut that down.

**Turnstile** does not show image puzzles. Cloudflare runs small JavaScript challenges in the background (proof-of-work, proof-of-space, browser API probing) and adapts the difficulty per visitor. In Managed mode a checkbox appears only when the risk is higher; non-interactive widgets never ask for a click; invisible widgets are hidden entirely. It works on any site, whether or not its traffic goes through Cloudflare.

## What your server does with the token

The server side is nearly the same for all three: post the token and the secret, then read `success`. The details differ:

- **Answer format.** reCAPTCHA v3 gives a score you must compare against a threshold. Turnstile and hCaptcha (outside Enterprise) give a plain yes or no, so there is no threshold to tune.
- **Request body.** hCaptcha's siteverify expects a URL-encoded form and says not to send JSON. Turnstile accepts form data or JSON. reCAPTCHA documents a POST with form parameters.
- **Labels you can check.** Turnstile returns the `action` and `cdata` set on the widget, and the `hostname` where it was solved. reCAPTCHA returns `hostname`, and v3 also returns `action`.
- **Retries.** Turnstile accepts an `idempotency_key`, so a retried request after a network error is treated as the same check instead of a reused token.

In nest-cloudflare-turnstile those checks live in one guard. It posts JSON to siteverify, compares `hostname` with `expectedHostname` and `action` with the route's action, and retries once with the same idempotency key when the call fails on the network or Cloudflare reports `internal-error`. The [options reference](/turnstile-options) lists each setting.

## Privacy and accessibility

Cloudflare states that Turnstile "does not access, store, or transmit user communications, form entries, or other page inputs", and that the widget meets WCAG 2.2 AA. hCaptcha and Google publish their own privacy terms; read them against your own legal requirements rather than a comparison table, because the obligations depend on where your visitors are.

## Which one fits a NestJS app

- If you already run reCAPTCHA v3 and rely on the score in business rules, moving means dropping the score. Turnstile has none.
- If you want a drop-in swap of reCAPTCHA v2 widgets, both hCaptcha and Turnstile have compatibility modes. Turnstile's (`?compat=recaptcha`) works up to reCAPTCHA v2.
- If you want no visible puzzle on the free plan, Turnstile is the one of the three that offers it.

For a Turnstile backend in NestJS, the [get started guide](/get-started) takes about four steps, and the [migration guide](/from-google-recaptcha) maps every `@nestlab/google-recaptcha` option to its Turnstile name.

## FAQ

### What is the difference between hCaptcha and reCAPTCHA?

They come from different companies and answer differently. reCAPTCHA is from Google and its v3 returns a score without showing anything. hCaptcha is from Intuition Machines, shows most visitors a challenge on the free plan and answers yes or no outside Enterprise. The code is nearly the same, because hCaptcha is API-compatible with reCAPTCHA v2.

### Which captcha is the lightest?

Turnstile in our test: 337 KB in 3 requests, against 465 KB in 13 requests for reCAPTCHA v2 and 571 KB in 4 requests for hCaptcha. We used the public test keys, so live keys can differ.

### How long is an hCaptcha token valid?

120 seconds by default, and only for one check. After that, siteverify answers `expired-input-response`. reCAPTCHA tokens also last two minutes, Turnstile tokens 300 seconds.

### Is hCaptcha better than reCAPTCHA?

It depends on what you need. hCaptcha is API-compatible with reCAPTCHA v2 and easy to swap in, while reCAPTCHA v3 gives a score without any challenge. Compare the free plans and the challenge your visitors would see.

### Does Cloudflare Turnstile return a score like reCAPTCHA v3?

No. Turnstile's siteverify answer says whether the token is valid, with the hostname, action and cdata. There is no score to compare against a threshold.

### Can I verify hCaptcha or reCAPTCHA tokens with nest-cloudflare-turnstile?

No. The guard only talks to Cloudflare's siteverify endpoint, so it verifies Turnstile tokens.

## Related posts

- [reCAPTCHA alternatives: filter seven by what you need](/blog/recaptcha-alternatives)
- [How Cloudflare Turnstile tells people from bots](/blog/what-is-cloudflare-turnstile)
- [Cloudflare Turnstile vs Google reCAPTCHA, with a code converter](/blog/cloudflare-turnstile-vs-recaptcha)
- [All posts](/blog/)
