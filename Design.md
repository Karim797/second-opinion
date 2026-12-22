# The value of one move

Twelve calls arrive. The strongest fixed split guarantees 11 on time in the example. Start with nine at A and three at B. After the delayed desk is known, move one call away from it. All 12 fit either way if reassignment is instant and happens before service.

## When should you distrust history?

Run the 12-shift stress test. Switching the delayed desk after three shifts gives 136 on time against 132 for fixed protection. Switching after six gives 131 against 132. The supervisor sees the cost of relying on stale evidence.

Before each shift the planner replays up to 20 past desk and delay pairs against the new queue, maximizing total on-time calls. Ties favor proximity to the protected split. The first shift uses that split. The current delay is withheld from the learner. The original five synthetic shifts tie at 50 of 62. An agent can read aggregate totals only after consent. These are simulated results.

## Design choice

A two-stage decision separates the starting allocation from the response to new information. The solver maximizes the smaller on-time count across two possible delays. Unlike an expected-value objective, it requires no probability estimate. The same result is exposed through plan_shift.contingency. The slider is a temporary experiment and is outside the saved scenario format.

## Evidence and limits

For target t and capacities a and b, eligible final A counts range from t−b through n−t+a, intersected with [0,n], provided a+b ≥ t. Expand each range by the transfer budget and intersect across both worlds. The largest feasible t gives the guarantee. The solver uses constant work for two desks. A separate exhaustive oracle verifies 16,640 small cases including zero capacity and zero delay. See test_rescue.mjs. No calls are dispatched.

## References

[Cognizant challenge](https://cognizant-agenticweb.devpost.com/) · [Agentic Web conformance](https://github.com/cognizant-ai-labs/agentic-web) · [Two-stage planning in JuMP](https://jump.dev/JuMP.jl/stable/tutorials/applications/two_stage_stochastic/)
