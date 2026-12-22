# ProtoVox 3.0

Extract the ZIP and open index.html. The original HTML site and the Founders page are retained. For a more complete local preview run python -m http.server 8000 in this directory and visit http://localhost:8000. The existing Supabase project URL and publishable key are still in supabase-config.js. Forms can send real requests. Use a separate test project before trying submissions.

## Explore

- portal.html#search searches projects, components and kits. Saved items, cart and recent views use browser storage. Use HTTP for consistent storage across pages. Local file mode retains the earlier single-kit order form.
- portal.html#inspect/solar-energy-tracker opens a 3D concept box with a movable lid and tray. Downloadable guides are introductory project references. They do not replace tested assembly and wiring instructions.
- portal.html#account manages a profile, portfolio, progress, support requests and order history. Sign in before making applications. Guest records are not automatically linked. Updates display when you refresh. Portfolio export uses Print to PDF.
- portal.html#programmes accepts interest forms. The team handles matching and introductions manually. portal.html#partner includes a downloadable brochure. Replace the brochure when your offerings change.
- portal.html#lab lists proposed projects. The Innovation Lab page includes a WebGL sensor assembly with manual separation. A static picture appears without WebGL.
- founder.html handles existing enquiries and bookings. portal.html#manage handles store operations and public listings. The same founder identity is required.

## Backend setup

1. Back up your database. Use a staging Supabase project. For a fresh database run SUPABASE_SETUP.sql then PROTO_VOX_INTERNSHIP_MIGRATION.sql then commerce.sql once in SQL Editor. For an existing founder setup check the request table and founder function against SUPABASE_SETUP.sql first, apply the internship migration and run commerce.sql once. Do not run the older compatibility script afterwards. Check existing custom policies and grants. The new tables use row-level security.
2. Set the project URL and publishable key in supabase-config.js. Never put a service key or payment secret in public files. Configure email confirmation, permitted redirect URLs, SMTP and rate limits. Create founder users and add their verified Auth UUIDs to founder_admins via SQL Editor as shown in SUPABASE_SETUP.sql. Keep enrolment restricted.
3. Sign into the founder tools. Verify each price, set actual available units including digital licences and add serviceable PIN codes with whole-rupee delivery fees. All initial stocks are zero. The cart uses database prices. Keep project-data.js indicative catalogue prices consistent when changing prices. Publish approved warranty, return, shipping and privacy terms before selling. Listings can link to externally hosted resources. Use only verified partner details and consented demos.
4. Configure a Razorpay test account with automatic capture. In Supabase Edge Function secrets set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Link the Supabase CLI to the staging project and run supabase functions deploy pay from this directory. For projects with asymmetric JWT signing, use the appropriate gateway JWT setting for your project. The function validates the bearer token through Auth. Test a full payment, interrupted payment and duplicate callback with test keys before enabling live credentials.
5. Pending orders reserve inventory immediately. Review pending orders regularly and cancel abandoned ones to release stock. Confirmation enables payment. The server verifies captured status, currency, order and amount through Razorpay. Check payment in the student portal reconciles a missed callback. There is no automatic webhook, reservation expiry, courier API or refund handling. Reconcile interrupted payments in the gateway, and manually resolve open gateway orders before cancelling. Record dispatch or email delivery and then mark delivered. Only delivered orders qualify for review. Approve submissions in founder tools. Revenue shows captured gross receipts including delivery, before fees or refunds.
6. Deploy only web assets to static hosting. Exclude SQL, source notes, deployment scripts and supabase/ from the public hosting directory. Review the existing GitHub Pages workflow before pushing. This archive has not been published. Restrict API origins and add monitoring, abuse controls, backups and appropriate privacy and consent procedures before public rollout.

## Checks

Local Chromium desktop and narrow viewport navigation, mocked cart checkout, local PostgreSQL-compatible migration and order checks. No live order placed. No production auth, payment, partner, shipping or fulfilment service was tested. This release extends the existing static project, without a Next.js migration.

