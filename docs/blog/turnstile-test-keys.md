---
title: 'Cloudflare Turnstile Test Keys: Site Keys and Secrets'
titleTemplate: false
description: 'All Cloudflare Turnstile test keys for localhost and CI: pick a case, copy the site key and secret, and see what siteverify really answered to each pair.'
headline: 'Turnstile test keys, and what each pair answers'
date: '2026-11-28'
keyword: 'turnstile test keys'
faq:
  [
    {
      'q': 'What are the Cloudflare Turnstile test keys?',
      'a': 'Site keys 1x00000000000000000000AA (passes), 2x00000000000000000000AB (fails) and 3x00000000000000000000FF (forces a challenge), plus invisible variants, and secret keys 1x, 2x and 3x0000000000000000000000000000000AA.',
    },
    {
      'q': 'Do Turnstile test keys work on localhost?',
      'a': 'Yes. Cloudflare says test keys work on any domain, including localhost, 127.0.0.1 and 0.0.0.0.',
    },
    {
      'q': 'Can I use a real secret key with a test site key?',
      'a': 'No. Test site keys produce a dummy token that production secret keys reject.',
    },
  ]
---

# Turnstile test keys, and what each pair answers

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time>, updated <time datetime="2026-12-30">30 December 2026</time></p>

<p class="lead">To test Turnstile on localhost, use the site key <code>1x00000000000000000000AA</code> with the secret <code>1x0000000000000000000000000000000AA</code>. Both are public keys from Cloudflare, they work on any domain and always pass. For the other cases, pick one here and copy the pair.</p>

<TestKeys />

The answers are the ones Cloudflare's siteverify API gave us on 30 December 2026. You can see the widget itself in the [Turnstile demo](/demo/).

## All test keys

Site keys go in the browser:

| Site key                   | Behaviour                                |
| -------------------------- | ---------------------------------------- |
| `1x00000000000000000000AA` | Always passes, visible                   |
| `2x00000000000000000000AB` | Always fails, visible                    |
| `1x00000000000000000000BB` | Always passes, invisible                 |
| `2x00000000000000000000BB` | Always fails, invisible                  |
| `3x00000000000000000000FF` | Forces an interactive challenge, visible |

Secret keys go on the server:

| Secret key                            | Siteverify answer                            |
| ------------------------------------- | -------------------------------------------- |
| `1x0000000000000000000000000000000AA` | Always passes                                |
| `2x0000000000000000000000000000000AA` | Always fails                                 |
| `3x0000000000000000000000000000000AA` | Token already spent (`timeout-or-duplicate`) |

Test site keys always make the same dummy token, `XXXX.DUMMY.TOKEN.XXXX`, and production secrets refuse it. So change both keys together. A pass from a test secret reports `example.com` as the hostname and has no `action` or `cdata` ([Cloudflare testing docs](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)).

## A test secret in production lets everyone in

Cloudflare's docs say that test secrets accept only the dummy token. When we tried it, the passing secret accepted any text:

```bash
curl -s https://challenges.cloudflare.com/turnstile/v0/siteverify \
  -d 'secret=1x0000000000000000000000000000000AA' \
  -d 'response=something-else'
```

```json
{
  "challenge_ts": "2026-12-30T05:32:44.041Z",
  "error-codes": [],
  "hostname": "example.com",
  "metadata": { "result_with_testing_key": true },
  "success": true
}
```

Only an empty token failed, with `missing-input-response`. A bot that sends any word in the token field would get through a live site that still runs on this secret. To catch it, look for `metadata.result_with_testing_key` in the answer and refuse it in production. The other two secrets are strict in the same way: `2x…` refuses every token and `3x…` calls every token a duplicate.

## Test keys with Playwright, Cypress and Selenium

Turnstile treats automated browsers as bots, so a real site key makes these tests fail at random. With a test key the widget gives the same result each time. We loaded the [demo page](/demo/) in headless Chrome with Playwright and got the dummy token from the `1x…AA` key and an error from the `2x…AB` key.

Wait for the hidden field before you submit the form:

```ts
await page.goto('http://localhost:3000/login');
await expect(page.locator('[name="cf-turnstile-response"]')).toHaveValue(/.+/);
await page.getByRole('button', { name: 'Log in' }).click();
```

