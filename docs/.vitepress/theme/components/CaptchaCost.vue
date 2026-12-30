<script setup lang="ts">
import { computed, reactive } from 'vue';
import { costs } from '../captcha-cost';

const need = reactive({ checks: 50000, widgets: 3, hostnames: 5 });
/** An empty or odd field counts as the smallest sensible number. */
const whole = (value: unknown, least: number) =>
  Math.min(1e9, Math.max(least, Math.floor(Number(value) || 0)));
const rows = computed(() =>
  costs({
    checks: whole(need.checks, 0),
    widgets: whole(need.widgets, 1),
    hostnames: whole(need.hostnames, 1),
  }),
);
const money = (usd: number | null) =>
  usd === null
    ? 'Ask sales'
    : usd.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      });
</script>

<template>
  <div class="tk">
    <div class="tk-fields">
      <label
        >Checks a month
        <input v-model="need.checks" type="number" min="0" step="1000"
      /></label>
      <label
        >Widgets <input v-model="need.widgets" type="number" min="1"
      /></label>
      <label
        >Hostnames <input v-model="need.hostnames" type="number" min="1"
      /></label>
    </div>
    <ul aria-live="polite">
      <li v-for="row in rows" :key="row.name">
        <span>{{ row.name }}</span>
        <strong
          >{{ money(row.usd)
          }}<small v-if="row.usd !== null"> a month</small></strong
        >
        <p>{{ row.note }}</p>
      </li>
    </ul>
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

.tk :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

.tk-fields {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 12px;
}

.tk-fields label {
  font-size: 14px;
  font-weight: 600;
}

.tk-fields input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 44px;
  margin-top: 6px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 16px;
}

.tk ul {
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
}

.tk li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 2px 16px;
  margin: 0;
  padding: 12px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.tk li strong {
  font-size: 19px;
}

.tk li small {
  font-size: 14px;
  font-weight: 400;
}

.tk li p {
  flex-basis: 100%;
  margin: 0;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .tk {
    padding: 14px;
  }
}
</style>
