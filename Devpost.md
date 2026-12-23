# Second Opinion

## Shared-delay red team · robust allocation

**Challenge a hidden joint delay** asks whether a plan remains safe when both desks share the same incident. Explore every integer allocation of a fixed delay budget, calculate the best worst-case on-time count, inspect the adversarial witness, and find the smallest deadline extension restoring full coverage. The local read-only `plan_shift` action returns `sharedDelayReview`.

[RC26 measurements, tests and limitations](Advanced-Upgrade.md).

## See the call that misses the deadline

At minute 42 in **Run a transfer stress test**, challenge the plan. Both simulated delay branches finish all twelve calls on time. Move one minute later, challenge again, and inspect the separate FIFO schedule of each desk. In the example, a retained call at desk B finishes at minute 46, one minute past the deadline. The schedule is withheld if the audit fails. The local read-only `plan_shift` action exposes the same result in `scheduleReview`.

## Prove the last safe minute

Choose the transfer stress test and challenge the plan. The audit now checks the instant and fixed guarantees and tests the proposed cutoff and the next minute independently. A wrong cutoff blocks verified export even if the current allocation looks right. The result applies to the model assumptions only.

## How much time can the transfer lose?

Start the transfer stress test. At 30 minutes the plan can absorb 12 more minutes. At 42 there is no slack. At 43 the supervisor sees how much faster the transfer must arrive to restore the original guarantee. These are simulated outcomes.

## What is the smallest change that fixes my split?

Run the transfer stress test, choose **Challenge this plan** and set A to 0. The nearest optimal starting split moves 9 calls to A before service. Start at A = 12 and the advice reverses to 3 calls toward B. These initial edits leave the later one-call transfer limit unchanged. The plan_shift action returns this comparison in startingReview.

## Can you disprove the recommendation?

Run the transfer stress test and choose **Challenge this plan** at minute 42. A separate calculation checks 74 outcomes across 13 starting splits with one transfer allowed. Compare A = 0 with A = 9 and export the checked splits as CSV. This verifies the schedule under the stated assumptions. Actual arrivals may differ.

A supervisor has twelve calls, two desks and a forecast that could be wrong. With a single move, a 42-minute handoff can still meet all twelve deadlines. One minute later, the best worst-case count drops to eleven.

## The minute a plan breaks

Choose **Run a transfer stress test**. Look at both delayed desks. Select **One minute later**, then **Test the limit**. Ask the dispatcher “What is the latest transfer arrival that preserves the instant result?” and compare the tool output with the card.

## When should you distrust history?

Run the 12-shift stress test. Switching the delayed desk after three shifts gives 136 on time against 132 for fixed protection. Switching after six gives 131 against 132. The supervisor sees the cost of relying on stale evidence.


## The value of one move

Twelve calls arrive. The strongest fixed split guarantees 11 on time in the example. Start with nine at A and three at B. After the delayed desk is known, move one call away from it. All 12 fit either way if reassignment is instant and happens before service.

## A decision a supervisor can challenge

Two desks have different backlogs and service times. A dispatcher compares normal and delayed conditions. The supervisor can adjust the delay until the recommendation changes, then test every way to distribute an incoming batch.

## Inspect the alternatives

The curve plots on-time completions as more calls go to desk A. Drag the marker to inspect a different split. The readout explains the effect on completed calls and final finish time. Returning to the recommendation resets only the preview. The saved plan remains unchanged.

## How agents use the page

An in-browser dispatcher delegates to planning and review agents. Read-only actions expose current queue inputs and plans. The browser computes the split deterministically under constant service times and FIFO queues. Shift replay shares aggregate results only after consent. No actual calls are transferred.

## A useful limit

Across five synthetic shifts, the prior-history policy and the simple zero-delay baseline both finish 50 of 62 calls on time. A hindsight comparison reaches 53. The example shows why a supervisor should compare a forecast with a simple baseline before adopting it.

## Test limits

For target t and capacities a and b, eligible final A counts range from t−b through n−t+a, intersected with [0,n], provided a+b ≥ t. Expand each range by the transfer budget and intersect across both worlds. The largest feasible t gives the guarantee. The solver uses constant work for two desks. A separate exhaustive oracle verifies 16,640 small cases including zero capacity and zero delay. See test_rescue.mjs. No calls are dispatched.
