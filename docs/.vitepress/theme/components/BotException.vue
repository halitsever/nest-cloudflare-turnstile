<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  accessRuleScript,
  MOST_RULES,
  readAddresses,
  skipExpression,
  type Plan,
} from '../bot-fight';

const plan = ref<Plan>('free');
const text = ref('');
const path = ref('');
const agent = ref('');
const note = ref('');
const loading = ref(false);
const failed = ref(false);
const copied = ref(false);

const read = computed(() => readAddresses(text.value));
const tooMany = computed(() => read.value.rules.length > MOST_RULES);
const output = computed(() => {
  if (plan.value === 'paid')
    return skipExpression(read.value, path.value, agent.value);
  return read.value.rules.length && !tooMany.value
    ? accessRuleScript(read.value.rules, note.value)
    : '';
});
const agentOnly = computed(
  () =>
    plan.value === 'paid' &&
    agent.value.trim() !== '' &&
    !read.value.rules.length,
);

async function github() {
  loading.value = true;
  failed.value = false;
  try {
    const res = await fetch('https://api.github.com/meta');
    if (!res.ok) throw new Error(String(res.status));
    text.value = (await res.json()).hooks.join('\n');
    note.value = 'GitHub webhooks';
  } catch {
    failed.value = true;
  }
  loading.value = false;
}

async function copy() {
  await navigator.clipboard.writeText(output.value);
  copied.value = true;
  setTimeout(() => (copied.value = false), 1600);
}
</script>

<template>
  <section class="be" aria-label="Build an exception">
    <label for="be-plan">Cloudflare plan of the domain</label>
    <select id="be-plan" v-model="plan">
      <option value="free">Free (Bot Fight Mode)</option>
      <option value="paid">
        Pro, Business or Enterprise (Super Bot Fight Mode)
      </option>
    </select>

    <label for="be-ips">Addresses of the client you trust</label>
    <textarea
      id="be-ips"
      v-model="text"
      rows="4"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      placeholder="203.0.113.7, 198.51.100.0/28 or AS64500"
    />
    <div class="be-row">
      <button type="button" :disabled="loading" @click="github">
        {{ loading ? 'Loading...' : 'Use GitHub webhooks' }}
      </button>
      <button v-if="text" type="button" @click="text = ''">Clear</button>
    </div>
    <p v-if="failed" role="alert">
      GitHub did not answer. Copy the <code>hooks</code> list from
      api.github.com/meta instead.
    </p>

    <template v-if="plan === 'paid'">
      <label for="be-path">Only on this path (optional)</label>
      <input id="be-path" v-model="path" placeholder="/api/" />
      <label for="be-agent">User agent contains (optional)</label>
      <input id="be-agent" v-model="agent" placeholder="MyClient/1.0" />
    </template>
    <template v-else>
      <label for="be-note">Note for the rule (optional)</label>
      <input id="be-note" v-model="note" placeholder="Payment webhooks" />
    </template>

    <div aria-live="polite">
      <p v-if="read.bad.length" class="be-bad">
        Not used: {{ read.bad.slice(0, 5).join(', ') }}. Check the spelling, or
        the range is too large.
      </p>
      <p v-if="tooMany" class="be-bad">
        That is more than {{ MOST_RULES }} rules. Ask the service for a shorter
        list.
      </p>
      <template v-else-if="output">
        <p v-if="plan === 'free'" class="be-big">
          {{ read.rules.length }}
          {{ read.rules.length === 1 ? 'rule' : 'rules' }} with the action Allow
        </p>
        <p v-else class="be-big">Custom rule with the action Skip</p>
        <ul v-if="plan === 'free' && read.notes.length">
          <li v-for="line in read.notes" :key="line">{{ line }}</li>
        </ul>
        <p v-if="agentOnly" class="be-bad">
          Any script can send this user agent. Add a path or addresses to narrow
          the rule.
        </p>
      </template>
    </div>
    <div v-if="output" class="be-out">
      <button type="button" @click="copy">
        {{ copied ? 'Copied' : 'Copy' }}
      </button>
      <pre tabindex="0" aria-label="Result"><code>{{ output }}</code></pre>
    </div>
    <p v-if="output && plan === 'free'">
      Run it in a terminal with your zone ID and an API token that has the
      <strong>Firewall Services</strong> edit permission for this domain.
    </p>
    <p v-else-if="output">
      Paste it with <strong>Edit expression</strong>, choose
      <strong>Skip</strong> and tick
      <strong>All Super Bot Fight Mode rules</strong>.
    </p>
  </section>
</template>

<style scoped>
.be {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.be label {
  display: block;
  margin-top: 18px;
  font-size: 15px;
  font-weight: 600;
}

.be label:first-child {
  margin-top: 0;
}

.be select,
.be input,
.be textarea {
  display: block;
  width: 100%;
  min-height: 44px;
  margin-top: 8px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 16px;
}

.be select {
  appearance: auto;
}

.be textarea {
  padding-block: 10px;
  font-family: var(--vp-font-family-mono);
  line-height: 1.5;
}

.be-row {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

.be button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
}

.be p,
.be ul {
  margin: 12px 0 0;
  font-size: 15px;
  line-height: 1.6;
}

.be .be-big {
  margin-top: 20px;
  font-size: 19px;
  font-weight: 600;
}

.be .be-bad {
  color: var(--vp-c-danger-1);
}

.be-out {
  position: relative;
  margin-top: 14px;
}

.be-out button {
  position: absolute;
  top: 8px;
  right: 8px;
  min-height: 34px;
  border-color: #4a4f5a;
  background: #16181d;
  color: #fff;
}

.be-out pre {
  max-height: 340px;
  margin: 0;
  padding: 52px 14px 14px;
  overflow: auto;
  border-radius: 6px;
  background: #16181d;
  color: #d7dae0;
  font-size: 13px;
  line-height: 1.6;
}

.be-out code {
  color: inherit;
}

.be :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .be {
    padding: 14px;
  }
}
</style>
