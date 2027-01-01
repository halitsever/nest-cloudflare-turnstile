<script setup lang="ts">
import { computed, ref } from 'vue';
import { convertRecaptcha } from '../recaptcha-convert';

const end = '</' + 'script>';
const samples = [
  {
    name: 'v2 form',
    code: `<script src="https://www.google.com/recaptcha/api.js" async defer>${end}

<form action="/login" method="POST">
  <input name="email" type="email">
  <div class="g-recaptcha" data-sitekey="your-recaptcha-key"></div>
  <button>Log in</button>
</form>`,
  },
  {
    name: 'PHP check',
    code: `$url = 'https://www.google.com/recaptcha/api/siteverify';
$data = ['secret' => $secret, 'response' => $_POST['g-recaptcha-response']];
$answer = json_decode(file_get_contents($url . '?' . http_build_query($data)));
if ($answer->success && $answer->score >= 0.5) {
  login();
}`,
  },
  {
    name: 'v3 script',
    code: `<script src="https://www.google.com/recaptcha/api.js?render=your-recaptcha-key">${end}
<script>
grecaptcha.ready(() => {
  grecaptcha.execute('your-recaptcha-key', { action: 'login' }).then(send);
});
${end}`,
  },
];

const input = ref(samples[0].code);
const result = computed(() => convertRecaptcha(input.value));
const copied = ref('');

async function copy() {
  try {
    await navigator.clipboard.writeText(result.value.code);
    copied.value = 'Copied';
  } catch {
    copied.value = 'Select and copy by hand';
  }
  setTimeout(() => (copied.value = ''), 2000);
}
</script>

<template>
  <div class="rc">
    <div class="rc-samples" role="group" aria-label="Examples">
      <button
        v-for="sample in samples"
        :key="sample.name"
        type="button"
        :aria-pressed="input === sample.code"
        @click="input = sample.code"
      >
        {{ sample.name }}
      </button>
    </div>
    <label for="rc-in">Your reCAPTCHA code</label>
    <textarea
      id="rc-in"
      v-model="input"
      rows="9"
      spellcheck="false"
      autocomplete="off"
    />
    <template v-if="result.changes.length || result.todo.length">
      <div class="rc-bar">
        <span>With Turnstile</span>
        <button type="button" @click="copy">{{ copied || 'Copy' }}</button>
      </div>
      <pre tabindex="0"><code>{{ result.code }}</code></pre>
      <p v-if="result.changes.length">
        <b>Changed:</b> {{ result.changes.join(', ').toLowerCase() }}.
      </p>
      <template v-if="result.todo.length">
        <p><b>Left for you:</b></p>
        <ul>
          <li v-for="item in result.todo" :key="item">{{ item }}</li>
        </ul>
      </template>
    </template>
    <p v-else-if="input.trim()">No reCAPTCHA names found in this code.</p>
  </div>
</template>

<style scoped>
.rc {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
  font-size: 15px;
}

.rc-samples {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.rc button {
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  font-size: 14px;
}

.rc button[aria-pressed='true'] {
  border-color: var(--cf-orange-text);
  color: var(--cf-orange-text);
}

.rc label {
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
}

.rc textarea,
.rc pre {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: 12px;
  overflow: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.6;
  white-space: pre;
}

.rc textarea {
  resize: vertical;
}

.rc-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 16px 0 8px;
  font-weight: 600;
}

.rc p {
  margin: 12px 0 0;
  line-height: 1.6;
}

.rc ul {
  margin: 4px 0 0;
  padding-left: 20px;
}
</style>
