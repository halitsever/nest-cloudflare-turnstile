/** The three widgets with the public test keys from each vendor's docs. Loaded only after a click. */
export interface Vendor {
  id: 'hcaptcha' | 'recaptcha' | 'turnstile';
  name: string;
  sitekey: string;
  /** Script that calls window[READY] once the API can render. */
  src: string;
  global: string;
  /** Seconds a token can be verified. */
  lifetime: number;
  look: string;
}

export const READY = 'captchaTryReady';

export const vendors: Vendor[] = [
  {
    id: 'hcaptcha',
    name: 'hCaptcha',
    sitekey: '10000000-ffff-ffff-ffff-000000000001',
    /** recaptchacompat=off: otherwise it installs itself as window.grecaptcha */
    src: `https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=${READY}hcaptcha`,
    global: 'hcaptcha',
    lifetime: 120,
    look: 'The test key never asks a question. With a real key on the free plan, most visitors get a puzzle here.',
  },
  {
    id: 'recaptcha',
    name: 'reCAPTCHA v2',
    sitekey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
    src: `https://www.google.com/recaptcha/api.js?render=explicit&onload=${READY}recaptcha`,
    global: 'grecaptcha',
    lifetime: 120,
    look: 'Tick the box. With a real key, some visitors then have to pick images.',
  },
  {
    id: 'turnstile',
    name: 'Turnstile',
    sitekey: '1x00000000000000000000AA',
    src: `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=${READY}turnstile`,
    global: 'turnstile',
    lifetime: 300,
    look: 'Most visitors only see it finish. Some have to tick the box, but there are no images.',
  },
];

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
