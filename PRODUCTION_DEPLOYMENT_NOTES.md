# ProtoVox production deployment notes

This repository has been prepared for a Vercel Next.js build while keeping Supabase Edge Functions in the repository.

## Vercel environment variables

Set these in Vercel → Project → Settings → Environment Variables (Production, and Preview if needed):

- `SUPABASE_URL`: the Supabase project URL.
- `SUPABASE_PUBLISHABLE_KEY`: the Supabase publishable/anon key intended for browser/server client use.
- `SITE_URL`: `https://www.protovox.tech` (or the canonical production hostname you choose).

Do not put `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, or other private secrets in `NEXT_PUBLIC_*` variables or commit them to Git.

## Supabase Edge Function

The `supabase/functions/pay` function is intentionally retained. The root `tsconfig.json` excludes `supabase/functions` from the Next.js TypeScript project because that function runs on Deno, not the Vercel Node.js runtime. This does not remove the function or prevent Supabase CLI deployment.

Deploy it separately after linking the correct Supabase project:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy pay
```

Set its secrets in Supabase (not Vercel unless another server route explicitly needs them):

```bash
supabase secrets set SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... RAZORPAY_KEY_ID=... RAZORPAY_KEY_SECRET=...
```

Use the real values locally in your terminal; never commit them.

## Database warning — do not apply blindly

The repository currently contains two data models:

- `supabase/migrations/001_core.sql` and `002_listings.sql` define the newer `profiles`, `listings`, and `requests` model used by the Next.js application.
- `commerce.sql` and related legacy SQL define `pv_*` commerce tables used by older storefront/payment code. The payment Edge Function queries `pv_orders`.

These models are not unified. The payment function cannot work against a database where the `pv_orders` table has not been created. Review and reconcile the SQL against the live Supabase schema before applying migrations or enabling real payments. Back up the database first.

## Verification still required

A successful Vercel build does not prove that Supabase authentication, RLS, storage, payment processing, or all legacy static pages work in production. Test those against a staging project before accepting live orders/payments.
