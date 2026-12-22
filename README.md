# Second Opinion

## RC19 · When should you distrust history?

Run the 12-shift stress test. Switching the delayed desk after three shifts gives 136 on time against 132 for fixed protection. Switching after six gives 131 against 132. The supervisor sees the cost of relying on stale evidence.

Before each shift the planner replays up to 20 past desk and delay pairs against the new queue, maximizing total on-time calls. Ties favor proximity to the protected split. The first shift uses that split. The current delay is withheld from the learner. The original five synthetic shifts tie at 50 of 62. An agent can read aggregate totals only after consent. These are simulated results.

![Decision example](Intelligence-360.png)

## The value of one move

Twelve calls arrive. The strongest fixed split guarantees 11 on time in the example. Start with nine at A and three at B. After the delayed desk is known, move one call away from it. All 12 fit either way if reassignment is instant and happens before service.

[Design, evidence and limits](Design.md)

![Example](Flagship-360.png)

## Review every change before import

Save a scenario, change the batch size and reopen the file. The preview lists current and incoming values side by side. Edit the current settings while the preview is open to check how the differences change.

![RC17 example](Display-360.png)

## Check the numbers by desk

Open the wrong-desk challenge, choose Delay B and expand Check the numbers by desk. Compare the time left at each desk with its workload. The forecast split finishes 6 of 12 calls on time. The protected split finishes 11.

![RC16 example](Spotlight-360.png)

## Replay a shift your way

Before revealing the delay, choose how many calls to send to desk A. The remaining calls go to B. Compare your on-time count with the locked policy and the best possible split after observing the delay. Move the slider again to explore alternatives.

![RC15 example](Final-360.png)

## Reopen a decision

Save the numeric settings, delayed desk and matching pin to a small JSON file. Preview it locally before applying it. The browser recalculates the recommendation. Undo restores the previous valid scenario. No chat history, keys or uploaded shift records are exported.

![RC14 review](Focus-360.png)

## Would the old plan still work?

Pin a staffing split and change the delay or deadline. The pinned allocation and the recommendation are both scored against the new conditions. A different batch size suspends the comparison. The pin stays in this page session.

![RC13 feature](Feature-1366.png)

## Quick start

Should you trust a queue recommendation if moving just one call could break the deadline?

[Submission draft](Devpost.md) · [Demo outline](Recording.md)

![Interactive review](Replay12-1366.png)

Compare three preset queues, then change the delay to find when the recommendation flips.

![RC12 desktop view](Studio.png)

Older recordings and screenshots below show earlier builds. Record a new live demonstration for submission.

Run python server.py and open http://127.0.0.1:8000/. Select Try the wrong-desk challenge, flip the delay, then inspect the synthetic five-shift replay.

A supervisor has to split a queue before knowing where a delay will land. Second Opinion shows the expected result, the downside of a wrong forecast and the shortest deadline that covers either desk. A dispatcher can read the current plans through browser actions. The shift audit exposes only totals after consent.

In five synthetic shifts, the original allocations finish 40 of 62 calls on time. Both the prior-history policy and a simple zero-delay policy finish 50. The 53-call ceiling requires hindsight. The calculator remains available if the agent network files cannot load after the application scripts are available. The interface names that degraded state and allows a network check without losing the plan.

## Recovery behavior

Local calculation depends on the page scripts loading. Retry checks network files. Reload when connected to retry a failed chat boot. The local Stage 1 check used scripted responses and loopback interface metadata. Verify the public site with a real model before submission. No real calls are transferred.

![Recovery capture](Fallback.png)

## Reproduce the local checks

Use Python 3.12 and Node.js 24. Stop other copies of the app first. From the extracted folder run the following in a virtual environment.

    python -m pip install playwright
    python -m playwright install chromium
    python verify.py

The runner starts disposable local servers, exits on failure and closes its servers afterwards. CHROME_BIN optionally selects a Chromium executable.

6,912 additional checks vary the affected desk, actual delay and original assignment. Each verifies the precommitted split and its score against independent enumeration. The policy starts with a zero delay cap and uses the maximum earlier delay. It never reads the current delay or affected desk when choosing the split.

Synthetic scenarios with fixed service times. The results do not establish superiority over the simple baseline. Keep rows chronological. A real provider and public HTTPS check are still required for live verification.

See Verification.txt for selected test output. The included MP4 clips are earlier local rehearsals.

## Guided tour

Before the delay is revealed, each assignment is locked using only current queue inputs and earlier delay limits. The replay compares that policy with a simpler baseline and a hindsight ceiling.

Try the five sample shifts. The original assignments finish 40 of 62 calls on time. Both the no-delay policy and the history-based policy finish 50. With the delay known in advance the ceiling is 53. Inspect a row and reveal its outcome. Clear the data to revoke future audit access.

![RC9 browser capture](Replay.png)

