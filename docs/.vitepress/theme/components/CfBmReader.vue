<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

/** Four parts: opaque, Unix time with a fraction, version, opaque. */
const LAYOUT =
  /([\w.-]{20,})-(\d{10})(?:\.\d+)?-(\d+(?:\.\d+){3})-([\w.-]{10,})/;
const LIFETIME = 30 * 60;

const text = ref('');
const now = ref(0);
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  now.value = Math.floor(Date.now() / 1000);
  timer = setInterval(() => (now.value = Math.floor(Date.now() / 1000)), 1000);
});
onBeforeUnmount(() => clearInterval(timer));

const parsed = computed(() => {
  const m = LAYOUT.exec(text.value);
  if (!m) return null;
  return {
    name: text.value.includes('_cfuvid') ? '_cfuvid' : '__cf_bm',
    set: Number(m[2]),
    version: m[3],
    first: m[1].length,
    last: m[4].length,
  };
});
const expires = computed(() => (parsed.value?.set ?? 0) + LIFETIME);

function when(seconds: number): string {
  const d = new Date(seconds * 1000);
  return `${d.toLocaleString()} (${d.toISOString().slice(0, 19).replace('T', ' ')} UTC)`;
}

function span(seconds: number): string {
  const s = Math.abs(seconds);
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min ${s % 60} s`;
  if (s < 86400)
    return `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`;
  const days = Math.floor(s / 86400);
  return days === 1 ? '1 day' : `${days} days`;
}

function example() {
  const time = Math.floor(Date.now() / 1000) - 740;
  text.value = `__cf_bm=EXAMPLE.first.part.EXAMPLE.first.part-${time}.5890462-1.0.1.1-EXAMPLE.encrypted.part.EXAMPLE.encrypted.part`;
}
</script>

<template>
  <div class="cb">
    <label for="cb-in">Cookie value or the whole Set-Cookie line</label>
    <textarea
      id="cb-in"
      v-model="text"
      rows="4"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      placeholder="__cf_bm=..."
    />
    <div class="cb-row">
      <button type="button" @click="example">Try an example</button>
      <button v-if="text" type="button" class="cb-plain" @click="text = ''">
        Clear
      </button>
    </div>
    <div aria-live="polite">
      <p v-if="text.trim() && !parsed" class="cb-none">
        This doesn't have the four parts of a <code>__cf_bm</code> value. Copy
        the full value, including the dashes.
      </p>
    </div>
    <dl v-if="parsed">
      <dt>Set at</dt>
      <dd>{{ when(parsed.set) }}</dd>
      <template v-if="parsed.name === '__cf_bm'">
        <dt>30 minutes later</dt>
        <dd>{{ when(expires) }}</dd>
        <dt>Now</dt>
        <dd v-if="now < expires">
          <strong>Still valid</strong> for {{ span(expires - now) }}, unless the
          site sends a new one first
        </dd>
        <dd v-else><strong>Expired</strong> {{ span(now - expires) }} ago</dd>
      </template>
      <dt>Version field</dt>
      <dd>{{ parsed.version }}</dd>
      <dt>Unreadable parts</dt>
      <dd>
        {{ parsed.first }} characters before the time,
        {{ parsed.last }} characters at the end
      </dd>
    </dl>
  </div>
</template>

<style scoped>
.cb {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.cb label {
  font-size: 15px;
  font-weight: 600;
}

.cb textarea {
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

.cb-row {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

.cb button {
  min-height: 40px;
  padding: 0 16px;
  border-radius: 6px;
  background: var(--cf-orange-text);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
}

.cb button.cb-plain {
  border: 1px solid var(--vp-c-border);
  background: transparent;
  color: var(--vp-c-text-1);
}

.cb-none {
  margin: 14px 0 0;
  font-size: 15px;
  line-height: 1.6;
}

.cb dl {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 8px 20px;
  margin: 18px 0 0;
  font-size: 15px;
  line-height: 1.5;
}

.cb dt {
  font-weight: 600;
}

.cb dd {
  margin: 0;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .cb {
    padding: 14px;
  }

  .cb dl {
    grid-template-columns: 1fr;
    gap: 2px;
  }

  .cb dd {
    margin-bottom: 10px;
  }
}
</style>
