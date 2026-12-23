# Keep the deadline and expose overflow

Supervisors may have a hard service deadline. The solver searches for the largest feasible subset of the incoming batch. It intersects all permissible start ranges under the joint-delay budget, then tests the reduced intake by running the full allocation search again. Removing a call preserves feasibility, allowing binary search. The read-only plan_shift action exposes sharedDelayReview.fixedDeadline. No work is routed automatically.

Choose **Challenge a hidden joint delay** and select **Simulate reduced intake**. With a 30-minute deadline the sample protects 11 of 12 calls starting at A 5 / B 6. One remains outside the plan. Compare with the 31-minute alternative. The original demand stays visible.

## Design references

[Cognizant judging criteria](https://cognizant-agenticweb.devpost.com/rules) emphasize agent interoperability and audience impact. [Microsoft queue overflow guidance](https://learn.microsoft.com/en-us/dynamics365/customer-service/manage-overflow) and [Amazon capacity planning](https://docs.aws.amazon.com/connect/latest/adminguide/capacity-planning-create-scenarios.html) motivate separating demand, capacity and exceptions.

## Recording cue

“We can’t move the deadline. Who is still waiting?” Show 12 requested, 11 protected and one outside the plan. Run the reduced simulation while keeping the 30-minute deadline visible. Compare the one-minute extension.

## Validation and limits

Independent service simulation checks each possible intake size in 324 scenarios, including zero capacity and the entire feasible start range for positive maximum intake. Only synthetic integer-minute cases and local read-only actions were tested. No external model or public conformance run. Run `python verify.py` with the project dependencies and CHROME_BIN set to the local Chromium executable.
