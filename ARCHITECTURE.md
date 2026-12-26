# Architecture
    person ──> proof panel (second.js) ──┐
    other site ──> bridge/ iframe ───────┼──> verify-action.js (pure, read-only)
    dispatcher ──> skeptic ──────────────┘      closed form + queue walk must agree
    dispatcher ──> planner / read_queues, plan_shift, audit_totals (consent-gated, local only)

- agent-manifest.json and dispatch.network.json: public network description. dispatch.hocon mirrors the JSON.
- runtime/: Cognizant reference runtime (Apache-2.0).
- runtime.js: simulator and strict network allowlist; change it whenever network tools change.
- bridge/agent-manifest.json loads only verify-action.js, so no page data reaches other origins.
- server.py for local use; deploy/ for Cloudflare Workers static assets plus read-only /mcp.
