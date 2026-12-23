# RC26 · Shared-delay red team

## The problem
Independent desk-A-only and desk-B-only stress branches can miss a worse joint delay. For a shared total integer delay budget D, evaluate all D+1 full-budget distributions; decreasing delays cannot worsen completion under this model, so these distributions suffice for the worst-case guarantee. Optimize the starting split and allowed recourse transfer under the existing move and arrival constraints. An independent capacity bound can certify no better solution; an independent discrete service trace checks witnesses. Search the smallest deadline extension that covers every distribution.

## Local evidence (23 December 2026)
- Showcase: 12 calls, service duration 3 minutes at both desks, no backlog, 24 total incident minutes, deadline 30 minutes, at most four transfers, arrival at minute 3.
- Existing endpoint-only guarantee: 12/12. Joint worst case A=1/B=23: 11/12; the best possible capacity bound is also 11. Exhaustive search covers 25 full-budget distributions × 13 starting splits = 325 combinations. Increasing the deadline by one minute restores 12/12 for all distributions; no smaller integer extension works.
- Independent event simulation cross-checked all feasible start/final splits and delay pairs, including interior allocations, for 324 synthetic scenarios. Recovery minimality and all boundary slider values checked.
- Local Node timing (24 measured runs after four warmups): showcase median/P95 0.106/2.341 ms; 500 calls and 720-minute total 6.762/11.293 ms; 500 calls and 1,440-minute total 11.570/14.292 ms.
- Full `verify.py` exited 0; new browser action, falsification, and minimum recovery passed at 360×600, 768×900, and 1366×900.

## Reproduce and interpret
Run `node test_shared_delay.mjs` and `python verify.py` with the existing local dependencies and Chromium. These are guarantees within the stated integer-minute synthetic model, not real-world service guarantees. `plan_shift` was exercised locally; external dispatcher/model conformance was not run. No paid services or deployment.

## First ten seconds
Open the hidden joint-delay showcase: “The old plan says 12/12. Can we break it?” Show joint delay A=1/B=23 → 11/12. Click the recovery button → 12/12. Explain the one-minute extension and 325 combinations, then show how the transfer policy and verification work.

![Local synthetic adversarial shared-delay example](Advanced-Preview.png)
