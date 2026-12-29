---
title: 'Error 521: Web Server Is Down. What It Means and Fixes'
titleTemplate: false
description: "Error 521 means the website's server refused Cloudflare. What visitors can do, and a check for site owners that reads the open ports and names the cause."
headline: 'Error 521: web server is down'
date: '2026-12-29'
keyword: 'error code 521'
faq:
  [
    {
      'q': 'What does error code 521 mean?',
      'a': "Cloudflare tried to connect to the website's own server and was turned away at once. Either the web server isn't running, or something on that server blocks Cloudflare.",
    },
    {
      'q': 'How do I fix error 521 as a visitor?',
      'a': "You can't, because the fault is on the website's server. Wait a few minutes and reload. If it stays, tell the owner.",
    },
    {
      'q': 'What is the difference between error 521 and 522?',
      'a': 'With 521 the server says no straight away. With 522 it says nothing, and Cloudflare gives up after 19 seconds.',
    },
    {
      'q': 'Does error 521 mean the site is gone for good?',
      'a': 'No. It goes away as soon as the web server runs again and lets Cloudflare in.',
    },
    {
      'q': 'Does error 521 hurt my Google ranking?',
      'a': "A short outage doesn't. Google slows down its crawling when a site returns server errors, and pages that keep failing can drop out of the index.",
    },
  ]
---

# Error 521: web server is down

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-29">29 December 2026</time></p>

<p class="lead">Error 521 means that the website's own server turned Cloudflare away. If you are only visiting, nothing is wrong with your device or your internet. Wait a few minutes and reload.</p>

If the site is yours, the [check below](#find-the-cause-on-your-server) tells you what to repair.

## If you are visiting the site

1. **Wait and reload.** A web server that restarts after an update is back within a minute.
2. **Look at the status page** or social media of the site.
3. **Tell the owner if it stays.** Many don't know. Send a screenshot with the Ray ID from the bottom of the page.

Deleting cookies, another browser or a VPN won't help. Cloudflare reached you without trouble. It is the server behind it that doesn't let Cloudflare in.

## Find the cause on your server

Cloudflare knocks on one port only, and your SSL/TLS mode decides which: 443 for **Full** and **Full (strict)**, 80 for **Flexible**. If nobody listens there, you get 521. This reads the list of open ports for you. The text stays in your browser.

<PortCheck />

On an old system without `ss`, `sudo netstat -tlnp` works as well.

## The web server isn't running

Try to start it, and look at the reason if it doesn't stay up:

```bash
sudo systemctl restart nginx
sudo systemctl status nginx
sudo journalctl -u nginx -n 50
```

With Apache, the name is `apache2` on Debian and Ubuntu and `httpd` on Fedora and Rocky. Typical reasons:

- **A mistake in the config.** `sudo nginx -t` or `sudo apachectl configtest` names the file and the line.
- **Address already in use.** Another program took the port. The check above shows its name.
- **The certificate file is missing.** nginx doesn't start at all then, so every site on the server goes down, not only this one.
- **No memory or a full disk.** Look at `free -h` and `df -h`.

If it only happens after a restart of the whole server, the web server isn't set to start by itself. `sudo systemctl enable nginx` changes that.

## It runs, but Cloudflare is blocked

All your visitors come through a few Cloudflare addresses. A protection tool sees one address with a lot of traffic and bans it. The error then comes and goes, or only some visitors have it.

fail2ban is the usual suspect. In its [default settings](https://github.com/fail2ban/fail2ban/blob/master/config/action.d/iptables.conf), a banned address gets a refusal and not silence, which is what 521 describes. See who is banned, and let the address out again:

```bash
sudo fail2ban-client banned
sudo fail2ban-client unban 172.68.10.20
```

Compare the list with [Cloudflare's addresses](https://www.cloudflare.com/ips/). To keep it from happening again, add those ranges to `ignoreip` in `jail.local`, and make your web server log the [visitor's real address](https://developers.cloudflare.com/support/troubleshooting/restoring-visitor-ips/restoring-original-visitor-ips/).

On shared hosting you can't see any of this. Ask the provider whether Cloudflare's ranges are blocked, and send the link to them.

## It listens, but not for everyone

We opened ports in four ways on a Linux server and connected over IPv4:

| `ss` shows      | Connection over IPv4 |
| --------------- | -------------------- |
| `0.0.0.0:443`   | Works                |
| `*:443`         | Works                |
| `[::]:443`      | Refused              |
| `127.0.0.1:443` | Refused from outside |

The third line is easy to overlook, because `[::]` looks like "everything". It means IPv6 only. In nginx, a site needs both lines:

```nginx
listen 443 ssl;
listen [::]:443 ssl;
```

`127.0.0.1` is typical for an app or a Docker port that was meant to stay private. Leave it so, and put nginx or Caddy in front.

## Only after you changed the SSL mode

With Flexible, port 80 was enough. After the change to Full, Cloudflare needs port 443, and a server without a certificate has nothing there. Don't go back to Flexible, because the way from Cloudflare to your server is then not encrypted. A free [origin certificate](https://developers.cloudflare.com/ssl/origin-configuration/origin-ca/) from Cloudflare is made for this.

## Check it without Cloudflare

Run this from a computer that is **not** the server, with your domain and the address of your server:

```bash
curl -skS -o /dev/null -w '%{http_code}\n' \
  --resolve example.com:443:203.0.113.7 https://example.com/
```

- `Couldn't connect to server` at once: refused for you too. The cause is in the check above.
- A number such as `200`: only Cloudflare is blocked.
- Nothing for a long time: that is a timeout, and [error 522](/blog/cloudflare-error-522) explains it.

## FAQ

### What does error code 521 mean?

Cloudflare tried to connect to the website's own server and was turned away at once. Either the web server isn't running, or something on that server blocks Cloudflare.

### How do I fix error 521 as a visitor?

You can't, because the fault is on the website's server. Wait a few minutes and reload. If it stays, tell the owner.

### What is the difference between error 521 and 522?

With 521 the server says no straight away. With 522 it says nothing, and Cloudflare gives up after 19 seconds.

### Does error 521 mean the site is gone for good?

No. It goes away as soon as the web server runs again and lets Cloudflare in.

### Does error 521 hurt my Google ranking?

A short outage doesn't. Google slows down its crawling when a site returns server errors, and pages that keep failing can drop out of the index.

## Related posts

- [503 error: find out what sent it, and fix that](/blog/503-error)
- [Error 522: connection timed out](/blog/cloudflare-error-522)
- [Too many redirects: find the loop and fix it](/blog/too-many-redirects)
- [Error 1015: you are being rate limited](/blog/cloudflare-error-1015)
- [All posts](/blog/)
