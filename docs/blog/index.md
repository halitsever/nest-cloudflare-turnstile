---
title: 'Turnstile and Captcha Guides for NestJS Developers'
titleTemplate: false
description: 'Guides to Cloudflare Turnstile and its bot checks: token verification, error codes, challenge pages, bot scores, pricing and how it compares to reCAPTCHA.'
---

# Captcha and Turnstile guides

<p class="lead">Notes on bot protection for web forms and APIs, written from Cloudflare's, Google's and hCaptcha's own documentation and from the source of nest-cloudflare-turnstile, the NestJS guard this site documents.</p>

## [hCaptcha vs reCAPTCHA vs Turnstile, measured and compared](/blog/hcaptcha-vs-recaptcha-vs-turnstile)

What each widget adds to your page in our test, who sees a puzzle, free plans, scores, token lifetime and which one to pick.

## [reCAPTCHA alternatives: filter seven by what you need](/blog/recaptcha-alternatives)

Filter seven reCAPTCHA alternatives by price, cookies, puzzles and hosting, and run a proof-of-work puzzle to see how long your visitors would wait.

## [How Cloudflare Turnstile tells people from bots](/blog/what-is-cloudflare-turnstile)

What Cloudflare Turnstile is, how its widget turns a background challenge into a token, and how your server verifies that token with the siteverify API.

## [Turnstile error codes, from 600010 to timeout-or-duplicate](/blog/turnstile-error-codes)

What Cloudflare Turnstile error 600010 means, the other client-side codes such as 110200 and 300 errors, siteverify error codes and the fixes Cloudflare lists.

## [Cloudflare Turnstile vs Google reCAPTCHA, with a code converter](/blog/cloudflare-turnstile-vs-recaptcha)

Cloudflare Turnstile vs Google reCAPTCHA: price, page weight, score and token rules side by side. Paste your reCAPTCHA code and get the Turnstile version.

## [Setting up the Turnstile widget in the page](/blog/turnstile-widget-options)

Every Cloudflare Turnstile widget option: size, theme, appearance, execution, language, retry, action and cdata, with data attributes and render() names.

## [Turnstile test keys, and what each pair answers](/blog/turnstile-test-keys)

All Cloudflare Turnstile test keys for localhost and CI: pick a case, copy the site key and secret, and see what siteverify really answered to each pair.

## [Captcha checks belong on the server](/blog/verify-captcha-server-side)

Why a captcha widget alone protects nothing, what a server-side check must verify, and how a NestJS guard verifies Turnstile tokens on every request.

## [Please unblock challenges.cloudflare.com to proceed: how to fix it](/blog/unblock-challenges-cloudflare-com)

Two quick tests show what blocks challenges.cloudflare.com: an extension, your VPN or the network. Then get the exact fix for Chrome, iPhone, Android and more.

## [Verifying you are human: find out why it is stuck](/blog/verifying-you-are-human)

Stuck on Verifying you are human, this may take a few seconds? Test your browser for the usual causes in one click, then stop the loop.

## [Too many redirects: find the loop and fix it](/blog/too-many-redirects)

Too many redirects means two rules send your browser in a circle. Clear one cookie as a visitor, or paste one command as the owner and see which rule is wrong.

## [chrome://net-internals: clear the DNS cache and more](/blog/chrome-net-internals)

Open chrome://net-internals/#dns to clear Chrome's DNS cache. We recorded why that alone often changes nothing, and which button you need for your problem.

## [503 error: find out what sent it, and fix that](/blog/503-error)

A 503 error means the server is there but can't answer now. Enter the words on the page to see which program sent it and what to do about it.

## [Error 521: web server is down](/blog/cloudflare-error-521)

Error 521 means the website's server refused Cloudflare. What visitors can do, and a check for site owners that reads the open ports and names the cause.

## [Error 522: connection timed out](/blog/cloudflare-error-522)

Error 522 means Cloudflare got no answer from the website's server. What visitors can do, and one command that shows site owners where the connection stops.

## [Error 1015: you are being rate limited](/blog/cloudflare-error-1015)

Error 1015 means a website is limiting how fast you can load it. How long the block lasts, what to do now, and how to fix the rule if the site is yours.

## [The \_\_cf_bm cookie: what it does and how to read its value](/blog/cf-bm-cookie)

What the Cloudflare \_\_cf_bm cookie does, how its value is built and when it expires, with a reader that shows the time inside one.

## [How much Cloudflare Turnstile costs, and what Enterprise adds](/blog/cloudflare-turnstile-pricing)

Cloudflare Turnstile is free with no cap on checks, up to 20 widgets. Compare its cost with reCAPTCHA and hCaptcha for your traffic, and see Enterprise.

## [Cloudflare Bot Fight Mode: what it blocks and how to let clients through](/blog/cloudflare-bot-fight-mode)

Bot Fight Mode blocks your API, webhooks or Shopify? See what was challenged, then build the allow rule for your IP list or a Skip rule for Super Bot Fight Mode.

## [How Cloudflare scores requests from bot to human](/blog/cloudflare-bot-score)

How Cloudflare Bot Management scores each request from 1 (bot) to 99 (human), the score groups, the engines behind it, a WAF rule using it and Turnstile's role.
