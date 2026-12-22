# V25 verification

## Completed checks

- All JavaScript and test files pass Node syntax checks.
- Static validation covers 12 HTML pages, local links/assets and unique IDs.
- Unit tests pass for all eight request types, validation, unique catalogue
  entries and images, search, filters, sort, saved state, card controls,
  selected-kit form prefill, safe escaping, all 16 detail routes and a missing
  slug.
- Generated asset contact sheets were visually reviewed, and the assets
  are optimized WebP images.

## Browser smoke tests (included; not executed)

A Chromium runtime was not available in the work environment, and the cloud
browser could not reach localhost. Therefore real browser screenshots,
interaction timing, responsive visual layout and integration with the DOM
are not verified. The included Playwright smoke tests are intended for local
verification.

    npm install --no-save playwright
    npx playwright install chromium
    node tests/smoke.cjs

The suite uses a local HTTP server and mocks Supabase. It blocks external
connections and does not transmit genuine enquiries, credentials, or records.
It covers public routes, kit hover and quick view, category filters, searching,
saving, comparison, all eight request forms, the enquiry fallback, kit finder,
readiness progress, planner workflow, founder console and mobile layout.

## Before production

- Preview all pages in a real browser at desktop, tablet and phone widths.
- Test hover and keyboard focus, touch quick view, saving and comparison.
- Confirm project accuracy, images, pricing and component availability.
- Test with a staging Supabase project: request submission, founder
  authentication, role restrictions and request management.
- Review privacy disclosures and business contact information.
- Back up the production database before any required initial V24 migration.
