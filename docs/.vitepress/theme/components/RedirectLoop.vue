<script setup lang="ts">
import { computed, ref } from 'vue';
import { readChain, startUrl, type Kind } from '../redirect-loop';

const site = ref('https://example.com');
const text = ref('');
const copied = ref(false);

const start = computed(() => startUrl(site.value));
const command = computed(
  () =>
    `curl -sL -b "" -o /dev/null -D - --max-redirs 12 "${(start.value ?? 'https://example.com/').replace(/["$`\\]/g, encodeURIComponent)}"`,
);
const result = computed(() =>
  start.value && text.value.trim() ? readChain(start.value, text.value) : null,
);

const ANSWERS: Record<Kind, [string, string]> = {
  none: [
    'No loop here',
    'The site answers a visitor without cookies. If your browser still loops, delete the cookies of this site. If only signed-in people see it, look at the login code or plugin.',
  ],
  broken: [
    'No loop, but the last page fails',
    'The redirects end. Look up the last status code instead.',
  ],
  cookie: [
    'The site sets a cookie and asks for it again',
    'It never gets the cookie back in the form it wants. Check the domain, the path and the Secure flag of that cookie.',
  ],
  flexible: [
    'Cloudflare reaches your server over HTTP, and the server insists on HTTPS',
    'This is typical for the Flexible mode. Set SSL/TLS to Full (strict), or Full if the certificate is self-signed. If it is on Full already, a redirect rule points to its own address.',
  ],
  proxy: [
    'The page redirects to itself',
    'Something in front of the server handles HTTPS, such as a load balancer, and the app thinks the visitor came over HTTP. Let the proxy send X-Forwarded-Proto and tell the app to trust it.',
  ],
  scheme: [
    'One rule wants HTTPS, another wants HTTP',
    'Remove the rule that goes back to http://. Look in the web server, the app settings and the redirect rules of your CDN.',
  ],
  host: [
    'One rule wants www, another wants the name without it',
    'Pick one and use it everywhere: in the web server, in the app settings (in WordPress, both addresses under Settings, General) and in your CDN.',
  ],
  slash: [
    'One rule adds a slash at the end, another removes it',
    'Keep one of them. Often the web server adds it and the app takes it away.',
  ],
  growing: [
    'The address gets longer with each step',
    'A rule adds a piece to every address, also to those that have it. Limit the rule, or start its target with a slash.',
  ],
  other: [
    'These addresses send visitors to each other',
    'Search your redirect rules for them and remove one direction. Typical causes are a language redirect, a login page or an old rule for a moved page.',
  ],
  open: [
    'More redirects than the command follows',
    'No address came twice so far. Raise the number after --max-redirs and paste the answer again.',
  ],
};

function example() {
  site.value = 'https://example.com';
  text.value = Array(3)
    .fill(
      'HTTP/2 301\nlocation: https://example.com/\nserver: cloudflare\ncf-ray: 8f0a1b2c3d4e5f60-FRA\n',
    )
    .join('\n');
}

async function copy() {
  try {
    await navigator.clipboard.writeText(command.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="rl">
    <label for="rl-site">1. The address that loops</label>
    <input
      id="rl-site"
      v-model="site"
      type="text"
      inputmode="url"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
    />
    <p class="rl-step">2. Run this in a terminal</p>
    <pre><code>{{ command }}</code></pre>
    <div class="rl-row">
      <button type="button" @click="copy">
        {{ copied ? 'Copied' : 'Copy command' }}
      </button>
    </div>
    <label for="rl-in" class="rl-step">3. Paste what it prints</label>
    <textarea
      id="rl-in"
      v-model="text"
      rows="6"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      placeholder="HTTP/2 301"
    />
    <div class="rl-row">
      <button type="button" class="rl-plain" @click="example">
        Try an example
      </button>
      <button v-if="text" type="button" class="rl-plain" @click="text = ''">
        Clear
      </button>
    </div>
    <div aria-live="polite">
      <p v-if="!start">Type the address first, such as example.com.</p>
      <p v-else-if="result && !result.hops.length">
        There is no answer of a server in this text. It starts with a line such
        as <code>HTTP/2 301</code>.
      </p>
      <template v-else-if="result">
        <p class="rl-big">{{ ANSWERS[result.kind][0] }}</p>
        <p>{{ ANSWERS[result.kind][1] }}</p>
        <ol>
          <li v-for="(hop, i) in result.hops.slice(0, 6)" :key="i">
            <b>{{ hop.status }}</b
            ><code :class="{ 'rl-loop': result.loop.includes(hop.url) }">{{
              hop.url
            }}</code>
          </li>
        </ol>
        <p v-if="result.hops.length > 6">
          and {{ result.hops.length - 6 }} more
        </p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.rl {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.rl label {
  font-size: 15px;
  font-weight: 600;
}

.rl input,
.rl textarea {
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

.rl-row {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

.rl button {
  min-height: 40px;
  padding: 0 16px;
  border-radius: 6px;
  background: var(--cf-orange-text);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
}

.rl button.rl-plain {
  border: 1px solid var(--vp-c-border);
  background: transparent;
  color: var(--vp-c-text-1);
}

.rl input {
  min-height: 44px;
}

.rl .rl-step {
  display: block;
  margin: 22px 0 0;
  font-size: 15px;
  font-weight: 600;
}

.rl pre {
  margin: 8px 0 0;
  padding: 12px;
  border-radius: 6px;
  background: #16181d;
  color: #d7dae0;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.rl pre code {
  color: inherit;
}

.rl p {
  margin: 12px 0 0;
  line-height: 1.6;
}

.rl .rl-big {
  margin-top: 20px;
  font-size: 19px;
  font-weight: 600;
}

.rl ol {
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}

.rl li {
  display: flex;
  gap: 14px;
  margin: 0;
  padding: 8px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 15px;
}

.rl li code {
  padding: 0;
  background: none;
  overflow-wrap: anywhere;
}

.rl li .rl-loop {
  color: var(--cf-orange-text);
  font-weight: 600;
}

.rl :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .rl {
    padding: 14px;
  }
}
</style>
