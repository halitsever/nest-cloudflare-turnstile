---
title: 'Please Unblock challenges.cloudflare.com to Proceed: Fix'
titleTemplate: false
description: 'Two quick tests show what blocks challenges.cloudflare.com: an extension, your VPN or the network. Then get the exact fix for Chrome, iPhone, Android and more.'
headline: 'Please unblock challenges.cloudflare.com to proceed: how to fix it'
date: '2026-11-28'
updated: '2027-01-01'
keyword: 'please unblock challenges.cloudflare.com to proceed'
faq:
  [
    {
      'q': 'What is challenges.cloudflare.com?',
      'a': "It is Cloudflare's own domain for bot checks. Websites load the Turnstile script and its frame from it. A site that uses Turnstile cannot verify you if your browser cannot reach it.",
    },
    {
      'q': 'How do I unblock challenges.cloudflare.com?',
      'a': 'Open the page in a private window first. If it works there, turn off your ad blocker or privacy extension for that site, or allow challenges.cloudflare.com in it. If it does not, turn off your VPN, try mobile data, and check DNS filters such as Pi-hole or AdGuard Home.',
    },
    {
      'q': 'Why does ChatGPT ask me to unblock challenges.cloudflare.com?',
      'a': 'Because the bot check it uses did not load in your browser. The cause is usually an extension, a VPN or a filter on your side. If it starts on every device at once, look for an outage on status.openai.com and cloudflarestatus.com.',
    },
    {
      'q': 'Is challenges.cloudflare.com safe?',
      'a': 'Yes, it belongs to Cloudflare. Be careful with pages that ask you to paste commands to prove you are human: that is a scam, not Cloudflare.',
    },
  ]
---

# Please unblock challenges.cloudflare.com to proceed: how to fix it

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time>, updated <time datetime="2027-01-01">1 January 2027</time></p>

<p class="lead">The message means a website tried to run a Cloudflare bot check and your browser could not load it. Usually an ad blocker, a privacy extension, a VPN or a DNS filter is in the way. Open the page in a private window: if it works there, an extension is the cause, and you only need to turn it off for that one site.</p>

## Test whether it is blocked in your browser

The button loads Cloudflare's script and runs a check with its public test key. Nothing loads from Cloudflare until you press it, and this page stores nothing.

<ChallengeCheck />

"Not blocked here" means your browser can reach the domain. It does not mean the other site will accept you, because this test key always passes.

## Find what blocks it

Two tests are enough to separate an extension from a network filter. Try the page in a private window, then on another network such as mobile data, and choose what happened.

<BlockFinder />

## The quick fixes, in order

