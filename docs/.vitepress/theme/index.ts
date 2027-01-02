import DefaultTheme from 'vitepress/theme-without-fonts';
import { withBase, type Theme } from 'vitepress';
import { h } from 'vue';
import BotException from './components/BotException.vue';
import CaptchaAlternatives from './components/CaptchaAlternatives.vue';
import CaptchaCost from './components/CaptchaCost.vue';
import CaptchaTry from './components/CaptchaTry.vue';
import CfBmReader from './components/CfBmReader.vue';
import BlockFinder from './components/BlockFinder.vue';
import ChallengeCheck from './components/ChallengeCheck.vue';
import HumanCheck from './components/HumanCheck.vue';
import HomePage from './components/HomePage.vue';
import Error503 from './components/Error503.vue';
import NetInternals from './components/NetInternals.vue';
import NotFound from './components/NotFound.vue';
import PortCheck from './components/PortCheck.vue';
import ProofOfWork from './components/ProofOfWork.vue';
import RecaptchaConvert from './components/RecaptchaConvert.vue';
import RedirectLoop from './components/RedirectLoop.vue';
import TestKeys from './components/TestKeys.vue';
import TurnstileDemo from './components/TurnstileDemo.vue';
import './style.css';

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'nav-bar-title-after': () =>
        h('span', { class: 'nav-title' }, [
          h('span', { class: 'nav-title-main' }, 'Cloudflare Turnstile'),
          h('span', { class: 'nav-title-sub' }, 'for NestJS'),
        ]),
      'nav-bar-content-after': () =>
        h(
          'a',
          { class: 'nav-cta', href: withBase('/get-started.html') },
          'Get started',
        ),
      'not-found': () => h(NotFound),
    }),
  enhanceApp({ app }) {
    app.component('BotException', BotException);
    app.component('CaptchaAlternatives', CaptchaAlternatives);
    app.component('CaptchaCost', CaptchaCost);
    app.component('CaptchaTry', CaptchaTry);
    app.component('CfBmReader', CfBmReader);
    app.component('BlockFinder', BlockFinder);
    app.component('ChallengeCheck', ChallengeCheck);
    app.component('HumanCheck', HumanCheck);
    app.component('HomePage', HomePage);
    app.component('Error503', Error503);
    app.component('NetInternals', NetInternals);
    app.component('PortCheck', PortCheck);
    app.component('ProofOfWork', ProofOfWork);
    app.component('RecaptchaConvert', RecaptchaConvert);
    app.component('RedirectLoop', RedirectLoop);
    app.component('TestKeys', TestKeys);
    app.component('TurnstileDemo', TurnstileDemo);
  },
} satisfies Theme;
