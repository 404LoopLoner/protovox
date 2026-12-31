# ProtoVox UPI integration status

## Configured payment destination

- UPI ID: `geethason064-1@oksbi`
- Payee label: `ProtoVox`
- Currency: INR
- Verification: manual bank-side verification only

## Included in this package

- `app/upi.ts` provides a validated UPI payment-intent link builder.
- `supabase/config.toml` is pinned to the supplied project reference.
- Existing Razorpay Edge Function source is retained; it has **not** been deployed or silently repurposed.

## Important remaining work before accepting payments

This archive is not a fully completed production payment integration. The current Next.js portal (`app/actions.ts` and `app/portal.tsx`) expects `profiles`, `listings`, `requests`, and `is_staff()`. The live database audit showed those objects are absent, while the existing database uses legacy ProtoVox tables and `is_proto_founder()`.

Consequently, do not deploy this as a claim that the Next.js portal or payment workflow is production-ready. The UPI helper alone does not create a payment record, validate a UTR, verify settlement, or update an order. A student-submitted UTR is untrusted input and must remain pending until a founder checks the actual bank transaction.

Before enabling payment submissions, implement and test a server-side action that:
1. authenticates the student with Supabase;
2. loads the item and price from a trusted database record (never from a client-submitted amount);
3. creates a pending payment record tied to the authenticated user and order;
4. validates UTR format and prevents duplicate references;
5. permits only `is_proto_founder()`-authorised founders to approve/reject;
6. records reviewer and timestamp, and changes the order state transactionally.

Do not expose `SUPABASE_SERVICE_ROLE_KEY`, Supabase secret keys, JWT secrets, or bank credentials in client-side variables or Git.

## Environment

Add `NEXT_PUBLIC_PROTO_VOX_UPI_ID=geethason064-1@oksbi` in Vercel and local `.env.local` if desired. This UPI ID is public payment-routing information, not a bank login credential. Never store UPI PINs or OTPs.
