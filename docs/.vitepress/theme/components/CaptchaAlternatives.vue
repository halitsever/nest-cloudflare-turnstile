<script setup lang="ts">
import { computed, reactive } from 'vue';
import { matches, type Need } from '../captcha-alternatives';

const need = reactive({
  checks: 20000,
  hosting: 'any' as Need['hosting'],
  free: false,
  noPuzzle: true,
  noCookies: false,
});
const rows = computed(() =>
  matches({
    ...need,
    checks: Math.max(0, Math.floor(Number(need.checks) || 0)),
  }),
);
</script>

<template>
  <div class="ca">
    <div class="ca-fields">
      <label
        >Checks a month
        <input v-model="need.checks" type="number" min="0" step="1000"
      /></label>
      <label
        >Who runs it
        <select v-model="need.hosting">
          <option value="any">No preference</option>
          <option value="hosted">The vendor</option>
          <option value="own">My own server</option>
        </select></label
      >
    </div>
    <div class="ca-checks">
      <label
        ><input v-model="need.free" type="checkbox" /> Free for a
        business</label
      >
      <label
        ><input v-model="need.noPuzzle" type="checkbox" /> No image
        puzzles</label
      >
      <label
        ><input v-model="need.noCookies" type="checkbox" /> States it sets no
        cookies</label
      >
    </div>
    <p class="ca-count" aria-live="polite">
      {{
        rows.length
          ? `${rows.length} ${rows.length === 1 ? 'option fits' : 'options fit'}`
          : 'Nothing fits. A free hosted service that promises no cookies is not on this list, so drop one of the ticks.'
      }}
    </p>
    <ul>
      <li v-for="row in rows" :key="row.name">
        <a :href="row.url" target="_blank" rel="noreferrer">{{ row.name }}</a>
        <strong>{{ row.cost }}</strong>
        <p>{{ row.how }}</p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ca {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.ca :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

.ca-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.ca-fields label {
  font-size: 14px;
  font-weight: 600;
}

.ca-fields input,
.ca-fields select {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 44px;
  margin-top: 6px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 16px;
}

.ca-checks {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  margin-top: 12px;
}

.ca-checks label {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  font-size: 15px;
  cursor: pointer;
}

.ca-checks input {
  width: 18px;
  height: 18px;
  accent-color: var(--cf-orange-text);
}

.ca-count {
  margin: 12px 0;
  font-weight: 600;
  line-height: 1.5;
}

.ca ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.ca li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 2px 16px;
  margin: 0;
  padding: 12px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.ca li p {
  flex-basis: 100%;
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .ca {
    padding: 14px;
  }
}
</style>
