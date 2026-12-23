# Competition candidate · 23 December 2026

## Verified completion trace

The previous audit established the total count and last safe transfer minute. The new proof also shows a concrete synthetic FIFO replay of the recommended starting split for both delay branches. Retained calls start behind the existing queue, and transferred calls arrive together after the chosen travel time and wait behind retained calls. Each branch reports per-desk on-time/late counts, last transferred finish and first late call. The trace is published to the UI and the read-only plan_shift action only if the independent exhaustive audit and replay agree. The starting-split preview remains separate from the recommended plan.

At the built-in transfer stress test's minute 42, both delays finish 12 of 12. At 43, the best guarantee is 11 of 12. Under the recommended split at minute 43, delay B leaves a retained call at desk B finishing at minute 46, 1 minute past deadline. This is the explanation to show in the opening.

## Local validation and performance

`node test_schedule.mjs` checks 540 full synthetic schedule cases (1–500 calls), conservation of calls and transfer counts, actual deadlines, cutoff 42/43 and suppression of a corrupted audit. `node test_verifyplan.mjs` checks 540 independent plans and tamper cases. `python verify.py` runs the complete local browser and Node suite; new proof checks cover 360×600, 768×900 and 1366×900 and confirm the read-only action returns the same schedule.

Each distinct (transfer minute, move limit) pair is now enumerated once per audit, avoiding repeated exhaustive verification of identical inputs. Compared to review commit `7be79201d8cb305db5c64183c4509f410053d8e3`, a Node-only benchmark uses seven 500-call scenarios, four alternating warm/measured blocks per version (28 measured audits each).

| Milliseconds | Previous | Candidate |
| --- | ---: | ---: |
| P50 | 4.96 | 3.37 |
| P95 (nearest rank) | 20.88 | 16.76 |

Reproduce with `node bench_verify.mjs` or `node bench_verify.mjs --reference ../previous/verify-plan.js` when the previous file is present. These timings include the audit and new trace, exclude UI rendering and inference, and vary by machine. The simulator and read-only action tests use no live calls or paid model. No external conformance run was performed.
