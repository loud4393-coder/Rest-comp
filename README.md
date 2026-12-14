# CORE Tech Store Demo — V4 PC Builder

A Flask/Vercel demo storefront for computer hardware with a three-zone PC builder.

## Builder layout
- Desktop: component categories on the left, searchable component cards in the center, live build draft on the right.
- Mobile: horizontally scrollable component categories, two-column product cards, and a bottom-sheet build draft.
- Add or replace one component per category; remove items from the draft; subtotal and completion status update immediately.
- Draft persists in browser `localStorage`.
- Basic compatibility filtering/checks cover CPU platform, RAM type, board/case form factor, GPU clearance and PSU wattage.
- Build request posts selected IDs to `/api/demo-build`; the server validates IDs and recalculates prices before Telegram delivery.

## Deploy
Set `BOT_TOKEN` and `ADMIN_ID` in Vercel Environment Variables. Deploy with the included `vercel.json`.

## Important demo limitations
All inventory, prices and compatibility specifications are illustrative. This is not a live stock integration and does not fully validate BIOS support, cooler clearance, power connectors, or every manufacturer-specific dimension. Confirm real stock and compatibility before treating a configuration as orderable. Test Telegram delivery after deployment. Never commit real bot tokens.
