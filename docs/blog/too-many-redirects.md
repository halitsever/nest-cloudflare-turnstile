---
title: 'ERR_TOO_MANY_REDIRECTS: Find the Loop and Fix It'
titleTemplate: false
description: 'Too many redirects means two rules send your browser in a circle. Clear one cookie as a visitor, or paste one command as the owner and see which rule is wrong.'
headline: 'Too many redirects: find the loop and fix it'
date: '2026-12-28'
keyword: 'too many redirects'
faq:
  [
    {
      'q': 'What does too many redirects mean?',
      'a': 'The site sends your browser to another address, and that address sends it back or on again. After about 20 steps the browser stops and shows the error.',
    },
    {
      'q': 'How do I fix too many redirects in Gmail?',
      'a': 'Delete the cookies of google.com, close the tab and sign in again. If it works in a private window, an old cookie or an extension is the cause.',
    },
    {
      'q': 'How do I fix too many redirects in Safari?',
      'a': 'On a Mac, open Safari, Settings, Privacy, Manage Website Data, search for the site and remove it. On an iPhone, the list is in the settings of Safari under Advanced, Website Data.',
    },
    {
      'q': 'Is too many redirects a virus?',
      'a': 'No. In most cases a cookie or a setting of the site is wrong. Be careful only if the address bar shows sites that you did not open.',
    },
    {
      'q': 'Why does Cloudflare cause a redirect loop?',
      'a': 'In Flexible mode Cloudflare talks to your server over HTTP. If the server redirects HTTP to HTTPS, the visitor comes back through Cloudflare and gets the same redirect again. Full (strict) ends it.',
    },
  ]
---

# Too many redirects: find the loop and fix it

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-28">28 December 2026</time></p>

<p class="lead">"Redirected you too many times" means that a site sends your browser from one address to the next and never arrives. If you are visiting, delete the cookies of that site and try again. If the site is yours, the box below finds the loop.</p>

## If you are visiting the site

1. **Open the page in a private window.** If it works there, an old cookie or an extension is the cause.
2. **Delete the cookies of this one site.** You stay signed in everywhere else.
   - **Chrome:** Settings, Privacy and security, Third-party cookies, See all site data and permissions. Search for the site and delete it.
   - **Safari on a Mac:** Settings, Privacy, Manage Website Data.
   - **iPhone:** the settings of Safari, Advanced, Website Data.
3. **Check the clock** of your device. With a wrong date, sign-in cookies can expire at once.
4. **Turn off extensions** that change addresses or block cookies.
5. **Still there?** Then the site is broken for everyone. Tell the owner.

**Gmail, Google and other sign-in pages** pass you between several addresses, so an old cookie hits them first. For Gmail, delete the data of `google.com`, not only of `mail.google.com`, and sign in again.

## If the site is yours

<RedirectLoop />

On Windows, write `NUL` instead of `/dev/null`. What you paste stays in your browser. We tried it on 11 kinds of redirects on a local test server, over HTTP and HTTPS, and it named all of them correctly.

Clear your own cookies before you test in a browser, and remember that browsers keep a 301 redirect in the cache. A loop that you have fixed can still show up for you.

## Cloudflare: the Flexible mode

This one is easy to run into after you add a domain to Cloudflare:

1. The visitor opens `https://example.com`.
2. Cloudflare asks your server over plain HTTP, because the mode is Flexible.
3. Your server answers "use HTTPS" and the visitor starts again at step 1.

In the dashboard, open **SSL/TLS** and set the mode to **Full (strict)**. Your server needs a certificate for that. Cloudflare gives you a [free one for this purpose](https://developers.cloudflare.com/ssl/origin-configuration/origin-ca/). The other direction exists too: with Full, a server that sends HTTPS visitors back to HTTP makes a loop. Cloudflare describes [each case](https://developers.cloudflare.com/ssl/troubleshooting/too-many-redirects/).

## WordPress

- **Both addresses under Settings, General have to match** the address you want, with or without `www`, and with `https`. If you can't open the admin area, set them in `wp-config.php`:

```php
define( 'WP_HOME', 'https://example.com' );
define( 'WP_SITEURL', 'https://example.com' );
```

- **Behind a proxy**, WordPress doesn't see that the visitor used HTTPS. The [WordPress handbook](https://developer.wordpress.org/advanced-administration/security/https/) has this for `wp-config.php`. Use it only if the proxy sets the header itself:

```php
if ( strpos( $_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '', 'https' ) !== false )
    $_SERVER['HTTPS'] = 'on';
```

- **Redirect and SSL plugins** can fight each other. Rename the folder of one plugin in `wp-content/plugins` and that plugin is off.

## nginx behind a load balancer

The balancer takes HTTPS and passes HTTP on, so a plain redirect to HTTPS never ends. Ask for the header instead:

```nginx
if ($http_x_forwarded_proto = "http") {
    return 301 https://$host$request_uri;
}
```

## How many redirects are too many?

Chrome 159 gave up after 20 requests in our test. curl stops at 50 unless you say otherwise. A healthy page needs one or two, for example from `http` to `https` and from the short name to `www`. Each one costs the visitor time, so point old links straight to the last address.

## FAQ

### What does too many redirects mean?

The site sends your browser to another address, and that address sends it back or on again. After about 20 steps the browser stops and shows the error.

### How do I fix too many redirects in Gmail?

Delete the cookies of google.com, close the tab and sign in again. If it works in a private window, an old cookie or an extension is the cause.

### How do I fix too many redirects in Safari?

On a Mac, open Safari, Settings, Privacy, Manage Website Data, search for the site and remove it. On an iPhone, the list is in the settings of Safari under Advanced, Website Data.

### Is too many redirects a virus?

No. In most cases a cookie or a setting of the site is wrong. Be careful only if the address bar shows sites that you did not open.

### Why does Cloudflare cause a redirect loop?

In Flexible mode Cloudflare talks to your server over HTTP. If the server redirects HTTP to HTTPS, the visitor comes back through Cloudflare and gets the same redirect again. Full (strict) ends it.

## Related posts

- [Clear the DNS cache and HSTS rules in Chrome](/blog/chrome-net-internals)
- [Error 521: web server is down](/blog/cloudflare-error-521)
- [Error 522: connection timed out](/blog/cloudflare-error-522)
- [Error 1015: you are being rate limited](/blog/cloudflare-error-1015)
- [Please unblock challenges.cloudflare.com to proceed](/blog/unblock-challenges-cloudflare-com)
- [All posts](/blog/)