Would you still route calls the same way if the forecast were 80% reliable? Decision Lab shows how the preferred split changes as a supervisor changes the odds. It reports the whole interval where the choice remains optimal.

Load the 12-call example. Switch to Delay B. In Decision Lab, the assumed 80% forecast favors 8 to A and 4 to B, with 12 on time if A slows and 10 if B slows. This averages 11.6. Move to 50%. The 9/3 split ties on average and covers 11 under either delay. Save decision notes or test a 47-minute deadline. Ask the dispatcher “Under these odds what split maximizes expected on-time calls, and when does that change?”

![Browser preview](Decisions.png)

How much extra time buys complete coverage? With a 25-minute delay at either desk, a fixed 9/3 assignment covers 11 calls by minute 45 and all 12 by minute 47 in the sample.

Load the 12-call example, select Delay B and show 6 versus 11. Read the recovery panel. Ask the agent “What is the minimum deadline that covers either desk slowing down?” Check the proposed split before clicking Test a 47 min deadline. Download the shift CSV for both delay scenarios and the recovery split.

![Browser preview](Recovery.png)

## Wrong desk challenge

What if the forecast points to the wrong desk? One click shows what a supervisor gives up to protect a shift against that mistake.

Load the 12-call example. The forecast sends 4 to A and 8 to B. With a 25-minute delay at A, 12 finish by minute 45. Move the same delay to B and only 6 finish. The protected allocation sends 9 to A and 3 to B, finishing 11 in either case.

For each split the planner checks both desks at the maximum delay. Since smaller delays cannot lower on-time counts, maximizing the worse count covers all smaller delays too. Assumes fixed service times and at most one delayed desk. The website_plan_shift action returns the comparison in uncertainty.

Run node test_hedge.mjs to compare 4,374 cases with exhaustive integer delay simulation. Run python risk_check.py with Playwright Chromium and the site on port 8000. Stage1.txt records a scripted local check. Real model access remains unverified. Signature.mp4 shows an edited browser simulation.

Preview.mp4 shows the broader experience.

## Overview

A browser assistant for supervisors deciding where to send the next call, how to divide a batch and which previous outcomes might have changed.

## Run
Use Python 3.12 and run python server.py. Open http://127.0.0.1:8000/. Use the Dockerfile for the public build and serve through HTTPS. The server reads PORT. Preserve .well-known and the runtime and bridge directories. No database or key is needed for the calculator.

## Demonstrate
1. The default desks finish one new call in 12 and 15 minutes. Add five minutes to A and B wins. Press Show the tie to find the three-minute crossover.
2. Set delay to 25 minutes at A, compare, then set a 45-minute deadline for 12 calls. Two to A and ten to B finish by minute 42. The even split finishes only nine by the deadline.
3. Try the five synthetic shifts. Under the same assumptions the original split yields 40 on time and the forward policies finish 50 of 62. The hindsight ceiling is 53. These are illustrative simulations.
4. Opt into sharing the totals if desired. Ask the dispatcher what the replay found. Clear the file. A new audit query should be denied. Clearing cannot withdraw previous provider messages.

## Data and agents
One operator per FIFO desk, initially available, constant processing times, all new calls arriving at once. Each split is scored by on-time count, then earliest last finish and lowest total completion time. The reported estimates do not prove actual staffing needs.

Use sample.csv as the exact header. Each shift resets the queues. File order matters for the history policy. Integer ranges are 0–999 ahead, 1–120 service minutes, 0–1440 delay, 1–500 arrivals and 1–1440 deadline minutes. Choose A or B for delayed_desk. sent_a is an integer from zero to batch. Up to 500 plain unquoted rows and 64 KB. No personal information. The file is processed locally, with only summary fields exposed to the chat action after opt-in. The application does not persist uploaded rows.

The reference runtime from cognizant-ai-labs/agentic-web is included with its license. The dispatcher can delegate to planner and skeptic. read_queues, plan_shift and audit_totals are read-only site actions. The policy button reads a local MCP endpoint. The separate peer calculator supports matching queue graphs only. There is no configured external partner for the reference chat. The calculator uses rules. Chat requires a compatible visitor-provided model. The provider receives prompts and requested results. Clear saved provider settings on shared devices.

## Validation
Use Node 22+ to run node test_surge.mjs and node test_audit.mjs. For python test_browser.py install Playwright Chromium and launch a second copy of server.py with PORT=8001. The first stays on 8000. To reproduce the local scripted check from cognizant-ai-labs/agentic-web run node conformance/check_site.mjs http://127.0.0.1:8000/ --local-site --scripted-only. The local harness supplied loopback interface metadata because Node could not enumerate interfaces. The checker itself was unmodified. Stage1.txt contains the result. For the public test set CONFORMANCE_OTARI_API_KEY privately and use the published HTTPS URL without local or scripted flags. A real model has not been verified.

Preview.mp4 is a silent local browser rehearsal with edited timing. Devpost.md is the English draft. Recording.md gives the final demo plan.
