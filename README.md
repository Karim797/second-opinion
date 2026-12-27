# Second Opinion

[Open Second Opinion](https://second-opinion-k797.e-shafea77.chatgpt.site/) · [Run checks](TEST_REPORT.md) · [Submission guide](SUBMISSION.md)

Select **Use counter-proposal**, then **Use safe deadline**. On the synthetic example the worst case rises from six to eleven and finally twelve on-time calls.

![RC29 counter-proposal](review/02-repair.png)


**Before an agent acts, get a second opinion.** A browser agent network that tries to break a queue plan, shows the first missed call and proposes a safer one. Other sites can call the read-only `verify_plan` action.

Run `python server.py`, open http://127.0.0.1:8000/. Test with `python verify.py`. See [architecture](ARCHITECTURE.md) and [release notes](RELEASE_NOTES.md). Synthetic data; live model and public conformance not yet verified. MIT for site code; `runtime/` is Apache-2.0 from Cognizant AI Lab.

---
Earlier release notes follow.

## Which delays break the plan?

Choose **Explore joint delays**. The chart marks splits that miss the deadline in orange. Choose any bar or **Next missed deadline** to inspect the two desks. Compare the fixed deadline with a one-minute extension.

[Evaluation and limitations](Evaluation.md)

![Local demonstration](Field-Preview.png)

## Keep the deadline and expose overflow

Choose **Challenge a hidden joint delay** and select **Simulate reduced intake**. With a 30-minute deadline the sample protects 11 of 12 calls starting at A 5 / B 6. One remains outside the plan. Compare with the 31-minute alternative. The original demand stays visible.

[Research and test scope](Field-Review.md)

## Shared-delay red team · robust allocation

**Challenge a hidden joint delay** asks whether a plan remains safe when both desks share the same incident. Explore every integer allocation of a fixed delay budget, calculate the best worst-case on-time count, inspect the adversarial witness, and find the smallest deadline extension restoring full coverage. The local read-only `plan_shift` action returns `sharedDelayReview`.

[RC26 measurements, tests and limitations](Advanced-Upgrade.md).

![RC26 local feature preview](Advanced-Preview.png)

## See the call that misses the deadline

At minute 42 in **Run a transfer stress test**, challenge the plan. Both simulated delay branches finish all twelve calls on time. Move one minute later, challenge again, and inspect the separate FIFO schedule of each desk. In the example, a retained call at desk B finishes at minute 46, one minute past the deadline. The schedule is withheld if the audit fails. The local read-only `plan_shift` action exposes the same result in `scheduleReview`.

[Competition candidate tests and measurements](Competition-Upgrade.md).

![Synthetic minute-43 verified completion trace](Competition-Preview.png)

## Prove the last safe minute

Choose the transfer stress test and challenge the plan. The audit now checks the instant and fixed guarantees and tests the proposed cutoff and the next minute independently. A wrong cutoff blocks verified export even if the current allocation looks right. The result applies to the model assumptions only.

## How much time can the transfer lose?

Start the transfer stress test. At 30 minutes the plan can absorb 12 more minutes. At 42 there is no slack. At 43 the supervisor sees how much faster the transfer must arrive to restore the original guarantee. These are simulated outcomes.

## What is the smallest change that fixes my split?

Run the transfer stress test, choose **Challenge this plan** and set A to 0. The nearest optimal starting split moves 9 calls to A before service. Start at A = 12 and the advice reverses to 3 calls toward B. These initial edits leave the later one-call transfer limit unchanged. The plan_shift action returns this comparison in startingReview.

## Can you disprove the recommendation?

Run the transfer stress test and choose **Challenge this plan** at minute 42. A separate calculation checks 74 outcomes across 13 starting splits with one transfer allowed. Compare A = 0 with A = 9 and export the checked splits as CSV. This verifies the schedule under the stated assumptions. Actual arrivals may differ.

![Can you disprove the recommendation?](Edge-360.png)

A supervisor has twelve calls, two desks and a forecast that could be wrong. With a single move, a 42-minute handoff can still meet all twelve deadlines. One minute later, the best worst-case count drops to eleven.

## Run locally

Use Python 3.12 from the project folder.

```sh
python server.py
```

Open [the local app](http://127.0.0.1:8000/).

## The minute a plan breaks

Choose **Run a transfer stress test**. Look at both delayed desks. Select **One minute later**, then **Test the limit**. Ask the dispatcher “What is the latest transfer arrival that preserves the instant result?” and compare the tool output with the card.

![Example on a narrow screen](Demo20-360.png)

## How it works

For each initial assignment, move only calls beyond the sending desk’s capacity. Moves cannot exceed the budget, receiving capacity or remaining whole service slots after arrival. Transferred calls arrive together, behind retained work. Maximize the smaller completion count over the two possible delays. Break ties by total throughput, fewer peak moves, then balance. Binary search finds the last minute matching instant transfers. An independent event simulation checked 12,672 schedules. The planner exposes handoff under plan_shift. Its time slider is local to the current page. No real calls move.

## Verification

See [local test results](Verification.txt) and [setup, deployment and other modes](Reference.md). Run `python verify.py` with the documented dependencies installed.

Test the public HTTPS site and agent network with the official conformance checker and a supported model. Supply a clean screenshot. The offline planner alone does not validate a live agent.

[Design notes](Design.md) · [Demo outline](Recording.md) · [Project description](Devpost.md)
