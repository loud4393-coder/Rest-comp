# CORE Tech Store Demo — V3 Builder

A Flask/Vercel demo storefront for computer hardware with a three-zone PC builder.

## Features
- Store catalog, product pages, cart, favorites and checkout.
- PC builder with a component-category rail, searchable product catalog, and persistent build draft.
- Add/replace/remove one component per category; draft is stored in browser localStorage.
- Live subtotal, completion indicator and basic compatibility checks (CPU platform, RAM type, board/case form factor, GPU clearance and PSU wattage).
- Build request sent to `/api/demo-build`; the server validates selected IDs and calculates prices independently before Telegram delivery.

## Deploy
Set `BOT_TOKEN` and `ADMIN_ID` in Vercel Environment Variables. Deploy with the included `vercel.json`.

## Notes
All inventory, pricing and compatibility specifications are illustrative demo data. The compatibility rules are intentionally limited and are not a substitute for checking exact manufacturer specifications, BIOS support, cooler clearance, power connectors, or regional availability. Test Telegram delivery after deployment. Never commit real bot tokens.
