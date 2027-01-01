<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  ADMIN_MESSAGE,
  findBlock,
  guessPlace,
  PLACES,
  type Outcome,
  type Place,
} from '../block-finder';

const place = ref<Place>('chrome');
const hidden = ref<Outcome>('unknown');
const network = ref<Outcome>('unknown');
const copied = ref('');
const answer = computed(() =>
  findBlock(place.value, hidden.value, network.value),
);

onMounted(() => {
  place.value = guessPlace(navigator.userAgent, navigator.maxTouchPoints);
});

async function copy() {
  try {
    await navigator.clipboard.writeText(ADMIN_MESSAGE);
    copied.value = 'Copied';
  } catch {
    copied.value = 'Select the text and copy it by hand';
  }
  setTimeout(() => (copied.value = ''), 2000);
}
</script>

<template>
  <section class="bf" aria-label="Find what blocks the page">
    <div class="bf-fields">
      <label>
        Where do you see the message?
        <select v-model="place">
          <option v-for="(label, key) in PLACES" :key="key" :value="key">
            {{ label }}
          </option>
        </select>
      </label>
      <label>
        In a private window
        <select v-model="hidden">
          <option value="unknown">Not tried yet</option>
          <option value="works">The page works</option>
          <option value="same">Same message</option>
        </select>
      </label>
      <label>
        On another network
        <select v-model="network">
          <option value="unknown">Not tried yet</option>
          <option value="works">The page works</option>
          <option value="same">Same message</option>
        </select>
      </label>
    </div>
    <div aria-live="polite">
      <p class="bf-cause">{{ answer.cause }}</p>
      <ol>
        <li v-for="step in answer.steps" :key="step">{{ step }}</li>
      </ol>
    </div>
    <template v-if="answer.admin">
      <pre tabindex="0">{{ ADMIN_MESSAGE }}</pre>
      <button type="button" @click="copy">
        {{ copied || 'Copy message' }}
      </button>
    </template>
  </section>
</template>

<style scoped>
.bf {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.bf-fields {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: end;
  gap: 14px;
}

label {
  display: grid;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
}

select {
  width: 100%;
  height: 44px;
  padding: 0 10px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 16px;
  font-weight: 400;
  appearance: auto;
}

.bf .bf-cause {
  margin: 20px 0 8px;
  font-size: 18px;
  font-weight: 600;
}

.bf ol {
  margin: 0;
  padding-left: 20px;
  font-size: 15px;
  line-height: 1.6;
}

pre {
  margin: 16px 0 10px;
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
}

button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 14px;
  font-weight: 600;
}

:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .bf {
    padding: 16px 14px;
  }

  .bf-fields {
    grid-template-columns: 1fr;
  }
}
</style>
