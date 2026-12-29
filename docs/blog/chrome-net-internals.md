---
title: 'Chrome Net Internals: Clear DNS, Sockets and HSTS'
titleTemplate: false
description: "Open chrome://net-internals/#dns to clear Chrome's DNS cache. We recorded why that alone often changes nothing, and which button you need for your problem."
headline: 'chrome://net-internals: clear the DNS cache and more'
date: '2026-12-29'
keyword: 'chrome net internals dns'
faq:
  [
    {
      'q': 'How do I open Chrome net internals?',
      'a': "Type chrome://net-internals/#dns into the address bar and press Enter. A link on a website can't open it, Chrome blocks that.",
    },
    {
      'q': 'How do I know that the DNS cache was cleared?',
      'a': 'Chrome shows no message. If you pressed Clear host cache, it is done.',
    },
    {
      'q': 'Does net internals show my browsing history?',
      'a': "No. The page has a button to empty the DNS cache, but it doesn't list the names in it. Clearing it doesn't touch your history either.",
    },
    {
      'q': 'Where are the events in net internals?',
      'a': 'Google removed them. To record what Chrome does on the network, open chrome://net-export and view the file with the netlog viewer.',
    },
    {
      'q': 'Is it safe to press these buttons?',
      'a': 'Yes. Chrome looks up addresses again and opens new connections. Downloads and calls that are running may break when you flush the sockets.',
    },
  ]
---

# chrome://net-internals: clear the DNS cache and more

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-29">29 December 2026</time></p>

<p class="lead">Copy <code>chrome://net-internals/#dns</code> into the address bar, press Enter, then click <strong>Clear host cache</strong>. If that didn't help, you are probably on an old connection, and that is a different button.</p>

<NetInternals />

## Why clearing the DNS cache often changes nothing

We let Chrome 159 write down its network activity, opened the same site again and again, and pressed one button in between:

| Before the visit       | New DNS lookup | New connection |
| ---------------------- | -------------- | -------------- |
| Nothing                | No             | No             |
| **Clear host cache**   | Yes            | **No**         |
| **Flush socket pools** | **No**         | Yes            |
| Both                   | Yes            | Yes            |

After **Clear host cache**, Chrome did ask for the address again. Then it went on using the connection that was still open, to the old server. If a site has moved, you need both buttons.

There is one more cache. The recording also shows that Chrome didn't ask the internet for the address. It asked the computer, and the computer has a list of its own. That is why the steps above start in the terminal.

## What is on each page

| Address after chrome://net-internals/ | What you can do there                                     |
| ------------------------------------- | --------------------------------------------------------- |
| `#dns`                                | Look up a name, clear the host cache                      |
| `#sockets`                            | Close idle connections or all of them                     |
| `#hsts`                               | See, add and delete rules that force https                |
| `#proxy`                              | Read the proxy settings again, forget proxies that failed |
| `#sharedDictionary`                   | Empty the store for compression dictionaries              |
| `#events`                             | Nothing any more, see below                               |

Older guides describe a list of events, a **Capture** tab or a list of cached names. They are gone. The page for events now sends you to `chrome://net-export`, which saves a log file.

## Chrome keeps going to https

A site can tell Chrome to use only https for a long time. The rule is called HSTS. It is a nuisance if you switched https off on a test site, or used a name such as `shop.test` for two projects.

1. Open `chrome://net-internals/#hsts`.
2. Type the name under **Query HSTS domain** and press **Query**.
3. Look at the answer:
   - `dynamic_sts_domain` has the name: the site set the rule itself. Delete it at the bottom of the page.
   - `static_sts_domain` has the name: it is on the list inside Chrome. We tried to delete `github.com`, and it was still there afterwards.

Whole endings such as `.dev` and `.app` are on that list. For a test site without a certificate, use `localhost` or a name that ends in `.test`.

If Chrome still jumps to https and the query says **Not found**, a redirect is behind it. [Too many redirects](/blog/too-many-redirects) shows how to look at it.

## The address can't be found

`DNS_PROBE_FINISHED_NXDOMAIN` means that the DNS server doesn't know the name. An empty cache only helps if the name is new or was repaired a moment ago. Otherwise:

- Check the spelling, and try the name with and without `www`.
- Open the site on your phone with Wi-Fi switched off. If it works there, your DNS server is the problem.
- Look up the name with another DNS server: `nslookup example.com 1.1.1.1`.
- If nobody finds it, the domain has expired or has no DNS record. Only its owner can fix that.

If the name is found but the site shows a Cloudflare error, your computer is fine. See [error 521](/blog/cloudflare-error-521) and [error 522](/blog/cloudflare-error-522).

## After you changed your DNS records

Your own caches are only the last part. Each DNS server keeps the old address until its time runs out, and the record says how long that is:

```bash
nslookup -debug example.com 1.1.1.1
```

Look for `ttl`. With a value of 3600, it takes up to an hour. Lower it a day before the next move, and the change goes through in minutes.

## FAQ

### How do I open Chrome net internals?

Type chrome://net-internals/#dns into the address bar and press Enter. A link on a website can't open it, Chrome blocks that.

### How do I know that the DNS cache was cleared?

Chrome shows no message. If you pressed Clear host cache, it is done.

### Does net internals show my browsing history?

No. The page has a button to empty the DNS cache, but it doesn't list the names in it. Clearing it doesn't touch your history either.

### Where are the events in net internals?

Google removed them. To record what Chrome does on the network, open chrome://net-export and view the file with the netlog viewer.

### Is it safe to press these buttons?

Yes. Chrome looks up addresses again and opens new connections. Downloads and calls that are running may break when you flush the sockets.

## Related posts

- [Too many redirects: find the loop and fix it](/blog/too-many-redirects)
- [Error 521: web server is down](/blog/cloudflare-error-521)
- [Unblock challenges.cloudflare.com](/blog/unblock-challenges-cloudflare-com)
- [All posts](/blog/)
