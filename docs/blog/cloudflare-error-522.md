---
title: 'Error 522: Connection Timed Out. What It Means and Fixes'
titleTemplate: false
description: "Error 522 means Cloudflare got no answer from the website's server. What visitors can do, and one command that shows site owners where the connection stops."
headline: 'Error 522: connection timed out'
date: '2026-12-28'
keyword: '522 error'
faq:
  [
    {
      'q': 'What does error 522 mean?',
      'a': "Cloudflare stands between you and the website. It tried to reach the website's own server and got no answer in time. Your connection to Cloudflare worked, or you would not see the page.",
    },
    {
      'q': 'How do I fix error 522 as a visitor?',
      'a': "You can't fix it from your side. Wait a few minutes and reload once. If it stays, look for a status page or tell the website, because only its owner can repair the server.",
    },
    {
      'q': 'Is error 522 my fault?',
      'a': "No, unless the website is yours. The time ran out between Cloudflare and the website's server.",
    },
    {
      'q': 'How long does error 522 last?',
      'a': 'Until the server answers again. After a short overload that can be a minute. A wrong address or a firewall rule stays until the owner changes it.',
    },
    {
      'q': 'What is the difference between error 522 and 524?',
      'a': "With 522 the server doesn't answer the connection. With 524 it does, but the page takes longer than 125 seconds to come.",
    },
    {
      'q': 'Can I raise the Cloudflare timeout for error 522?',
      'a': 'No. Cloudflare lists both limits, 19 seconds for the connection and 90 seconds for an answer to it, as not configurable.',
    },
  ]
---

# Error 522: connection timed out

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-28">28 December 2026</time></p>

<p class="lead">Error 522 means that Cloudflare got no answer from the website's own server. If you are only visiting, nothing on your device is broken. Wait a few minutes and reload once.</p>

