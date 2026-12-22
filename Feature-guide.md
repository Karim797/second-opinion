# Second Opinion

Should you trust a queue recommendation if moving just one call could break the deadline?

## Review every change before import

Save a scenario, change the batch size and reopen the file. The preview lists current and incoming values side by side. Edit the current settings while the preview is open to check how the differences change.

## Check the numbers by desk

Open the wrong-desk challenge, choose Delay B and expand Check the numbers by desk. Compare the time left at each desk with its workload. The forecast split finishes 6 of 12 calls on time. The protected split finishes 11.

## Replay a shift your way

Before revealing the delay, choose how many calls to send to desk A. The remaining calls go to B. Compare your on-time count with the locked policy and the best possible split after observing the delay. Move the slider again to explore alternatives.

## Reopen a decision

Save the numeric settings, delayed desk and matching pin to a small JSON file. Preview it locally before applying it. The browser recalculates the recommendation. Undo restores the previous valid scenario. No chat history, keys or uploaded shift records are exported.

## Would the old plan still work?

Pin a staffing split and change the delay or deadline. The pinned allocation and the recommendation are both scored against the new conditions. A different batch size suspends the comparison. The pin stays in this page session.

## A decision a supervisor can challenge

Two desks have different backlogs and service times. A dispatcher compares normal and delayed conditions. The supervisor can adjust the delay until the recommendation changes, then test every way to distribute an incoming batch.

## Inspect the alternatives

The curve plots on-time completions as more calls go to desk A. Drag the marker to inspect a different split. The readout explains the effect on completed calls and final finish time. Returning to the recommendation resets only the preview. The saved plan remains unchanged.

## How agents use the page

An in-browser dispatcher delegates to planning and review agents. Read-only actions expose current queue inputs and plans. The browser computes the split deterministically under constant service times and FIFO queues. Shift replay shares aggregate results only after consent. No actual calls are transferred.

## A useful limit

Across five synthetic shifts, the prior-history policy and the simple zero-delay baseline both finish 50 of 62 calls on time. A hindsight comparison reaches 53. The example shows why a supervisor should compare a forecast with a simple baseline before adopting it.
