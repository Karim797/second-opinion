# RC29
- New first-screen proof panel: refute, repair, safe deadline, JSON receipt.
- New shared action verify_plan; skeptic is now a real challenger.
- Cross-origin caller page peer-demo.html (serve it from a second origin, ?site=https://your-site).
- deploy/ adapter replaces the older embedded-asset worker. No existing feature removed.

Deploy (free tier): `python3 deploy/build.py && cd deploy && npx wrangler deploy` (needs your Cloudflare login; not yet run).
Rollback: `git checkout rc28`, or use the original handoff ZIP.