If the site is yours, go to [finding the cause](#if-the-site-is-yours).

## If you are visiting the site

1. **Wait a few minutes, then reload once.** A server that is overloaded for a moment often comes back by itself.
2. **Look for a status page** or the site's social media. Blooket, a shop or a school portal behind Cloudflare shows the same page when its server doesn't answer.
3. **Tell the owner if it stays.** Send a screenshot with the Ray ID from the bottom of the page.

Clearing cookies or restarting the router doesn't help. The connection that failed is the one between Cloudflare and the site.

**In Roblox, 522 is something else.** Roblox has its own numbers inside the game, and its [developer documentation](https://create.roblox.com/docs/reference/engine/enums/ConnectionError) lists 522 as `PlacelaunchUserLeft`. The person you tried to join has left, so join another server.

## If the site is yours

Ask your server directly, without Cloudflare. Put in your domain twice and the address of your server, and run this from a computer that is **not** the server:

```bash
curl -skS -o /dev/null -w '%{http_code}\n' --connect-timeout 19 -m 125 \
  --resolve example.com:443:203.0.113.7 https://example.com/
```

The server's address is in your hosting panel. If your SSL mode in Cloudflare is **Flexible**, use port 80 and `http://` instead, because Cloudflare does so too.

We caused each failure with a test server and an address that never answers. The last column follows Cloudflare's documentation:

| curl says                              | What is wrong                                                          | Cloudflare shows |
| -------------------------------------- | ---------------------------------------------------------------------- | ---------------- |
| `Timeout was reached` while connecting | [Wrong address, or a firewall drops you](#the-connection-times-out)    | 522              |
| `SSL connection timeout`               | [The server hangs](#the-server-hangs)                                  | 522 or 525       |
| `Couldn't connect to server`, at once  | Nothing listens on this port. Start the web server                     | 521              |
| `0 bytes received`                     | [The page is too slow](#error-524-is-the-slow-version)                 | 524              |
| A number, such as `200`                | [Only Cloudflare is blocked](#it-works-for-you-but-not-for-cloudflare) | 522              |

## The connection times out

- **Compare the address.** In Cloudflare, open **DNS** and look at the A and AAAA records. After a move to a new server, the old address is easily left behind, and a wrong AAAA record is even easier to miss. Delete the AAAA record if your server has no IPv6.
- **Check that the server is on.** Open the console in your hosting panel. If you can't log in there either, restart it.
- **Open ports 80 and 443.** Cloud providers have a second firewall outside the server, called security group or network rules. Both have to let the ports through.

## It works for you, but not for Cloudflare

Cloudflare names blocked addresses as [the most common cause](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-522/). All your visitors reach the server through a few Cloudflare ranges, so a protection tool sees one address with a lot of traffic and shuts it out.

- **fail2ban, CSF or a security plugin** may have banned a Cloudflare address. `sudo fail2ban-client banned` lists what fail2ban blocks.
- **A rule for a country or a data centre** at the hosting provider can cover Cloudflare's addresses too. Ask them to allow all ranges.

Let the [published ranges](https://www.cloudflare.com/ips/) through. With ufw:

```bash
for ip in $(curl -s https://www.cloudflare.com/ips-v4) $(curl -s https://www.cloudflare.com/ips-v6); do
  sudo ufw allow proto tcp from "$ip" to any port 80,443
done
```

This adds 20 or so rules. So that it doesn't happen again, make your web server log the [visitor's real address](https://developers.cloudflare.com/support/troubleshooting/restoring-visitor-ips/restoring-original-visitor-ips/), or the next ban hits Cloudflare again.

## The server hangs

The connection opens and then nothing comes. That is a server without free workers or memory. While it happens, look at:

```bash
uptime
free -h
sudo ss -s
```

A load far above the number of processors, no memory left, or thousands of connections point to the cause. Restarting the web server ends it for now. A lasting fix is more workers or memory, caching for the slow pages, or a [limit on bots](/blog/cloudflare-bot-fight-mode).

## Pages, Workers and origin rules

You can get 522 without having a server at all:

- **Cloudflare Pages:** a DNS record that points to `pages.dev` isn't enough. Add the domain in the Pages project under **Custom domains** as well.
- **Workers:** a Worker on a custom domain that fetches its own address gets 522. Use a route, or fetch another host name.
- **Origin Rules:** the rule may send visitors to a placeholder such as `192.0.2.0` or `100::`, which never answers.

All three are in [Cloudflare's guide](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-522/) to this error.

## How long Cloudflare waits

| Step                          | Limit       | Error |
| ----------------------------- | ----------- | ----- |
| Opening the connection        | 19 seconds  | 522   |
| First sign of life after that | 90 seconds  | 522   |
| Waiting for the page          | 125 seconds | 524   |

You can't change the first two. Enterprise sites can [raise the third](https://developers.cloudflare.com/fundamentals/reference/connection-limits/).

## Error 524 is the slow version

With 524 the connection is fine, but your code needs too long. A big export, a report or a slow database query is typical. Don't make the visitor wait for it: start the job, answer at once, and let the page ask every few seconds whether it is done. For an admin tool that only you use, a subdomain with the proxy switched off (**DNS only**) avoids the limit, but it also shows your server's address to everybody.

## Similar errors

| Error                                                                                                                                                                                                                                       | What it means                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [520](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-520/)                                                                                                                         | The server sent an empty or broken answer                |
| [521](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-521/)                                                                                                                         | The server refused the connection                        |
| 522                                                                                                                                                                                                                                         | No answer to the connection                              |
| [523](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-523/)                                                                                                                         | Cloudflare finds no way to the server                    |
| [524](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/)                                                                                                                         | Connected, but the page took too long                    |
| [525](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/) and [526](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-526/) | The TLS handshake failed, or the certificate isn't valid |
| [1015](/blog/cloudflare-error-1015)                                                                                                                                                                                                         | You sent too many requests                               |

## FAQ

### What does error 522 mean?

Cloudflare stands between you and the website. It tried to reach the website's own server and got no answer in time. Your connection to Cloudflare worked, or you would not see the page.

### How do I fix error 522 as a visitor?

You can't fix it from your side. Wait a few minutes and reload once. If it stays, look for a status page or tell the website, because only its owner can repair the server.

### Is error 522 my fault?

No, unless the website is yours. The time ran out between Cloudflare and the website's server.

### How long does error 522 last?

Until the server answers again. After a short overload that can be a minute. A wrong address or a firewall rule stays until the owner changes it.

### What is the difference between error 522 and 524?

With 522 the server doesn't answer the connection. With 524 it does, but the page takes longer than 125 seconds to come.

### Can I raise the Cloudflare timeout for error 522?

No. Cloudflare lists both limits, 19 seconds for the connection and 90 seconds for an answer to it, as not configurable.

## Related posts

- [Error 1015: you are being rate limited](/blog/cloudflare-error-1015)
- [What happens while Cloudflare is verifying you are human](/blog/verifying-you-are-human)
- [Bot Fight Mode, Super Bot Fight Mode and Turnstile compared](/blog/cloudflare-bot-fight-mode)
- [Too many redirects: find the loop and fix it](/blog/too-many-redirects)
- [All posts](/blog/)
