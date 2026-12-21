---
order: 6
chapter: engr
short: Oncology clinic
title: Capacity planning for an oncology clinic
summary: A five-year simulation and profit model used to determine weekly appointment capacity and the value of reserving slots for urgent patients.
when: November to December 2026
made: "2026-11"
who: Team of four, as CURA Consulting
team_size: 4
tools: [Python, CHEPS simulation, Google Colab, Pandas]
skills: [Simulation, Optimization, Python]
number: "+40%"
finding: modeled weekly profit, with six fewer slots
ref: Profit
formula: "=Revenue - SlotCost - EmptySlotPenalty - DelayPenalty"
chart: clinic
---

A new cancer clinic expects 20 to 40 urgent patients and 55 to 85 general patients a week. Urgent patients should be seen the same week, general patients within two. The decision has two parts: how many weekly slots to open, and how many to reserve for urgent cases.

Average demand is not a sufficient basis for this decision. Demand averages 100 patients, but a clinic with exactly 100 slots has no spare capacity to clear a backlog after a busy week. We therefore used simulation.

## Simulation design

The simulation advances in weekly steps. Each week, it:

1. Draws a random number of urgent and general patients.
2. Sorts them, urgent first.
3. Books each patient into the earliest week with a suitable open slot. Urgent patients can use a general slot if it is sooner.
4. Carries every booking forward, so a busy week uses up next week's capacity.

Each run covers 260 weeks. Because arrivals are random, we repeated each configuration 30 to 200 times and compared averages using 95% confidence intervals.

## Profit model

The course simulator reports waits and usage, not dollars. The project notebook adds a small wrapper that runs the simulator unchanged, collects the raw counts at the end of each run and prices them:

```python
revenue   = REV_HI * hi_seen + REV_GEN * gen_seen
slot_cost = (COST_HI * H + COST_GEN * G) * WEEKS
unfilled  = UNFILLED_HI  * (H * WEEKS - hi_in_hi) \
          + UNFILLED_GEN * (G * WEEKS - hi_in_gen - gen_in_gen)
delay     = DELAY_HI * hi_wait + DELAY_GEN * gen_wait
profit    = (revenue - slot_cost - unfilled - delay) / WEEKS
```

| Per week | Urgent | General |
|---|---|---|
| Revenue per visit | $500 | $300 |
| Cost per slot | $250 | $150 |
| Penalty per empty slot | $100 | $50 |
| Penalty per week late | $2,000 | $200 |

Two modeling choices are important. Revenue follows the *patient*, while cost follows the *slot*, which is what makes it possible for an urgent patient in a general slot to be cheaper. The tenfold difference in delay penalties represents the clinical priority of urgent patients. These dollar values are our estimates, not Michigan Medicine's.

## Optimization procedure

We varied one parameter at a time and retained each improvement, which is a manual form of coordinate search. The notebook produced the following results:

| Step | Urgent + general slots | Profit per week | Main driver |
|---|---|---|---|
| Baseline | 40 + 71 | $9,121 | $5,060 delay cost |
| More general slots | 40 + 76 | $12,776 | Delay cost fell to $480 |
| Fewer reserved slots | 25 + 82 | $16,296 | Idle slots cost $350 each |
| Pooled slots | 0 + 106 | $18,924 | Each switch saves $100 |
| Adjusted total | 0 + 107 | $18,936 | Peak of the curve |

The third step produced an unexpected result. We anticipated that urgent patients would begin to wait once reserved slots were reduced. Instead, 19% of them were booked into general slots in the same week.

This motivated the fourth step. When urgent patients are always scheduled first, a reserved slot offers little additional protection and costs $100 more per week.

We also tested the booking order. Urgent-first earned $16,335, random order $14,875, and general-first $10,400.

## Selecting total capacity

{% include figure.html chart="clinicslots" caption="Fifty runs for each size, with 95% confidence intervals. Between 106 and 108 the profits are statistically tied, so profit alone was not decisive." %}

With too few slots, the backlog grows rapidly. With too many, unused capacity reduces profit. Because the curve is nearly flat around its maximum, we applied the clinical objective as the deciding criterion: 107 was the smallest capacity at which no urgent patient waited in any run.

Urgent patients can wait because bookings are made in advance. They are scheduled first within their own week only. After several busy weeks, general patients already hold most of next week's slots before the next urgent patient arrives.

## Sensitivity to the delay rule

The notebook charged for every week of waiting. However, our stated goal allowed general patients to wait up to two weeks. In the final report we removed the penalty inside that window:

{% include figure.html chart="clinic" caption="Final report results, with no delay penalty for general patients seen within two weeks." %}

| Delay rule | Baseline | Best setup | Gain |
|---|---|---|---|
| Every week late costs money | $9,121 | 107 slots, $18,936 | $9,815 |
| Two-week grace period | $14,235 | 105 slots, $19,879 | $5,644 |

The recommended policy, pooled slots with urgent patients scheduled first, was unchanged. The recommended capacity was not. The final report recommended 105 slots, which earns more under the second rule, but at 105 the notebook had already seen an urgent patient wait in at least one five-year run. A complete recommendation should present both options: 105 slots for higher modeled profit, and 107 for greater protection of urgent patients.

## Limitations

- Any slot has to work for any patient. If urgent visits need special staff or equipment, 25 reserved plus 82 general is the better plan, at $16,889 under the final rule.
- Whole weeks are the finest unit of time, so the model cannot distinguish between days within a week.
- Our demand sensitivity test used a simpler model where urgent patients cannot wait by design, so its zero waits are not evidence of safety.

## Conclusion

In this model, flexible use of capacity was more valuable than additional capacity. The analysis also showed that penalty values are policy decisions and should be justified as carefully as the model itself.

*Code excerpts are adapted from the project team's shared notebook.*
