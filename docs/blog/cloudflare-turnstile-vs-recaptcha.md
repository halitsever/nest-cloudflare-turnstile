---
title: 'Turnstile vs reCAPTCHA: Compare and Convert Your Code'
titleTemplate: false
description: 'Cloudflare Turnstile vs Google reCAPTCHA: price, page weight, score and token rules side by side. Paste your reCAPTCHA code and get the Turnstile version.'
headline: 'Cloudflare Turnstile vs Google reCAPTCHA, with a code converter'
date: '2026-11-28'
updated: '2027-01-01'
keyword: 'cloudflare turnstile vs recaptcha'
faq:
  [
    {
      'q': 'Is Cloudflare Turnstile better than reCAPTCHA?',
      'a': 'Turnstile has no image puzzles on its free plan and no cap on challenges. reCAPTCHA v3 gives a score that some apps rely on. If you need the score, Turnstile is not a direct replacement.',
    },
    {
      'q': 'Can Turnstile replace reCAPTCHA v3?',
      'a': 'Only if you treat the v3 score as a single pass or fail threshold. Turnstile returns valid or invalid, with no score.',
    },
    {
      'q': 'Do I need to change my backend when switching to Turnstile?',
      'a': 'Yes: the siteverify URL, the token field name and the result fields change. With NestJS, the migration guide maps each @nestlab/google-recaptcha option.',
    },
  ]
---

# Cloudflare Turnstile vs Google reCAPTCHA, with a code converter

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time>, updated <time datetime="2027-01-01">1 January 2027</time></p>

<p class="lead">Take Turnstile if you want a free check without image puzzles and without a monthly limit. Stay with reCAPTCHA v3 if your app uses its score, because Turnstile only answers yes or no. Moving a v2 form is mostly a change of names, and the converter below does that part.</p>

## Convert your reCAPTCHA code

Paste HTML, JavaScript or the server part. Everything happens in your browser, nothing is sent.

<RecaptchaConvert />

Cloudflare also has a shortcut for v2: load its script with `?compat=recaptcha` and change only the keys and the siteverify address ([migration docs](https://developers.cloudflare.com/turnstile/migration/recaptcha/)). That is quick for a test. The converted code is easier to read a year later, because it no longer says reCAPTCHA.

## Side by side

|                      | reCAPTCHA                                                     | Cloudflare Turnstile                                                                 |
| -------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Visitor experience   | v2: checkbox, sometimes image challenges. v3: nothing visible | Background challenge; a checkbox only when Managed mode needs one                    |
| Result               | v3 returns a score from 0.0 to 1.0                            | Valid or not; no score                                                               |
| Token lifetime       | Two minutes, verified once                                    | 300 seconds, verified once                                                           |
| Siteverify           | `https://www.google.com/recaptcha/api/siteverify`             | `https://challenges.cloudflare.com/turnstile/v0/siteverify`, POST only, form or JSON |
| Fields you can check | `hostname`; v3 adds `action` and `score`                      | `hostname`, `action`, `cdata`                                                        |
| Page weight, v2 test | 465 KB in 13 requests                                         | 337 KB in 3 requests                                                                 |
| Free tier            | Essentials: up to 10,000 assessments a month per organization | Up to 20 widgets, no cap on challenges                                               |
| Test keys            | Published by Google                                           | Five site keys and three secret keys                                                 |

The page weight is [our own measurement](/blog/hcaptcha-vs-recaptcha-vs-turnstile) with the public test keys. Turnstile's free plan limits are broken down in [Turnstile pricing](/blog/cloudflare-turnstile-pricing).

Sources, as of November 2026: [reCAPTCHA v3](https://developers.google.com/recaptcha/docs/v3), [reCAPTCHA verify](https://developers.google.com/recaptcha/docs/verify), [reCAPTCHA tiers](https://docs.cloud.google.com/recaptcha/docs/compare-tiers), [Turnstile validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/).

## The score is the real difference

reCAPTCHA v3 does not decide for you. It returns a number, and Google suggests 0.5 as a default threshold. Apps often build rules around it: a low score asks for a second factor, a very low one blocks. Turnstile has no equivalent. Cloudflare either accepts the token or does not, and the decision of how hard to challenge happens inside the widget.

So the switch is easy for apps that use reCAPTCHA v2 or treat the v3 score as pass or fail at one threshold. Apps that branch on several score ranges need a different signal for the grey zone, such as rate limits. Turnstile's Enterprise plan adds an [Ephemeral ID](/advanced#ephemeral-ids), a short-lived device ID that suits rate limits.

## From reCAPTCHA v3

v3 has no widget in the page. Turnstile always needs an element, even when visitors see nothing. Put it in the form and read the token in a callback:

```html
<script
  src="https://challenges.cloudflare.com/turnstile/v0/api.js"
  async
  defer
></script>
<script>
  function onToken(token) {
    // the same place where v3's .then(token => ...) was
  }
</script>

<div
  class="cf-turnstile"
  data-sitekey="YOUR_TURNSTILE_SITE_KEY"
  data-action="login"
  data-callback="onToken"
></div>
```

For a check nobody sees, choose the invisible type when you create the widget in the Cloudflare dashboard. Inside a form you don't need the callback: the token is sent as the field `cf-turnstile-response`.

## Front-end differences

- Field name: `g-recaptcha-response` becomes `cf-turnstile-response`.
- Script: Turnstile loads from `challenges.cloudflare.com`. Cloudflare asks you not to proxy or cache it.
- Empty answer: `turnstile.getResponse()` gives `undefined` while there is no token, where old code often tests `.length === 0`. That line then stops with an error.
- Labels: reCAPTCHA v3 actions allow letters, digits, slashes and underscores. Turnstile's `data-action` allows up to 32 letters, digits, `_` and `-`, so an action with a slash must be renamed.

## Back-end differences

- Turnstile's siteverify accepts only POST, while reCAPTCHA's also takes GET with query parameters.
- Turnstile accepts an `idempotency_key`, so a retry after a network error is not mistaken for a reused token.
- Turnstile returns `cdata`, a value up to 255 characters you set on the widget, which you can use to bind a token to a session.

## In a NestJS app

With `@nestlab/google-recaptcha` and nest-cloudflare-turnstile the shape stays the same: a module with `forRoot`, a guard decorator, a result decorator. `score` has no counterpart, and the action list moves to `expectedAction`. The [migration guide](/from-google-recaptcha) has the full mapping of options, decorators and error codes, so it is not repeated here.

Tests change too. Turnstile's test keys skip the real challenge, and the module ships `createTurnstileServiceStub` for unit tests. See [testing with test keys](/blog/turnstile-test-keys) or try the keys on the [live demo](/demo/).

## FAQ

### Is Cloudflare Turnstile better than reCAPTCHA?

Turnstile has no image puzzles on its free plan and no cap on challenges. reCAPTCHA v3 gives a score that some apps rely on. If you need the score, Turnstile is not a direct replacement.

### Can Turnstile replace reCAPTCHA v3?

Only if you treat the v3 score as a single pass or fail threshold. Turnstile returns valid or invalid, with no score.

### Do I need to change my backend when switching to Turnstile?

Yes: the siteverify URL, the token field name and the result fields change. With NestJS, the migration guide maps each @nestlab/google-recaptcha option.

## Related posts

- [hCaptcha vs reCAPTCHA vs Turnstile, measured and compared](/blog/hcaptcha-vs-recaptcha-vs-turnstile)
- [reCAPTCHA alternatives: filter seven by what you need](/blog/recaptcha-alternatives)
- [Captcha checks belong on the server](/blog/verify-captcha-server-side)
- [All posts](/blog/)
