<script setup lang="ts">
import { computed, ref } from 'vue';
import { judge, readListeners, type Verdict } from '../listen-ports';

const mode = ref<'full' | 'flexible'>('full');
const text = ref('');
const port = computed(() => (mode.value === 'full' ? 443 : 80));
const list = computed(() => readListeners(text.value));
const result = computed(() => judge(list.value, port.value));
const who = computed(() => result.value.hit?.program || 'A program');

const answer = computed<[string, string]>(() => {
  const p = port.value;
  const hit = result.value.hit;
  const all: Record<Verdict, [string, string]> = {
    empty: [
      'No open ports in this text',
      'Paste the whole output, with the lines that say LISTEN.',
    ],
    open: [
      `${who.value} listens on port ${p}, so the server itself is fine`,
      'Something in front of it turns Cloudflare away. Look at the bans of fail2ban, at your firewall and at security plugins. If it broke only a moment ago and works again, the web server was restarting.',
    ],
    local: [
      `${who.value} listens on port ${p}, but only for the server itself`,
      `The address ${hit?.address} can't be reached from outside. Change it to 0.0.0.0 in the config of the program, or put a web server in front of it.`,
    ],
    v6: [
      `Port ${p} is open for IPv6 only`,
      `If your DNS has an A record, Cloudflare comes over IPv4 and is refused. In nginx, add "listen ${p}${p === 443 ? ' ssl' : ''};" next to the line with [::].`,
    ],
    one: [
      `${who.value} listens on port ${p}, but only at ${hit?.address}`,
      'The DNS record in Cloudflare has to lead to exactly this address. Compare the two, or let the program listen on 0.0.0.0.',
    ],
    other: [
      `Nothing listens on port ${p}, only on ${hit?.port}`,
      p === 443
        ? 'Cloudflare comes over HTTPS in this mode, and your server only speaks HTTP. Install a certificate and add port 443 to the site.'
        : 'Cloudflare comes over HTTP in this mode, and your server only takes HTTPS. Change the mode to Full (strict).',
    ],
    app: [
      `Nothing listens on port ${p}, but ${hit?.program || 'something'} does on ${hit?.port}`,
      `Cloudflare doesn't look there. Put nginx or Caddy on port ${p} and let it pass visitors on to port ${hit?.port}.`,
    ],
    down: [
      'No web server is running',
      `Nothing listens on port 80 or 443. Start the web server. If it stops again, its log says why.`,
    ],
  };
  return all[result.value.verdict];
});

function example() {
  mode.value = 'full';
  text.value = `State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN 0      511          0.0.0.0:80        0.0.0.0:*    users:(("nginx",pid=812,fd=6))
LISTEN 0      128          0.0.0.0:22        0.0.0.0:*    users:(("sshd",pid=640,fd=3))
LISTEN 0      80         127.0.0.1:3306      0.0.0.0:*    users:(("mariadbd",pid=701,fd=21))`;
}
</script>

<template>
  <div class="pc">
    <label for="pc-mode">1. SSL/TLS mode in Cloudflare</label>
    <select id="pc-mode" v-model="mode">
      <option value="full">Full or Full (strict)</option>
      <option value="flexible">Flexible</option>
    </select>
    <label for="pc-in">2. Run this on the server and paste the output</label>
    <pre><code>sudo ss -ltnp</code></pre>
    <textarea
      id="pc-in"
      v-model="text"
      rows="6"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      placeholder="LISTEN 0 511 0.0.0.0:80 ..."
    />
    <div class="pc-row">
      <button type="button" @click="example">Try an example</button>
      <button v-if="text" type="button" @click="text = ''">Clear</button>
    </div>
    <div aria-live="polite">
      <template v-if="text.trim()">
        <p class="pc-big">{{ answer[0] }}</p>
        <p>{{ answer[1] }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.pc {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.pc label {
  display: block;
  font-size: 15px;
  font-weight: 600;
}

.pc label + pre,
.pc select {
  margin-top: 8px;
}

.pc select {
  width: 100%;
  min-height: 44px;
  margin-bottom: 20px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 16px;
  appearance: auto;
}

.pc pre {
  padding: 12px;
  border-radius: 6px;
  background: #16181d;
  color: #d7dae0;
  font-size: 13px;
  line-height: 1.6;
}

.pc pre code {
  color: inherit;
}

.pc textarea {
  display: block;
  width: 100%;
  margin-top: 8px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-family: var(--vp-font-family-mono);
  font-size: 14px;
  line-height: 1.5;
}

.pc-row {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

.pc button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
}

.pc p {
  margin: 12px 0 0;
  line-height: 1.6;
}

.pc .pc-big {
  margin-top: 20px;
  font-size: 19px;
  font-weight: 600;
}

.pc :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .pc {
    padding: 14px;
  }
}
</style>