1. **Reload the page once.** A single failed request is enough to show the message.
2. **Open it in a private or incognito window.** Extensions are normally off there. If the page works, go to [ad blockers and extensions](#ad-blockers-and-extensions-in-chrome-edge-and-firefox).
3. **Turn off your VPN or proxy** and reload.
4. **Switch networks,** for example from Wi-Fi to mobile data. If that helps, the block is on [the network or in a DNS filter](#dns-filters-and-work-or-school-networks).
5. **Try another browser or device,** and update the one you use.
6. **Check for an outage** if it appeared on all your devices at the same moment. [Cloudflare's status page](https://www.cloudflarestatus.com/) lists "Challenge Platform" and "Turnstile" separately.

These match the steps in Cloudflare's own [troubleshooting page](https://developers.cloudflare.com/cloudflare-challenges/troubleshooting/challenge-solve-issues/).

## Ad blockers and extensions in Chrome, Edge and Firefox

You don't have to remove the extension. Turn it off for the site that shows the message, then reload:

1. Click the ad blocker's icon in the toolbar while the site is open.
2. Use its switch for the current site. Most blockers have one.
3. If the message stays, go through the other extensions. In Chrome, open **More › Extensions › Manage extensions** and turn them off one at a time, reloading after each.

Script blockers, fingerprinting protection and canvas blockers cause this as well as ad blockers do. In those, allow `challenges.cloudflare.com` for scripts and frames.

JavaScript has to be on. In Chrome, check **Settings › Privacy and security › Site settings › JavaScript**.

## On iPhone and iPad

- **Use a private tab.** Apple says extensions with access to browsing data are [turned off in Private Browsing](https://support.apple.com/guide/iphone/browse-the-web-privately-iphb01fc3c85/ios) by default, so this is the fastest way to rule them out.
- **Show your IP address to the site.** With iCloud Private Relay on, tap the Page Menu button in Safari's address bar, then [Show IP Address](https://support.apple.com/en-us/102022).
- **Turn off VPN and ad-blocking apps.** Many of them filter DNS for the whole phone, so changing browser does not help.
- **Leave the in-app browser.** If you opened the link inside another app, open it in Safari or Chrome. Cloudflare says in-app browsers often restrict JavaScript.

## On Android

Open the page in an incognito tab, then turn off VPN and ad-blocking apps. If you set up a filtering DNS, it is under **Settings › Network & internet › Private DNS**. Switch it to automatic, reload, and allow the domain in the filter if that was the cause.

## When ChatGPT shows the message

ChatGPT uses the same kind of check, so the fixes above apply. OpenAI's [error guide](https://help.openai.com/en/articles/7996703-troubleshooting-chatgpt-error-messages) suggests much the same for pages that fail to load: a private window, extensions off, and VPN or secure DNS tools off.

If it starts for everyone at once, wait. On 18 November 2025 Cloudflare had an outage from 11:20 to 17:06 UTC, and its [report](https://blog.cloudflare.com/18-november-2025-outage/) lists Turnstile as one of the services that failed to load. No browser setting would have fixed that. Look at [OpenAI's status page](https://status.openai.com/) and Cloudflare's before you change anything.

## DNS filters and work or school networks

- **Pi-hole, AdGuard Home or NextDNS:** search the query log for `challenges.cloudflare.com` and add it to the allowlist.
- **Antivirus or a firewall with web filtering:** look for the domain in its blocked list.
- **A network you don't manage:** ask the administrator to allow `challenges.cloudflare.com`. Many sites need it for sign-in forms.

To check by hand, open `https://challenges.cloudflare.com/turnstile/v0/api.js` in a new tab. JavaScript code means the script is reachable. A block page or an error means something stops it.

## The same message in other languages

Cloudflare shows its checks in the language of the browser, so you may see one of these. The cause is the same.

| Language   | Message and first step                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| French     | **Débloquez challenges.cloudflare.com pour continuer.** Ouvrez la page en navigation privée. Si elle fonctionne, désactivez votre bloqueur de publicités pour ce site.         |
| Portuguese | **Desbloqueie challenges.cloudflare.com para continuar.** Abra a página em uma janela anônima. Se funcionar, desative o bloqueador de anúncios nesse site.                     |
| German     | **Lassen Sie challenges.cloudflare.com zu, um fortzufahren.** Öffnen Sie die Seite in einem privaten Fenster. Klappt es dort, schalten Sie den Werbeblocker für die Seite aus. |
| Spanish    | **Desbloquee challenges.cloudflare.com para continuar.** Abra la página en una ventana privada. Si funciona, desactive el bloqueador de anuncios en ese sitio.                 |

## What the domain does

A site that uses Turnstile loads a script from `challenges.cloudflare.com`, and the script opens a small frame from the same address. The frame checks the browser and hands the page a token, which the site's server verifies with Cloudflare ([how Turnstile works](/blog/what-is-cloudflare-turnstile)). Cloudflare's full-screen "Verifying you are human" pages run on the same platform.

This is what happened to a test page in headless Chrome on 28 November 2026, with different parts blocked:

| What was blocked                       | Result                                                                       |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| Nothing                                | The widget returned a token within a few seconds.                            |
| All of `challenges.cloudflare.com`     | The `api.js` script failed to load, so no widget appeared at all.            |
| Everything on the host except `api.js` | The widget appeared, then reported error `300030` after about half a minute. |

So the same block can look like a missing box, an endless spinner or a number. [Turnstile error codes](/blog/turnstile-error-codes) explains the numbers.

If nothing here helps, contact the website, not Cloudflare. Send them the error code and the Ray ID if the page shows one.

## If it is your website

The most common self-inflicted cause is a Content Security Policy. Cloudflare's [CSP reference](https://developers.cloudflare.com/turnstile/reference/content-security-policy/) asks for `https://challenges.cloudflare.com` in both `script-src` and `frame-src`, or a nonce on the `api.js` tag with `strict-dynamic`. A policy that allows the script but not the frame gives you the third row of the table above. Cloudflare also asks you not to proxy or cache `api.js` and to load it from its own URL.

On the server, a visitor who could not load the widget sends no token. With this site's NestJS guard, such a request gets `400 Bad Request` with the message `Missing turnstile verification code.`, before any call to Cloudflare, unless you set your own `exceptionFactory`. Show that case to users as "the security check could not load" with a hint to allow the domain, rather than a generic failure; [error handling](/error-handling) shows how to map the guard's failures to your own responses.

## Related warning signs

Cloudflare's checks ask, at most, for a click. A page that tells you to press keys, open a Run dialog or paste a command "to verify you are human" is a scam that copies the look of a captcha. The e-captcha-solver blog covers it in [fake captcha scams](https://projects.halit.org/e-captcha-solver/blog/fake-captcha-scam).

## FAQ

### What is challenges.cloudflare.com?

It is Cloudflare's own domain for bot checks. Websites load the Turnstile script and its frame from it. A site that uses Turnstile cannot verify you if your browser cannot reach it.

### How do I unblock challenges.cloudflare.com?

Open the page in a private window first. If it works there, turn off your ad blocker or privacy extension for that site, or allow challenges.cloudflare.com in it. If it does not, turn off your VPN, try mobile data, and check DNS filters such as Pi-hole or AdGuard Home.

### Why does ChatGPT ask me to unblock challenges.cloudflare.com?

Because the bot check it uses did not load in your browser. The cause is usually an extension, a VPN or a filter on your side. If it starts on every device at once, look for an outage on status.openai.com and cloudflarestatus.com.

### Is challenges.cloudflare.com safe?

Yes, it belongs to Cloudflare. Be careful with pages that ask you to paste commands to prove you are human: that is a scam, not Cloudflare.

## Related posts

- [Error 1015: you are being rate limited](/blog/cloudflare-error-1015)
- [Verifying you are human: find out why it is stuck](/blog/verifying-you-are-human)
- [Turnstile error codes, from 600010 to timeout-or-duplicate](/blog/turnstile-error-codes)
- [The \_\_cf_bm cookie: what it does and how to read its value](/blog/cf-bm-cookie)
- [Too many redirects: find the loop and fix it](/blog/too-many-redirects)
- [All posts](/blog/)
