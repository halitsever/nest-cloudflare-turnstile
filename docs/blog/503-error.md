---
title: '503 Error: What It Means, by the Message You See'
titleTemplate: false
description: "A 503 error means the server is there but can't answer now. Enter the words on the page to see which program sent it and what to do about it."
headline: '503 error: find out what sent it, and fix that'
date: '2026-12-29'
keyword: '503 error'
faq:
  [
    {
      'q': 'What does 503 Service Unavailable mean?',
      'a': "The server is running but can't take your request at the moment, because of too many visitors, maintenance or a stopped program. It is meant to be temporary.",
    },
    {
      'q': 'Is a 503 error my fault?',
      'a': "Almost never. The page comes from the site's server or a service in front of it. The exception is a limit: if you sent a lot of requests in a short time, wait a few minutes.",
    },
    {
      'q': 'How long does a 503 error last?',
      'a': 'An update or a restart takes minutes. If the site is still down after an hour, only its owner can do something.',
    },
    {
      'q': 'What is the difference between 502, 503 and 504?',
      'a': '502 means a server got a broken answer or none from the one behind it. 504 means the answer took too long. 503 means there is nothing to ask at the moment, or the server refuses on purpose.',
    },
    {
      'q': 'Does a 503 error hurt SEO?',
      'a': 'Not for a day or two, Google then takes it as a pause. If it lasts longer, Google crawls less and removes pages from its results.',
    },
  ]
---

# 503 error: find out what sent it, and fix that

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-29">29 December 2026</time></p>

<p class="lead">A 503 means that the server is there, but can't answer right now. If you are a visitor, wait a few minutes and reload. If it is your site, the wording on the page tells you which program sent it, and so where to look.</p>

<Error503 />

What you enter stays in your browser. We took the messages from the source code of these programs and from their documentation.

## You only want to open the site

1. Wait two minutes and reload. Many sites are back after a restart.
2. Did you reload many times or run a script? Then you may have hit a limit. Stop for ten minutes.
3. Try it on your phone without Wi-Fi. If it works there, your connection is blocked or limited, not the site.
4. Look for a status page, such as `status.` in front of the site's name.

Clearing cookies or restarting the router rarely helps. The page came from the server, so your connection works.

## 502, 503 or 504

They look alike, but they tell you different things. We put Caddy in front of an app that wasn't running:

| Setup                                | Error |
| ------------------------------------ | ----- |
| Caddy tries the app and fails        | 502   |
| Caddy has a health check that failed | 503   |

The app was equally dead both times. With a health check, the server knows there is nothing to ask and doesn't even try. So a 503 from a load balancer means: look at the health check first.

If Cloudflare is in front of the site and can't reach it, you get other numbers. A refused connection is [error 521](/blog/cloudflare-error-521), no answer in time is [error 522](/blog/cloudflare-error-522).

## Your own site shows a 503

Ask the server directly and look at the first lines:

```bash
curl -sI https://example.com
```

- **`server:`** often names the program that answered.
- **`retry-after:`** means someone sent the 503 on purpose, such as a maintenance page.

Then check in this order:

1. **Does the program behind it run?** PHP, Node.js, the container, the application pool.
2. **Is there a limit?** nginx answers with 503 when `limit_req` is reached, unless you set another number. For a limit, 429 is the better one: `limit_req_status 429;`.
3. **Is the server full?** Look at memory and at the number of PHP or app workers.
4. **What changed last?** A new plugin or a new version is the usual suspect. Go back one step.

On AWS, the Application Load Balancer sends a 503 when its target group has no registered targets.

## Send a 503 on purpose

During maintenance, a 503 is the right answer. With 200, Google could take your "Back soon" page for the real content. In a Caddyfile it looks like this:

```txt
example.com {
	@closed not path /robots.txt
	handle @closed {
		header Retry-After 3600
		respond "We are back at 15:00" 503
	}
	respond "User-agent: *"
}
```

We ran it: every page gives a 503, and `/robots.txt` a 200. That exception matters. [Google says](https://developers.google.com/search/docs/crawling-indexing/pause-online-business) that a 503 for `robots.txt` blocks all crawling, and that you should close a site this way for one or two days at most.

`Retry-After` is the number of seconds until it is worth trying again.

## FAQ

### What does 503 Service Unavailable mean?

The server is running but can't take your request at the moment, because of too many visitors, maintenance or a stopped program. It is meant to be temporary.

### Is a 503 error my fault?

Almost never. The page comes from the site's server or a service in front of it. The exception is a limit: if you sent a lot of requests in a short time, wait a few minutes.

### How long does a 503 error last?

An update or a restart takes minutes. If the site is still down after an hour, only its owner can do something.

### What is the difference between 502, 503 and 504?

502 means a server got a broken answer or none from the one behind it. 504 means the answer took too long. 503 means there is nothing to ask at the moment, or the server refuses on purpose.

### Does a 503 error hurt SEO?

Not for a day or two, Google then takes it as a pause. If it lasts longer, Google crawls less and removes pages from its results.

Sources: [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-503-service-unavailable), [Fastly's list of errors](https://www.fastly.com/documentation/guides/full-site-delivery/fastly-vcl/synthetic-errors-in-vcl/), [Microsoft on IIS](https://learn.microsoft.com/en-us/troubleshoot/developer/webapps/iis/health-diagnostic-performance/http-status-code), [Cloudflare on 503](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-503/) and [AWS on its load balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html), read on 29 December 2026.

## Related posts

- [Error 521: web server is down](/blog/cloudflare-error-521)
- [Error 522: connection timed out](/blog/cloudflare-error-522)
- [Error 1015: you are being rate limited](/blog/cloudflare-error-1015)
- [All posts](/blog/)
