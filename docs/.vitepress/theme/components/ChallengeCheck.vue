<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';

/** Cloudflare's always-pass test key: it checks the connection, not the visitor. */
const SITEKEY = '1x00000000000000000000AA';
const SCRIPT =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** A blocked iframe reports an error after 30 to 45 seconds. */
const TIMEOUT = 60_000;

type Status = 'idle' | 'script' | 'widget' | 'ok' | 'no-script' | 'no-widget';

const status = ref<Status>('idle');
const errorCode = ref('');
const container = ref<HTMLElement | null>(null);

let widgetId: string | undefined;
let api: any;
let timer: ReturnType<typeof setTimeout> | undefined;

function loadApi(): Promise<any> {
  const w = window as any;
  if (w.turnstile) return Promise.resolve(w.turnstile);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () =>
      w.turnstile ? resolve(w.turnstile) : reject(new Error('blocked'));
    script.onerror = () => {
      script.remove();
      reject(new Error('blocked'));
    };
    document.head.appendChild(script);
  });
}

function finish(result: Status) {
  clearTimeout(timer);
  status.value = result;
}

async function run() {
  if (api && widgetId !== undefined) api.remove(widgetId);
  widgetId = undefined;
  errorCode.value = '';
  status.value = 'script';
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (status.value === 'script') finish('no-script');
    else if (status.value === 'widget') finish('no-widget');
  }, TIMEOUT);

  try {
    api = await loadApi();
  } catch {
    finish('no-script');
    return;
  }
  if (!container.value || status.value !== 'script') return;
  status.value = 'widget';
  widgetId = api.render(container.value, {
    sitekey: SITEKEY,
    retry: 'never',
    callback: () => finish('ok'),
    'error-callback': (code: string) => {
      errorCode.value = String(code);
      finish('no-widget');
      return true;
    },
  });
}

onBeforeUnmount(() => {
  clearTimeout(timer);
  if (api && widgetId !== undefined) api.remove(widgetId);
});
</script>

<template>
  <div class="cc">
    <button
      type="button"
      class="cc-run"
      :disabled="status === 'script' || status === 'widget'"
      @click="run"
    >
      {{ status === 'idle' ? 'Test my browser' : 'Test again' }}
    </button>
    <div ref="container" class="cc-widget" />
    <div class="cc-result" aria-live="polite">
      <p v-if="status === 'script'">
        Loading the script from challenges.cloudflare.com...
      </p>
      <p v-else-if="status === 'widget'">
        The script loaded. Waiting for the check, up to a minute...
      </p>
      <p v-else-if="status === 'ok'" class="cc-ok">
        <strong>Not blocked here.</strong> This browser can reach
        challenges.cloudflare.com. If another site still shows the message,
        reload it, then look at a setting that applies only to that site, or at
        an outage.
      </p>
      <p v-else-if="status === 'no-script'" class="cc-bad">
        <strong>Blocked.</strong> The script did not load. Start with your ad
        blocker, then your DNS filter or network.
      </p>
      <p v-else-if="status === 'no-widget'" class="cc-bad">
        <strong>Partly blocked.</strong> The script loaded but the check did not
        finish<template v-if="errorCode"> (error {{ errorCode }})</template>.
        Look at privacy extensions and script blockers first.
      </p>
    </div>
  </div>
</template>

<style scoped>
.cc {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.cc-run {
  padding: 8px 16px;
  border-radius: 6px;
  background: var(--cf-orange-text);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
}

.cc-run:disabled {
  opacity: 0.6;
}

.cc-widget:not(:empty) {
  max-width: 100%;
  margin-top: 16px;
}

.cc-result p {
  margin: 14px 0 0;
  font-size: 15px;
  line-height: 1.6;
}

.cc-ok strong {
  color: var(--vp-c-tip-1);
}

.cc-bad strong {
  color: var(--vp-c-danger-1);
}
</style>
