# Which delays break the plan?

Choose **Explore joint delays**. The chart marks splits that miss the deadline in orange. Choose any bar or **Next missed deadline** to inspect the two desks. Compare the fixed deadline with a one-minute extension.

![Local example](Field-Preview.png)

## Evaluation

The planner computes the number of failing full-budget splits for the robust start. Each bar represents one split or the worst example from a contiguous range when there are more than 25 splits. The slider still reaches every individual allocation. The read-only plan_shift result includes sharedDelayReview.exposure. Counts have no probability interpretation.

In the 12-call example, both endpoint splits succeed. Sixteen of 25 full-budget splits leave one late at minute 30. At minute 31 all 25 succeed. The original 30-minute alternative protects 11, with one overflow. Independent event simulation checks exposure and peak losses in 324 small scenarios. Six larger cases validate group coverage and worst-example selection for up to 1,441 splits. Synthetic data only. External model conformance remains untested.

## Reproduction

Run `python verify.py` with the project dependencies and CHROME_BIN pointing to Chromium. New browser checks cover 360, 768 and 1366 pixel widths.
