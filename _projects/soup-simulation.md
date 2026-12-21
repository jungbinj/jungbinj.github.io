---
order: 5
chapter: engr
short: Soup simulation
title: Inventory simulation in Excel
summary: A spreadsheet model of daily supply and demand, including a statistical check of its results and the diagnosis of a formula error.
when: November 2026
made: "2026-11"
who: Lab group of four
team_size: 4
tools: [Excel]
skills: [Excel, Simulation, Statistics]
number: 2.3 times
finding: more spread in the average when daily demand varies more
ref: G3
formula: "=RANDBETWEEN($B$3, $B$4)"
chart: soup
---

A soup kitchen gets about 50 visitors a day, sometimes 45, sometimes 55. A fixed number of cans arrives every morning. Unused cans carry over, and unserved visitors return the next day. The objective is to determine the appropriate daily delivery.

We modeled it in Excel, one row per day.

## Model structure

| Column | Meaning | Formula in row 4 |
|---|---|---|
| E | New cans | `=$B$2` |
| F | Cans available | `=E4+J3` |
| G | New customers | `=RANDBETWEEN($B$3,$B$4)` |
| H | Total demand | `=G4+I3` |
| I | Leftover customers | `=MAX(0,H4-F4)` |
| J | Leftover cans | `=MAX(0,F4-H4)` |

Two references connect each day to the previous one. `J3` carries yesterday's extra cans into today, and `I3` carries yesterday's unserved people. As a result, each day depends on those before it. The two `MAX(0, …)` formulas make sure only one of them is ever above zero.

The dollar signs matter as well. `$B$2` stays fixed when the formula is copied down, while `J3` moves with the row.

## Statistical reliability

{% include figure.html chart="soup" caption="Each dot is average daily demand over one simulated year. Both groups center on 50." %}

I ran 25 simulated years for each of two ranges. With 48 to 52 visitors a day, the yearly averages spread over 0.29. With 45 to 55, they spread over 0.66.

This agrees with theory. The spread of an average is the spread of one day divided by the square root of the number of days:

SE = σ ÷ √n
{: .eq}

One day has a standard deviation of 1.41 for the narrow range and 3.16 for the wide one. Over 365 days that gives 0.074 and 0.166, a ratio of 2.2. The simulation gave 2.3.

## Formula error

Then we extended the sheet from 365 days to 1,000, and average demand jumped to about 250. That is impossible when no day can go above 55.

I initially attributed the change to the larger sample. That explanation was incorrect: a larger sample should make the average *more* stable, and values between 45 and 55 cannot average 250.

{% include figure.html chart="soupbug" caption="Column G in the 1,000-row sheet, redrawn from its formulas. The random rows stop at day 364." %}

The cause was in cell `G367`. Instead of `=RANDBETWEEN($B$3,$B$4)` it holds `=G366+1`. Excel had filled the new rows as a counting series, so demand climbed by one every day, to nearly 700. Averaging 364 real days near 50 with 634 climbing ones gives about 252, just what we recorded.

With the formula copied correctly, 25 averages over 1,000 days should spread over only about 0.40, less than the 0.66 at 365 days.

## Delivery policy

A delivery equal to average demand is unstable, because shortages and surpluses accumulate without correction. Ordering 51, one above average, leaves almost no visitors unserved, but the surplus of one can a day peaks near 1,000 cans after 1,000 days. Ordering 60 eliminates shortages but accumulates about 10,000 cans.

For perishable goods, that surplus becomes waste. The optimal order then depends on the relative cost of waste and unmet demand.

## Conclusion

Results should be checked for plausibility before they are interpreted, and copied formulas should be verified at the end of a range as well as the beginning.
