# ProtoVox mobile navigation and contact fixes

## Changes
- The mobile menu now opens as one horizontal, swipeable navigation row rather than a two-column list.
- Home links point to `/` instead of `index.html`.
- Requests to `/index.html` are permanently redirected to `/` by `proxy.ts`; `/` continues to internally serve the original static `public/index.html` homepage.
- Gmail compose now opens in the current tab to avoid mobile popup blockers.
- Added an `Open email app` fallback that creates a pre-filled `mailto:` draft for `protovox.tech@gmail.com`.
- Mirrored the updated homepage, script and stylesheet in the root and `public/` copies.

## Validation
- `node --check` passed for `script.js`, `public/script.js`, `site.js` and `public/site.js`.
- A full Next.js production build was not run in this environment because project dependencies are not installed here.

## Deployment
Deploy the complete project folder to Vercel. After deployment, test both `https://protovox.tech/` and `https://protovox.tech/index.html` (the latter should redirect to `/`). On a phone, open the menu and swipe horizontally to reach the remaining links. Test both email buttons; Gmail browser compose requires a signed-in Gmail session, while the email-app fallback requires a configured mail app on the device.
