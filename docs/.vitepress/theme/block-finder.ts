/** Two quick tests are enough to tell an extension from a network filter. */
export type Place =
  'chrome' | 'edge' | 'firefox' | 'safari' | 'iphone' | 'android';
export type Outcome = 'unknown' | 'works' | 'same';

export const PLACES: Record<Place, string> = {
  chrome: 'Chrome on a computer',
  edge: 'Edge on a computer',
  firefox: 'Firefox on a computer',
  safari: 'Safari on a Mac',
  iphone: 'iPhone or iPad',
  android: 'Android phone',
};

const PRIVATE: Record<Place, string> = {
  chrome:
    'Press Ctrl+Shift+N, or Cmd+Shift+N on a Mac, and open the page there.',
  edge: 'Press Ctrl+Shift+N, or Cmd+Shift+N on a Mac, and open the page there.',
  firefox:
    'Press Ctrl+Shift+P, or Cmd+Shift+P on a Mac, and open the page there.',
  safari: 'Press Cmd+Shift+N and open the page there.',
  iphone: 'In Safari, open the tab view, switch to Private and load the page.',
  android: 'In Chrome, tap the three dots, then New Incognito tab.',
};

const EXTENSIONS: Record<Place, string> = {
  chrome:
    'Type chrome://extensions in the address bar and turn the extensions off one at a time. Reload the page after each.',
  edge: 'Type edge://extensions in the address bar and turn the extensions off one at a time. Reload the page after each.',
  firefox:
    'Type about:addons in the address bar, open Extensions and turn them off one at a time. Reload the page after each.',
  safari:
    'Choose Safari > Settings > Extensions and clear the checkboxes one at a time. Reload the page after each.',
  iphone:
    'Open Settings > Apps > Safari > Extensions and turn off content blockers one at a time. Reload the page after each.',
  android:
    'Chrome on Android has no extensions, so clear the cookies of that one site and reload. In Firefox or Samsung Internet, turn off the ad blocker add-on.',
};

const phone = (place: Place) => place === 'iphone' || place === 'android';

export const ADMIN_MESSAGE = `Hello,

Some websites show "Please unblock challenges.cloudflare.com to proceed" on our network. The page works on another connection.

Could you allow https://challenges.cloudflare.com in the web filter and the DNS filter, for scripts and frames? It is Cloudflare's domain for bot checks, and sign-in forms on many sites load it.

Thank you`;

export function findBlock(
  place: Place,
  hidden: Outcome,
  network: Outcome,
): { cause: string; steps: string[]; admin: boolean } {
  if (hidden === 'works')
    return {
      cause:
        place === 'android'
          ? 'Saved site data or an add-on in your browser'
          : 'An extension in your browser',
      steps: [
        EXTENSIONS[place],
        'When you find the one, turn the rest back on and allow challenges.cloudflare.com in it, or switch it off for that site only.',
      ],
      admin: false,
    };
  if (network === 'works')
    return {
      cause: 'Your network, or a DNS filter on it',
      steps: [
        'At home, search the log of Pi-hole, AdGuard Home, NextDNS or your router for challenges.cloudflare.com and allow it.',
        'At work, at school or in a hotel, only the administrator can change it. Send the message below.',
      ],
      admin: true,
    };
  if (hidden === 'unknown')
    return {
      cause: 'Not clear yet. Try a private window first',
      steps: [
        PRIVATE[place],
        'Come back and choose what happened. Extensions are normally off in a private window, so this test separates them from everything else.',
      ],
      admin: false,
    };
  if (network === 'unknown')
    return {
      cause: 'Probably not an extension. Try another network',
      steps: [
        phone(place)
          ? 'Turn Wi-Fi off, load the page over mobile data, then choose what happened.'
          : 'Connect the computer to the hotspot of your phone, load the page, then choose what happened.',
      ],
      admin: false,
    };
  return {
    cause: 'Something on this device, or an outage',
    steps: [
      phone(place)
        ? 'Turn off VPN and ad-blocking apps. They filter every network the phone uses.'
        : 'Turn off the VPN and the web protection of your antivirus. They filter every network the computer uses.',
      ...(place === 'android'
        ? [
            'Set Settings > Network & internet > Private DNS to Automatic. The names can differ on your phone.',
          ]
        : []),
      'Open the page on a second device. If that fails too, look for an outage on cloudflarestatus.com and wait.',
      'Update the browser and check that JavaScript is on.',
    ],
    admin: false,
  };
}

export function guessPlace(agent: string, touchPoints: number): Place {
  if (/iPhone|iPad/.test(agent) || (/Macintosh/.test(agent) && touchPoints > 1))
    return 'iphone';
  if (/Android/.test(agent)) return 'android';
  if (/Edg\//.test(agent)) return 'edge';
  if (/Firefox\//.test(agent)) return 'firefox';
  if (/Chrome\//.test(agent)) return 'chrome';
  return /Safari\//.test(agent) ? 'safari' : 'chrome';
}
