---
title: 'Cloudflare Turnstile in React, Vue, Angular, React Native'
titleTemplate: false
description: 'Add Cloudflare Turnstile to React, Next.js, Vue, Angular or React Native: which package to use, a form that sends the token, and how your backend checks it.'
---

# Add Cloudflare Turnstile to a React, Next.js, Vue, Angular or React Native app

Install the Turnstile component for your framework, put it in the form and send its token to your backend with the request. The backend has to check the token with Cloudflare, because a widget on its own protects nothing.

| Framework           | Package                                                                                                       | Latest           |
| ------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------- |
| React, Next.js      | [@marsidev/react-turnstile](https://www.npmjs.com/package/@marsidev/react-turnstile)                          | 1.8.0, Dec 2026  |
| Vue 3               | [vue-turnstile](https://www.npmjs.com/package/vue-turnstile)                                                  | 1.0.11, Aug 2024 |
| Nuxt                | [@nuxtjs/turnstile](https://www.npmjs.com/package/@nuxtjs/turnstile)                                          | 1.1.3, May 2026  |
| Angular 16 or later | [ngx-turnstile](https://www.npmjs.com/package/ngx-turnstile)                                                  | 1.0.0, Jul 2026  |
| React Native        | [react-native-webview](https://www.npmjs.com/package/react-native-webview) and [your own page](#react-native) | 17.2.0, Dec 2026 |

Versions are from npm on 31 December 2026. All of these packages come from the community or from other projects. Cloudflare [lists the web ones](https://developers.cloudflare.com/turnstile/community-resources/) and recommends `@marsidev/react-turnstile` for React.

The examples send the token to a NestJS API that uses this package. With another backend the frontend code stays the same, and you [check the token yourself](./blog/verify-captcha-server-side).

## How the token reaches the backend

In a plain HTML form, the widget hands the token to the guard for you, as [Get started](./get-started#send-the-token-from-the-browser) shows. With a frontend framework, read the token from its Turnstile component and send it in the `cf-turnstile-response` header, which the guard reads by default.

Cloudflare accepts each token once. Reset the widget after a request, so the next request gets a fresh token.

While you develop, use Cloudflare's [test site key](./blog/turnstile-test-keys) `1x00000000000000000000AA`. It always passes and works on localhost.

## React

```bash
npm install @marsidev/react-turnstile
```

[@marsidev/react-turnstile](https://github.com/marsidev/react-turnstile) gives you the token through a ref:

```tsx
import { Turnstile } from '@marsidev/react-turnstile';
import type { TurnstileInstance } from '@marsidev/react-turnstile';
import { useRef, type FormEvent } from 'react';

export function LoginForm() {
  const turnstile = useRef<TurnstileInstance | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await fetch('/auth/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-turnstile-response': turnstile.current?.getResponse() ?? '',
      },
      body: JSON.stringify({ email: form.get('email') }),
    });
    turnstile.current?.reset();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" />
      <Turnstile ref={turnstile} siteKey="YOUR_SITE_KEY" />
      <button type="submit">Log in</button>
    </form>
  );
}
```

## Next.js

The React component runs only in the browser, so the file with the form starts with `'use client'`. If the form posts to a Server Action that calls your Nest API, the widget's hidden field arrives in the form data. Pass it on in the header:

```ts
'use server';

export async function logIn(form: FormData) {
  await fetch(`${process.env.API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'cf-turnstile-response': String(form.get('cf-turnstile-response') ?? ''),
    },
    body: JSON.stringify({ email: form.get('email') }),
  });
}
```

The API then sees the Next.js server as the client. If you use [`remoteIp`](./turnstile-options#remoteip), forward the visitor's address in a header of your own and read it there.

## Vue

```bash
npm install vue-turnstile
```

[vue-turnstile](https://github.com/ruigomeseu/vue-turnstile) binds the token with `v-model`:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import VueTurnstile from 'vue-turnstile';

const email = ref('');
const token = ref('');

async function logIn() {
  await fetch('/auth/login', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'cf-turnstile-response': token.value,
    },
    body: JSON.stringify({ email: email.value }),
  });
}
</script>

<template>
  <form @submit.prevent="logIn">
    <input v-model="email" type="email" />
    <VueTurnstile site-key="YOUR_SITE_KEY" v-model="token" />
    <button type="submit">Log in</button>
  </form>
</template>
```

To reset the widget, call the component's `reset()` method through a template ref. A token lasts 5 minutes, and the `reset-interval` prop fetches a new one after the number of milliseconds you give it.

## Angular

```bash
npm install ngx-turnstile
```

[ngx-turnstile](https://github.com/verto-health/ngx-turnstile) emits the token from its `resolved` output:

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { NgxTurnstileComponent } from 'ngx-turnstile';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [NgxTurnstileComponent],
  template: `
    <input #email type="email" />
    <ngx-turnstile
      siteKey="YOUR_SITE_KEY"
      (resolved)="token = $event"
    ></ngx-turnstile>
    <button [disabled]="!token" (click)="logIn(email.value)">Log in</button>
  `,
})
export class LoginComponent {
  private readonly http = inject(HttpClient);
  token: string | null = null;

  logIn(email: string) {
    this.http
      .post(
        '/auth/login',
        { email },
        { headers: { 'cf-turnstile-response': this.token ?? '' } },
      )
      .subscribe();
  }
}
```

The component resets itself when its token expires and then emits `null`.

In a reactive or template-driven form, import `NgxTurnstileFormsModule` too. Then `formControlName` or `ngModel` works on `<ngx-turnstile>`.

## React Native

Turnstile needs a browser, so it [does not run in a native app directly](https://developers.cloudflare.com/turnstile/get-started/mobile-implementation/). Put the widget on a small page on your own domain, open that page in a WebView and pass the token back to the app.

The page, for example `https://example.com/turnstile.html`:

```html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<script
  src="https://challenges.cloudflare.com/turnstile/v0/api.js"
  async
  defer
></script>
<div
  class="cf-turnstile"
  data-sitekey="YOUR_SITE_KEY"
  data-callback="sendToken"
></div>
<script>
  function sendToken(token) {
    window.ReactNativeWebView.postMessage(token);
  }
</script>
```

The screen in the app:

```tsx
import { useRef, useState } from 'react';
import { Button, View } from 'react-native';
import { WebView } from 'react-native-webview';

export function LoginScreen({ email }: { email: string }) {
  const webView = useRef<WebView>(null);
  const [token, setToken] = useState('');

  async function logIn() {
    await fetch('https://api.example.com/auth/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-turnstile-response': token,
      },
      body: JSON.stringify({ email }),
    });
    setToken('');
    webView.current?.reload();
  }

  return (
    <View>
      <WebView
        ref={webView}
        source={{ uri: 'https://example.com/turnstile.html' }}
        onMessage={(event) => setToken(event.nativeEvent.data)}
        javaScriptEnabled
        domStorageEnabled
        style={{ height: 80 }}
      />
      <Button title="Log in" disabled={!token} onPress={logIn} />
    </View>
  );
}
```

Add the page's domain to the widget's hostnames in the Cloudflare dashboard. Keep the WebView's user agent the same for the whole session, because Cloudflare says that changing it makes the challenge fail. We ran the page in Chrome with a test key and a stand-in for the app. We have not run it on a phone.

There is also a package called [react-native-turnstile](https://www.npmjs.com/package/react-native-turnstile). Its readme says it loads a page hosted on `turnstile.1337707.xyz` and asks you to add that domain to your widget. With your own page, the token only passes through your domain.

## When the backend rejects the token

- **The token was used before.** Each token works once. Reset the widget after every request, also after a failed one.
- **The token is too old.** It expires after 5 minutes. Leave the component's automatic refresh on, or reset the widget before you send the form.
- **The header is empty.** The form was sent before the widget finished. Keep the button disabled until there is a token.
- **The browser blocks the header.** When the API is on another domain, `cf-turnstile-response` has to be allowed in your CORS settings. In NestJS that is `allowedHeaders` in `enableCors()`, if you set that option.

The [error codes page](./blog/turnstile-error-codes) explains what Cloudflare returns in each case.
