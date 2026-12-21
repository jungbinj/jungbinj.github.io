---
order: 4
chapter: engr
short: On-call schedule
title: Resident on-call scheduling with integer programming
summary: A Gurobi model that assigns 92 hospital shifts under hard constraints, and an analysis of what its objective function failed to measure.
when: October 2026
made: "2026-10"
who: Team of four
team_size: 4
tools: [Python, Gurobi, CHEPS scheduling tool, Excel, Gemini]
skills: [Optimization, Python, Excel]
number: 17 of 23
finding: shifts on predictable days, up from 13
ref: Objective
formula: "=MIN(max_shifts + 0.35*max_weekends + 0.08*blocks + 0.12*resident_d_blocks)"
chart: oncall
---

Four medical residents, 92 days, one resident on call each day and no resident on call two days in a row. The residents were fictional and are labeled A to D here. Their constraints were realistic: caregiving on Saturdays, volunteering on Thursdays and laboratory meetings on Mondays.

With four choices for each of 92 days there are 4<sup>92</sup> possible schedules. Because that number is too large to enumerate, we formulated the problem as an integer program.

## Decision variables

The core of the model is a set of 368 binary variables, one for each combination of resident *r* and day *d*. Each equals 1 if the resident works that day.

```python
x_rd = model.addVars(R, D, vtype=GRB.BINARY, name="assigned")
max_shifts   = model.addVar(vtype=GRB.INTEGER, lb=0)
max_weekends = model.addVar(vtype=GRB.INTEGER, lb=0)
```

The two extra integers exist to make fairness linear. "Minimize the largest workload" is not a linear expression, but this is: require `max_shifts` to be at least every resident's total, then minimize `max_shifts`. At the optimum, it equals the workload of the busiest resident.

## Hard constraints

```python
# exactly one resident per day
for d in D:
    model.addConstr(gp.quicksum(x_rd[r, d] for r in R) == 1)

# no consecutive on-call days
for r in R:
    for d in range(len(dates) - 1):
        model.addConstr(x_rd[r, d] + x_rd[r, d + 1] <= 1)

# blocked dates are prohibited
for r, resident in enumerate(residents):
    for day in days_off[resident]:
        model.addConstr(x_rd[r, date_index[day]] == 0)
```

We modified the last constraint. The original tool treated time off as a preference: it could still assign someone to a vacation day and pay a penalty. We moved those dates into a `days_off` set, which prohibits 61 resident-day assignments.

One request needed new variables. Resident C asked for any one full weekend off. That is an "at least one of these" rule, so each weekend has its own binary variable, which can equal 1 only if the resident is off on both days:

```python
for s in saturday_indices:
    model.addConstr(weekend_off[s] <= 1 - x_rd[resident_c, s])
    model.addConstr(weekend_off[s] <= 1 - x_rd[resident_c, s + 1])
model.addConstr(gp.quicksum(weekend_off[s] for s in saturday_indices) >= 1)
```

In total: 751 variables and 920 constraints. Gurobi removed more than half of them in presolve and proved the optimum in 0.06 seconds, with an objective of 35.57.

## Limitations of the objective function

Total workload was even, at 23 shifts each with 6 or 7 weekend days. A monthly breakdown showed a different picture: Resident D had 10 shifts in October and 5 in November.

The model contained no monthly term, so it could not detect this imbalance. A second limitation was less visible. Resident D had requested predictable blocks of shifts, and the objective penalized each new block to encourage them:

```python
objective = (max_shifts + 0.35 * max_weekends
             + 0.08 * gp.quicksum(block_starts[r, d] for r in R for d in D)
             + 0.12 * gp.quicksum(block_starts[resident_d, d] for d in D))
```

Because consecutive days are prohibited, **every shift forms its own block**. The first sum therefore equals 92 for any feasible schedule, and the second equals Resident D's shift count. The optimal value can be reproduced by hand:

| Term | Value | Contribution |
|---|---|---|
| Largest shift total | 23 | 23.00 |
| Largest weekend total | 7 × 0.35 | 2.45 |
| All block starts | 92 × 0.08 | 7.36 |
| Resident D block starts | 23 × 0.12 | 2.76 |
| **Objective** | | **35.57** |

The block terms could not distinguish a predictable schedule from an irregular one. Many schedules tied for the optimum, and the solver was free to return any of them.

## Schedule revision

{% include figure.html chart="oncall" caption="Resident D's shifts before and after revision. In the final schedule, 17 of 23 fall on a Tuesday or Thursday, up from 13, and monthly totals differ by at most one shift." %}

We revised the schedule outside the model. In Excel, we exchanged Resident D's shifts with other residents to concentrate them on Tuesdays and Thursdays. We then used Gemini to audit the schedule against each constraint and verified its output ourselves, since an undetected error could have left a day uncovered.

The revision involved a trade-off. Resident C's monthly totals changed from 6, 9 and 8 shifts to 9, 6 and 8, so a three-shift range remained.

| Resident | First schedule, by month | Final schedule, by month |
|---|---|---|
| Resident A | 8, 8, 7 | 8, 8, 7 |
| Resident B | 7, 8, 8 | 7, 8, 8 |
| Resident C | 6, 9, 8 | 9, 6, 8 |
| Resident D | 10, 5, 8 | 7, 8, 8 |

## Proposed reformulation

Manual revision cannot establish that a better schedule does not exist. Two changes would bring the missing goals into the model. The first bounds each resident's monthly workload from above and below and minimizes the gap. The second penalizes shifts outside Resident D's preferred days.

```python
for r in R:
    for month in (10, 11, 12):
        load = gp.quicksum(x_rd[r, d] for d in D if dates[d].month == month)
        model.addConstr(load <= month_max)
        model.addConstr(load >= month_min)

off_pattern = gp.quicksum(x_rd[resident_d, d] for d in D
                          if dates[d].weekday() not in (1, 3))

model.setObjective(100 * (month_max - month_min) + off_pattern, GRB.MINIMIZE)
```

The weight of 100 enforces a strict priority: gains in predictability can never offset a less balanced month.

## Conclusion

A solution is optimal only with respect to the objective as written. I now verify that each term in an objective can influence the result before relying on the solver's output.

*Code excerpts are adapted from the project team's shared notebook.*