## A full example: the form

```html
<script
  src="https://challenges.cloudflare.com/turnstile/v0/api.js"
  async
  defer
></script>

<form action="/auth/login" method="POST">
  <input name="email" type="email" />
  <div class="cf-turnstile" data-sitekey="1x00000000000000000000AA"></div>
  <button type="submit">Log in</button>
</form>
```

Open the page on `localhost`. The widget passes at once and adds a hidden `cf-turnstile-response` field holding the dummy token. Production site keys would refuse `localhost` with error 110200 unless you add it to the widget's hostnames.

## The NestJS backend

```bash
npm install nest-cloudflare-turnstile
```

```ts
import { Module } from '@nestjs/common';
import { TurnstileModule } from 'nest-cloudflare-turnstile';

@Module({
  imports: [
    TurnstileModule.forRoot({
      // 1x0000000000000000000000000000000AA locally, the real secret in production
      secretKey: process.env.TURNSTILE_SECRET_KEY,
    }),
  ],
})
export class AppModule {}
```

```ts
@Controller('auth')
export class AuthController {
  @Post('login')
  @TurnstileCaptcha()
  login() {
    return { ok: true };
  }
}
```

Start the app with `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` and submit the form. The guard sends the dummy token to Cloudflare's real siteverify endpoint, gets a pass, and the handler runs. The guard skips the hostname and action checks for results from test keys, because those never report real values (`metadata.result_with_testing_key` in the answer).

## Test the failure paths

Change one key at a time:

| Browser key                | Server secret                         | What you get                                                           |
| -------------------------- | ------------------------------------- | ---------------------------------------------------------------------- |
| `2x00000000000000000000AB` | any                                   | The widget fails, no token: 400 `Missing turnstile verification code.` |
| `1x00000000000000000000AA` | `2x0000000000000000000000000000000AA` | 400 `Invalid turnstile verification code.`                             |
| `1x00000000000000000000AA` | `3x0000000000000000000000000000000AA` | 400, with `timeout-or-duplicate` in the error codes                    |
| `3x00000000000000000000FF` | `1x0000000000000000000000000000000AA` | The visitor must click; then the handler runs                          |

This checks the error handling end to end without any mocks. The [error handling page](/error-handling) shows how to replace those 400 responses with your own exceptions.

## Unit tests without the network

For Jest or Vitest suites, swap the service for the stub the module ships:

```ts
import { Test } from '@nestjs/testing';
import {
  createTurnstileServiceStub,
  TurnstileService,
} from 'nest-cloudflare-turnstile';

const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
  .overrideProvider(TurnstileService)
  .useValue(createTurnstileServiceStub('fail'))
  .compile();
```

`'pass'`, `'fail'` and `'spent'` mirror the three test secrets, and an object lets you return a custom result, for example to test an action or `cdata`. Tests that are not about the captcha can turn the guard off with `skipIf`. Details on the [testing page](/testing).

## Before you ship

- Swap both keys for real ones from the dashboard. The module logs a warning if a test secret runs with `NODE_ENV=production`, because every token passes.
- Test hostname and action checks with real keys, since test results skip them.
- Turn on [`verifySecretOnStartup`](/turnstile-options#verifysecretonstartup) to catch a wrong secret at boot.

A runnable app with test keys is in the repository's [basic example](https://github.com/halitsever/nest-cloudflare-turnstile/tree/main/examples/basic).

## FAQ

### What are the Cloudflare Turnstile test keys?

Site keys 1x00000000000000000000AA (passes), 2x00000000000000000000AB (fails) and 3x00000000000000000000FF (forces a challenge), plus invisible variants, and secret keys 1x, 2x and 3x0000000000000000000000000000000AA.

### Do Turnstile test keys work on localhost?

Yes. Cloudflare says test keys work on any domain, including localhost, 127.0.0.1 and 0.0.0.0.

### Can I use a real secret key with a test site key?

No. Test site keys produce a dummy token that production secret keys reject.

## Related posts

- [Turnstile error codes, from 600010 to timeout-or-duplicate](/blog/turnstile-error-codes)
- [Setting up the Turnstile widget in the page](/blog/turnstile-widget-options)
- [Captcha checks belong on the server](/blog/verify-captcha-server-side)
- [All posts](/blog/)
