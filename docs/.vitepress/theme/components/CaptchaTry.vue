<script setup lang="ts">
import { nextTick, onBeforeUnmount, reactive, ref } from 'vue';
import { clock, READY, vendors, type Vendor } from '../captcha-try';

type Step = 'idle' | 'loading' | 'shown' | 'solved' | 'expired' | 'blocked';

const state = reactive(
  Object.fromEntries(
    vendors.map((v) => [v.id, { step: 'idle' as Step, left: v.lifetime }]),
  ) as Record<Vendor['id'], { step: Step; left: number }>,
);
const boxes = ref<HTMLElement[]>([]);
const timers: Partial<Record<Vendor['id'], number>> = {};

function loadApi(vendor: Vendor): Promise<any> {
  const w = window as any;
  if (w[vendor.global]?.render) return Promise.resolve(w[vendor.global]);
  return new Promise((resolve, reject) => {
    w[READY + vendor.id] = () => resolve(w[vendor.global]);
    const script = document.createElement('script');
    script.src = vendor.src;
    script.async = true;
    script.onerror = () => reject(new Error('blocked'));
    document.head.appendChild(script);
  });
}

function count(vendor: Vendor) {
  window.clearInterval(timers[vendor.id]);
  const end = Date.now() + vendor.lifetime * 1000;
  const entry = state[vendor.id];
  entry.step = 'solved';
  entry.left = vendor.lifetime;
  timers[vendor.id] = window.setInterval(() => {
    entry.left = Math.max(0, Math.round((end - Date.now()) / 1000));
    if (!entry.left) {
      entry.step = 'expired';
      window.clearInterval(timers[vendor.id]);
    }
  }, 500);
}

async function load(vendor: Vendor, index: number) {
  state[vendor.id].step = 'loading';
  try {
    const api = await loadApi(vendor);
    await nextTick();
    const box = boxes.value[index];
    if (!box) return;
    const holder = document.createElement('div');
    box.replaceChildren(holder);
    state[vendor.id].step = 'shown';
    api.render(holder, {
      sitekey: vendor.sitekey,
      size: window.innerWidth < 380 ? 'compact' : 'normal',
      callback: () => count(vendor),
    });
  } catch {
    state[vendor.id].step = 'blocked';
  }
}

onBeforeUnmount(() =>
  Object.values(timers).forEach((timer) => window.clearInterval(timer)),
);
</script>

<template>
  <div class="ct">
    <section v-for="(vendor, index) in vendors" :key="vendor.id">
      <strong>{{ vendor.name }}</strong>
      <button
        v-if="['idle', 'loading', 'blocked'].includes(state[vendor.id].step)"
        type="button"
        :disabled="state[vendor.id].step === 'loading'"
        @click="load(vendor, index)"
      >
        {{
          state[vendor.id].step === 'loading'
            ? 'Loading'
            : `Load ${vendor.name}`
        }}
      </button>
      <div ref="boxes" class="ct-box"></div>
      <p aria-live="polite">
        <template v-if="state[vendor.id].step === 'solved'"
          >Solved. Your server has <b>{{ clock(state[vendor.id].left) }}</b> to
          verify the token.</template
        >
        <template v-else-if="state[vendor.id].step === 'expired'"
          >The token has expired. The visitor has to do it again.</template
        >
        <template v-else-if="state[vendor.id].step === 'blocked'"
          >It didn't load. A blocker or your network may stop it, and some of
          your visitors will see the same.</template
        >
        <template v-else-if="state[vendor.id].step === 'shown'">{{
          vendor.look
        }}</template>
      </p>
    </section>
  </div>
</template>

<style scoped>
.ct {
  margin: 24px 0;
  padding: 4px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.ct section {
  padding: 16px 0;
}

.ct section + section {
  border-top: 1px solid var(--vp-c-divider);
}

.ct strong {
  display: block;
  margin-bottom: 10px;
}

.ct button {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 15px;
  font-weight: 600;
}

.ct button:hover:enabled {
  border-color: var(--cf-orange-text);
}

.ct :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

.ct p {
  margin: 10px 0 0;
  font-size: 15px;
  line-height: 1.6;
}

.ct p:empty {
  display: none;
}

.ct b {
  font-variant-numeric: tabular-nums;
}

@media (max-width: 640px) {
  .ct {
    padding: 2px 14px;
  }
}
</style>
