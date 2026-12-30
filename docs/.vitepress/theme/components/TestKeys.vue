<script setup lang="ts">
import { computed, ref } from 'vue';
import { CASES, envFile } from '../test-keys';

const id = ref('ok');
const invisible = ref(false);
const copied = ref(false);

const item = computed(() => CASES.find((c) => c.id === id.value)!);
const env = computed(() => envFile(item.value, invisible.value));

async function copy() {
  try {
    await navigator.clipboard.writeText(env.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="tk">
    <div class="tk-cases" role="group" aria-label="What do you want to test?">
      <button
        v-for="c in CASES"
        :key="c.id"
        type="button"
        :aria-pressed="c.id === id"
        @click="id = c.id"
      >
        {{ c.label }}
      </button>
    </div>
    <label v-if="item.hiddenSite" class="tk-check">
      <input v-model="invisible" type="checkbox" /> Invisible widget
    </label>
    <p v-else class="tk-check">This key has no invisible version.</p>
    <pre><code>{{ env }}</code></pre>
    <button type="button" class="tk-copy" @click="copy">
      {{ copied ? 'Copied' : 'Copy both keys' }}
    </button>
    <div aria-live="polite">
      <p><strong>In the browser:</strong> {{ item.browser }}</p>
      <p><strong>On the server:</strong> {{ item.server }}</p>
      <template v-if="item.answer">
        <p class="tk-label">What siteverify answers</p>
        <pre><code>{{ item.answer }}</code></pre>
      </template>
    </div>
  </div>
</template>

<style scoped>
.tk {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.tk p {
  margin: 12px 0 0;
  line-height: 1.6;
}

.tk .tk-label {
  margin: 20px 0 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.tk pre {
  margin: 8px 0 0;
  padding: 12px 14px;
  border-radius: 6px;
  background: #16181d;
  color: #d7dae0;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.tk pre code {
  color: inherit;
}

.tk :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

.tk-cases {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tk button {
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 14px;
  font-weight: 500;
}

.tk button[aria-pressed='true'] {
  border-color: var(--cf-orange-text);
  color: var(--cf-orange-text);
}

.tk .tk-check {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  margin: 6px 0 0;
  font-size: 14px;
}

.tk .tk-check input {
  width: 18px;
  height: 18px;
  accent-color: var(--cf-orange-text);
}

.tk .tk-copy {
  margin-top: 12px;
  border-color: transparent;
  background: var(--cf-orange-text);
  color: #fff;
}

@media (max-width: 640px) {
  .tk {
    padding: 14px;
  }
}
</style>
