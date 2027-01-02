---
title: 'reCAPTCHA Alternatives: Free, Open Source, No Cookies'
titleTemplate: false
description: 'Filter seven reCAPTCHA alternatives by price, cookies, puzzles and hosting, and run a proof-of-work puzzle to see how long your visitors would wait.'
headline: 'reCAPTCHA alternatives: filter seven by what you need'
date: '2026-11-28'
updated: '2027-01-02'
keyword: 'recaptcha alternatives'
faq:
  [
    {
      'q': 'What is the best free alternative to reCAPTCHA?',
      'a': 'Cloudflare Turnstile if you want a hosted service: its free plan has no cap on checks and shows no image puzzles. Cap and the ALTCHA widget are free and open source if you can run the server side yourself.',
    },
    {
      'q': 'Which reCAPTCHA alternatives set no cookies?',
      'a': "Cap, ALTCHA, mosparo, Friendly Captcha and Private Captcha each say on their own sites that they set or need no cookies. Cookies are one part of a privacy review, so read the vendor's data processing terms as well.",
    },
    {
      'q': 'Is there an open source alternative to reCAPTCHA?',
      'a': 'Yes. Cap uses the Apache 2.0 license, and the ALTCHA widget and mosparo use MIT. Private Captcha publishes its code too, but its license allows self-hosting for non-commercial use only.',
    },
    {
      'q': 'Do I still need to check the token on my server?',
      'a': 'Yes. Every service here gives the browser a token or a solution, and your server has to verify it. A bot can post to your form without ever loading the widget.',
    },
  ]
---

# reCAPTCHA alternatives: filter seven by what you need

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time>, updated <time datetime="2027-01-02">2 January 2027</time></p>

<p class="lead">For most sites, Cloudflare Turnstile is the easiest free replacement for reCAPTCHA. If you want to run it yourself, look at Cap or ALTCHA. Enter your traffic and tick what matters to see what is left.</p>

<CaptchaAlternatives />

Plans and prices come from each vendor's own page, read on 2 January 2027, without tax. For comparison, Google gives 10,000 free assessments a month per organization, and the next step is $8 a month up to 100,000 ([tiers](https://docs.cloud.google.com/recaptcha/docs/compare-tiers)).

## How long does proof of work keep a visitor waiting?

Cap, ALTCHA, Friendly Captcha and Private Captcha replace the picture puzzle with a small calculation in the browser. Try one:

<ProofOfWork />

This is our own puzzle, not any vendor's code. It hashes a random text with a secret number and lets your browser count up until the hash matches. Real services can change the size from visitor to visitor, and some use slower hash functions that are harder to speed up with a graphics card.

Run it on an old phone too. The same puzzle takes longer there, while a bot owner can rent fast machines. That is why proof of work raises the cost of sending thousands of requests but does not stop someone who sends ten. Cap adds a browser check for that reason, and the other three can raise the difficulty for suspicious traffic, some of them only in paid plans.

## Hosted services

**Cloudflare Turnstile** checks the browser in the background and sometimes shows a checkbox. You don't need to move your DNS or traffic to Cloudflare. The free plan covers 20 widgets with 10 hostnames each and doesn't limit checks ([plans](https://developers.cloudflare.com/turnstile/plans/)). It returns no score, so code that reads a reCAPTCHA v3 score needs a different rule. The [reCAPTCHA to Turnstile converter](/blog/cloudflare-turnstile-vs-recaptcha) rewrites the rest.

**hCaptcha** keeps reCAPTCHA's API, so the switch is small. On the free plan most visitors see a challenge. Pro lets 99.9% through without one, by its own figure, for $139 a month or $99 when billed yearly ([pricing](https://www.hcaptcha.com/pricing)). You can [try it next to reCAPTCHA and Turnstile](/blog/hcaptcha-vs-recaptcha-vs-turnstile).

**Friendly Captcha** is run by a German company. Paid plans go from €9 for 1,000 checks to €200 for 50,000. The free plan is for non-commercial sites with one domain ([plans](https://friendlycaptcha.com/signup/)).

**Private Captcha** runs only on EU companies' servers. It starts at €9 a month for 5,000 checks when you pay for a year ([pricing](https://privatecaptcha.com/#pricing)).

**ALTCHA Cloud** is the managed version of the open source widget, hosted in the EU, from €47 a month. Its limits are soft: you get an email, and checks keep working ([pricing](https://altcha.org/pricing/)).

## Open source, on your own server

| Project                                        | License    | What you run              |
| ---------------------------------------------- | ---------- | ------------------------- |
| [Cap](https://trycap.dev/guide/)               | Apache 2.0 | A Docker server           |
| [ALTCHA](https://github.com/altcha-org/altcha) | MIT        | A library in your backend |
| [mosparo](https://mosparo.io/)                 | MIT        | A web app on your hosting |

Cap comes with a dashboard, site keys and a `siteverify` address like the one reCAPTCHA has. ALTCHA is smaller: your backend creates the challenge and checks the answer, and there is nothing else to host. mosparo works differently. It reads what was typed and compares it with your spam rules, which suits a contact form better than a login page.

Private Captcha's code is public as well, but its license allows self-hosting only for non-commercial use.

## Before you switch

1. Put the new widget on one form and keep reCAPTCHA on the rest.
2. Change the server check in the same release. Each service has its own address and secret key, and a token is worth nothing until [your server has verified it](/blog/verify-captcha-server-side).
3. Compare spam and failed submissions for two weeks, then move the other forms.
4. Remove Google's script and update your privacy notice.

If your API runs on NestJS and you choose Turnstile, nest-cloudflare-turnstile does the server check in a guard. Start with the [get started guide](/get-started), or follow the [move from reCAPTCHA](/from-google-recaptcha).

## FAQ

### What is the best free alternative to reCAPTCHA?

Cloudflare Turnstile if you want a hosted service: its free plan has no cap on checks and shows no image puzzles. Cap and the ALTCHA widget are free and open source if you can run the server side yourself.

### Which reCAPTCHA alternatives set no cookies?

Cap, ALTCHA, mosparo, Friendly Captcha and Private Captcha each say on their own sites that they set or need no cookies. Cookies are one part of a privacy review, so read the vendor's data processing terms as well.

### Is there an open source alternative to reCAPTCHA?

Yes. Cap uses the Apache 2.0 license, and the ALTCHA widget and mosparo use MIT. Private Captcha publishes its code too, but its license allows self-hosting for non-commercial use only.

### Do I still need to check the token on my server?

Yes. Every service here gives the browser a token or a solution, and your server has to verify it. A bot can post to your form without ever loading the widget.

## Related posts

- [hCaptcha vs reCAPTCHA vs Turnstile, measured and compared](/blog/hcaptcha-vs-recaptcha-vs-turnstile)
- [Cloudflare Turnstile vs Google reCAPTCHA, with a code converter](/blog/cloudflare-turnstile-vs-recaptcha)
- [Captcha checks belong on the server](/blog/verify-captcha-server-side)
- [All posts](/blog/)
