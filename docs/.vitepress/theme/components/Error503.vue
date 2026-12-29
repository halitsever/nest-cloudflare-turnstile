<script setup lang="ts">
import { computed, ref } from 'vue';
import { findSource, SOURCES } from '../error-503';

const text = ref(SOURCES[9].sample);
const found = computed(() => findSource(text.value));
const picked = computed(() =>
  SOURCES.some((s) => s.sample === text.value) ? text.value : '',
);
</script>

<template>
  <div class="ev">
    <label for="ev-pick">Which message do you see?</label>
    <select
      id="ev-pick"
      :value="picked"
      @change="text = ($event.target as HTMLSelectElement).value"
    >
      <option
        v-for="source in SOURCES"
        :key="source.name"
        :value="source.sample"
      >
        {{ source.sample }}
      </option>
      <option value="">Something else</option>
    </select>
    <label for="ev-text">Or enter a few words from the page</label>
    <textarea
      id="ev-text"
      v-model="text"
      rows="2"
      spellcheck="false"
    ></textarea>
    <div class="ev-out" aria-live="polite">
      <template v-if="found">
        <p>
          <strong>{{ found.name }}.</strong> {{ found.why }}
        </p>
        <p><strong>If it is your site:</strong> {{ found.fix }}</p>
        <p>
          <strong>If you are a visitor:</strong> wait a few minutes and reload.
          You can't repair it.
        </p>
      </template>
      <p v-else-if="text.trim()">
        We don't know this text, so the site probably wrote it itself. If it is
        your site, the log of your app is the place to look.
      </p>
      <p v-else>Enter a few words from the error page.</p>
    </div>
  </div>
</template>

<style scoped>
.ev {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.ev label {
  display: block;
  font-size: 15px;
  font-weight: 600;
}

.ev textarea {
  width: 100%;
  margin-top: 8px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-family: inherit;
  font-size: 16px;
  line-height: 1.5;
  resize: vertical;
}

.ev p {
  margin: 12px 0 0;
  line-height: 1.6;
}

.ev select {
  width: 100%;
  min-height: 44px;
  margin: 8px 0 16px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 16px;
  text-overflow: ellipsis;
  appearance: auto;
}

.ev-out {
  margin-top: 18px;
  padding-top: 6px;
  border-top: 1px solid var(--vp-c-divider);
}

.ev :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .ev {
    padding: 14px;
  }
}
</style>
