<script setup lang="ts">
import { ref } from 'vue';
import { solve, span } from '../captcha-alternatives';

const SIZES = [
  { name: 'Light', size: 50000 },
  { name: 'Medium', size: 250000 },
  { name: 'Heavy', size: 1000000 },
];
const busy = ref('');
const failed = ref(false);
const result = ref<
  null | (Awaited<ReturnType<typeof solve>> & { size: number })
>(null);

async function run(name: string, size: number) {
  busy.value = name;
  failed.value = false;
  result.value = null;
  try {
    result.value = { ...(await solve(size)), size };
  } catch {
    failed.value = true;
  }
  busy.value = '';
}
const n = (x: number) => Math.round(x).toLocaleString('en-US');
</script>

<template>
  <div class="pw">
    <div class="pw-buttons">
      <button
        v-for="s in SIZES"
        :key="s.name"
        type="button"
        :disabled="busy !== ''"
        @click="run(s.name, s.size)"
      >
        {{ busy === s.name ? 'Solving…' : s.name }}
        <small>up to {{ n(s.size) }} tries</small>
      </button>
    </div>
    <div aria-live="polite">
      <p v-if="failed">
        This browser could not run the puzzle. It needs the Web Crypto API on an
        https page.
      </p>
      <template v-else-if="result">
        <p>
          <strong>Solved in {{ result.seconds.toFixed(2) }} seconds.</strong>
          The secret number was {{ n(result.answer) }}, and your browser tried
          about {{ n(result.speed) }} numbers a second.
        </p>
        <p>
          A puzzle of this size takes you
          {{ span(result.size / 2 / result.speed) }} on average and
          {{ span(result.size / result.speed) }} at worst. A script that runs
          the same code on the same device for 10,000 fake sign-ups needs
          {{ span(((result.size / 2) * 10000) / result.speed) }}.
        </p>
      </template>
      <p v-else>
        {{
          busy
            ? 'Trying numbers…'
            : 'Pick a size. The puzzle runs in this tab and nothing is sent.'
        }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.pw {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.pw p {
  margin: 14px 0 0;
  line-height: 1.6;
}

.pw-buttons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.pw button {
  min-height: 56px;
  padding: 6px 8px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-weight: 600;
  line-height: 1.4;
}

.pw button:hover:enabled {
  border-color: var(--cf-orange-text);
}

.pw button:disabled {
  opacity: 0.6;
}

.pw :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

.pw small {
  display: block;
  font-size: 13px;
  font-weight: 400;
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .pw {
    padding: 14px;
  }
}
</style>
