# ProtoVox homepage routing fix

## What changed
- Published the original static ProtoVox website files and their assets under `public/`, keeping their relative paths intact.
- Updated `proxy.ts` to internally rewrite requests for `/` to `/index.html`.
- The browser address remains `https://protovox.tech/`; the original `index.html` is now the intended root homepage.
- Existing Next.js routes such as `/portal` and `/admin` remain in place.

## Deploy
1. Replace the project contents in the GitHub repository with this project (or copy the changed `public/` folder and `proxy.ts`).
2. Commit and push to the branch connected to Vercel.
3. In Vercel, redeploy the latest commit and then test `https://protovox.tech/` in a private/incognito window.

## Validation note
The original HTML and its referenced local assets are present in `public/`. A full Next.js production build could not be run in this environment because dependency installation did not complete (`next` was not available after `npm ci` timed out). Run `npm ci` and `npm run build` locally or in Vercel before treating the deployment as verified.

## Scope
This package fixes the homepage routing mismatch. It does not claim to complete or verify the separate UPI payment submission and founder approval workflow. No Supabase schema or payment security policies were changed here.
