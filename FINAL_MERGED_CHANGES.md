# ProtoVox final merged package

This package is based on the latest project archive supplied for this update.

## Included changes
- Preserved the original ProtoVox homepage and its `/` routing through the existing `proxy.ts` rewrite to `/index.html`.
- Synced the intended root homepage into `public/index.html` so the deployed static page matches the source homepage.
- Removed the IoT / AI / ML / Hardware / Robotics button strip beneath the hero rover. The rover itself and its existing controls remain.
- Kept the domain-specific Build Planner, with separate Robotics, IoT, AI/ML, Electronics and 3D Design plans, experience-level adjustments and budget-aware scope.
- Reduced spacing in the Build Planner form.
- Made the technology ticker text and cyan symbols brighter.
- Changed ProtoVox social links to the supplied official LinkedIn profile.
- Made the mobile navigation a single horizontally swipeable row when opened.
- Preserved the delivery-address field and existing checkout layout from the supplied project.
- Preserved the existing same-tab Gmail compose behaviour and email-app fallback.

## Validation
JavaScript syntax, archive integrity and project static checks were run where available. A successful full Vercel production build is not claimed unless separately confirmed in the deployment environment.

## Important
This merge does not claim that the UPI payment and founder approval workflow is fully integrated. Existing database and payment limitations documented in `PROTOVOX_UPI_INTEGRATION_STATUS.md` remain applicable.
