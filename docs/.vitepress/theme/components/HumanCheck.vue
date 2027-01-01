<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  checkAutomation,
  checkBrowser,
  checkClock,
  checkCookies,
  type Check,
} from '../human-check';
import { probeTurnstile } from '../turnstile-probe';

const checks = ref<Check[]>([]);
const state = ref<'idle' | 'busy' | 'done'>('idle');
const container = ref<HTMLElement | null>(null);
const failed = computed(() => checks.value.filter((c) => !c.ok));

async function serverTime(): Promise<number> {
  try {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('t', String(Date.now()));
    const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    return Date.parse(response.headers.get('date') ?? '');
  } catch {
    return NaN;
  }
}

async function run() {
  state.value = 'busy';
  checks.value = [
    checkBrowser(navigator.userAgent),
    checkCookies(),
    checkAutomation(navigator.webdriver),
  ];
  const server = await serverTime();
  checks.value.push(checkClock(Date.now(), server));
  if (!container.value) return;
  const { result, code } = await probeTurnstile(container.value);
  checks.value.push({
    name: 'Connection',
    ok: result === 'ok',
    text:
      result === 'ok'
        ? "Cloudflare's check loads and runs here."
        : result === 'no-script'
          ? 'challenges.cloudflare.com is blocked. Look at your ad blocker, VPN or DNS filter.'
          : `Cloudflare's check loads but does not finish${code ? ` (error ${code})` : ''}. Turn off privacy extensions first.`,
  });
  state.value = 'done';
}
</script>

<template>
  <div class="hc">
    <button
      type="button"
      class="hc-run"
      :disabled="state === 'busy'"
      @click="run"
    >
      {{ state === 'done' ? 'Test again' : 'Test my browser' }}
    </button>
    <div aria-live="polite">
      <ul v-if="checks.length" class="hc-list">
        <li v-for="check in checks" :key="check.name">
          <strong :class="check.ok ? 'hc-ok' : 'hc-bad'">{{
            check.ok ? 'OK' : 'Fix'
          }}</strong>
          <span
            ><b>{{ check.name }}.</b> {{ check.text }}</span
          >
        </li>
      </ul>
      <p v-if="state === 'busy'">Testing the connection, up to a minute...</p>
      <p v-else-if="state === 'done' && failed.length">
        Fix {{ failed.length === 1 ? 'that' : 'those' }} first, then reload the
        page that is stuck.
      </p>
      <p v-else-if="state === 'done'">
        <b>Nothing wrong found in this browser.</b> Then it is probably your IP
        address or a rule of that site. Turn off your VPN, or try mobile data.
        If it still loops, send the site the Ray ID from the page.
      </p>
    </div>
    <div ref="container" class="hc-widget" />
  </div>
</template>

<style scoped>
.hc {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.hc-run {
  min-height: 44px;
  padding: 8px 18px;
  border-radius: 6px;
  background: var(--cf-orange-text);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
}

.hc-run:disabled {
  opacity: 0.6;
}

.hc-list {
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.hc-list li {
  display: grid;
  grid-template-columns: 44px 1fr;
  margin: 0;
  padding: 8px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 15px;
  line-height: 1.6;
}

.hc p {
  margin: 14px 0 0;
  font-size: 15px;
  line-height: 1.6;
}

.hc-ok {
  color: var(--vp-c-tip-1);
}

.hc-bad {
  color: var(--vp-c-danger-1);
}

.hc-widget:not(:empty) {
  max-width: 100%;
  margin-top: 16px;
}
</style>
