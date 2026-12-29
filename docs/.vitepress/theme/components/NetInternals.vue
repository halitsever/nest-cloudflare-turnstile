<script setup lang="ts">
import { computed, ref } from 'vue';

type Problem = 'old' | 'dns' | 'https' | 'blocked';
type System = 'windows' | 'mac' | 'linux';

const problem = ref<Problem>('old');
const system = ref<System>('windows');
const copied = ref('');

const FLUSH: Record<System, string> = {
  windows: 'ipconfig /flushdns',
  mac: 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder',
  linux: 'sudo resolvectl flush-caches',
};
const DNS = {
  code: 'chrome://net-internals/#dns',
  text: 'In a new tab, open this and press "Clear host cache". Nothing confirms it, that is normal.',
};
const SOCKETS = {
  code: 'chrome://net-internals/#sockets',
  text: 'Open this and press "Flush socket pools". Chrome closes its open connections.',
};

const steps = computed(() => {
  const os = {
    code: FLUSH[system.value],
    text: 'Run this in a terminal first. Chrome asks your computer, so an old answer there would come straight back.',
  };
  if (problem.value === 'https')
    return [
      {
        code: 'chrome://net-internals/#hsts',
        text: 'Open this. Under "Delete domain security policies", type the name without https:// and press "Delete".',
      },
      {
        code: '',
        text: 'Type the name under "Query HSTS domain". If it says "Not found", the rule is gone. If it still shows a static_sts_domain, the name is built into Chrome and can\'t be deleted.',
      },
    ];
  if (problem.value === 'blocked')
    return [
      SOCKETS,
      {
        code: '',
        text: 'Reload the page. If the error stays, it is not caused by an old connection.',
      },
    ];
  if (problem.value === 'dns')
    return [
      os,
      DNS,
      {
        code: '',
        text: 'On the same page, type the name under "DNS lookup". An address means the name works again. An error means the name itself or your DNS server has the problem.',
      },
    ];
  return [
    os,
    DNS,
    SOCKETS,
    {
      code: '',
      text: 'Reload the page with Ctrl+Shift+R, on a Mac with Cmd+Shift+R.',
    },
  ];
});
const needsSystem = computed(
  () => problem.value === 'old' || problem.value === 'dns',
);

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = text;
    setTimeout(() => (copied.value = ''), 1500);
  } catch {
    copied.value = '';
  }
}
</script>

<template>
  <div class="ni">
    <label for="ni-problem">What is wrong?</label>
    <select id="ni-problem" v-model="problem">
      <option value="old">I still see the old site</option>
      <option value="dns">The address can't be found</option>
      <option value="https">Chrome insists on https</option>
      <option value="blocked">Connections hang or break off</option>
    </select>
    <template v-if="needsSystem">
      <label for="ni-system">Your computer</label>
      <select id="ni-system" v-model="system">
        <option value="windows">Windows</option>
        <option value="mac">Mac</option>
        <option value="linux">Linux with systemd</option>
      </select>
    </template>
    <ol aria-live="polite">
      <li v-for="step in steps" :key="step.text">
        <p>{{ step.text }}</p>
        <div v-if="step.code" class="ni-code">
          <code>{{ step.code }}</code>
          <button
            type="button"
            :aria-label="`Copy ${step.code}`"
            @click="copy(step.code)"
          >
            {{ copied === step.code ? 'Copied' : 'Copy' }}
          </button>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.ni {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.ni label {
  display: block;
  font-size: 15px;
  font-weight: 600;
}

.ni select {
  width: 100%;
  min-height: 44px;
  margin: 8px 0 16px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 16px;
  appearance: auto;
}

.ni ol {
  margin: 4px 0 0;
  padding-left: 22px;
}

.ni li {
  margin: 0;
  padding: 10px 0;
}

.ni li p {
  margin: 0;
  line-height: 1.6;
}

.ni-code {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  padding: 8px 8px 8px 12px;
  border-radius: 6px;
  background: #16181d;
}

.ni-code code {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: #d7dae0;
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.ni button {
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid #4a4f5a;
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}

.ni :focus-visible {
  outline: 2px solid var(--cf-orange-text);
  outline-offset: 2px;
}

@media (max-width: 640px) {
  .ni {
    padding: 14px;
  }
}
</style>
