---
order: 8
chapter: own
short: Supply chain SQL
title: Supply chain KPI pipeline and dashboard
summary: A layered SQL pipeline that cleans raw logistics data, models it as a tested star schema and attributes late deliveries to their cause.
when: December 2026
made: "2026-12"
who: Me
team_size: 1
tools: [SQL, DuckDB, Python, Tableau]
skills: [SQL, Python, Data visualization, Statistics]
number: 48.5%
finding: of Dallas orders on time and in full in the fourth quarter
ref: SafetyStock
formula: "=1.645 * SQRT(lead_mean * demand_sd^2 + demand_mean^2 * lead_sd^2)"
chart: dashboard
cover: dashboard-warehouse.png
links:
  - name: Live dashboard
    url: https://public.tableau.com/app/profile/jungbin.jin/viz/supply_chain_kpi_dashboard/1ExecutiveOverview
  - name: Code on GitHub
    url: https://github.com/jungbinj/supply-chain-kpi-dashboard
---

This project models Great Lakes Goods, an online retailer with four warehouses, 15 suppliers and about 31,000 orders over two years. The company is fictional. No public dataset I found combined orders, purchase orders and warehouse capacity, so a Python script simulates one, introduces several operational problems and adds realistic data errors. The findings demonstrate the method and do not describe a real business.

{% include figure.html image="dashboard-warehouse.png" caption="The Warehouse Capacity page, one of four pages in the Tableau dashboard." alt="Tableau dashboard with a table of on-time in-full rates by warehouse, weekly utilization, supplier reliability, monthly service rates and fulfillment time by utilization." %}

## Pipeline architecture

| Layer | Job |
|---|---|
| `raw` | Load every CSV column as text, to prevent data loss on import |
| `clean` | Fix types, names and duplicates, and log every change |
| `mart` | Build a star schema with the business rules inside it |
| `kpi` | Aggregate performance by carrier, supplier and month |
| tests | 14 checks that must all return zero bad rows |
| export | Write the files Tableau reads, only if the tests pass |

Each layer reads only from the one before it. Any figure on the dashboard can therefore be traced back one layer at a time.

## Data cleaning

Dates arrive in three formats, reflecting data merged from different systems. One macro tries each format and returns NULL if none fits, instead of stopping the load:

```sql
CREATE OR REPLACE MACRO parse_ts(s) AS
    try_strptime(nullif(trim(s), ''),
                 ['%Y-%m-%d %H:%M:%S', '%m/%d/%Y %H:%M', '%Y-%m-%dT%H:%M:%SZ']);
```

Orders can also appear twice, either because a file was loaded twice or because the source sent an updated version. A window function numbers the versions of each order, newest first, and the pipeline keeps number one:

```sql
row_number() OVER (PARTITION BY order_id
                   ORDER BY ingested_at DESC, delivered_ts IS NOT NULL DESC) AS rn
```

A hash of the whole row then tells the two cases apart, so the log can say which it was. The reduction from 32,180 raw rows to 31,616 orders is fully accounted for: 379 exact duplicates and 185 superseded versions.

Records with invalid timelines are flagged and retained. An order recorded as delivered before it shipped still has a valid value, so it counts toward revenue but is excluded from all delivery metrics.

## Data model

{% include figure.html chart="star" caption="A simplified view of the star schema. Highlighted tables hold events; the others describe them." %}

The key metric is OTIF: the share of orders that arrive on time and in full. Its definition is stored once, in `fact_orders`, which keeps every chart consistent. An order is in full only if every line is:

```sql
bool_and(is_line_in_full) AS all_lines_in_full
...
CASE WHEN is_otif_eligible
     THEN CAST(delivered_ts AS DATE) <= promised_delivery_date
          AND all_lines_in_full END AS is_otif
```

The `CASE` without an `ELSE` is deliberate. Orders that cannot be judged return NULL rather than false, and `avg()` skips NULLs, so they do not affect the rate.

## Late-order attribution

Each order passes through approval, the warehouse and the carrier. When one is late, the model compares each stage with its standard and attributes the delay to the largest overrun, in days:

```sql
CASE greatest(greatest(approval_hours - 6, 0) / 24.0,
              greatest(fulfillment_hours - 36, 0) / 24.0,
              greatest(transit_days - (promised_days - 2), 0))
     WHEN greatest(fulfillment_hours - 36, 0) / 24.0
          THEN 'Warehouse fulfillment delay'
     WHEN greatest(transit_days - (promised_days - 2), 0)
          THEN 'Carrier transit delay'
     ELSE 'Order approval delay' END AS late_reason
```

Overall, carriers cause 56% of late orders, warehouses 29% and approval 15%. The rule is transparent, but it assumes a single cause per order and does not capture interactions between stages.

## Capacity and service level

The following join adds the utilization of the fulfilling warehouse *on the day each order was placed*:

```sql
LEFT JOIN mart.fact_warehouse_daily w
       ON w.warehouse_id = b.warehouse_id
      AND w.snapshot_date = b.order_date
```

{% include figure.html chart="dashboard" caption="Dallas, month by month. As the warehouse fills, on-time, in-full orders fall from about 88% to 48.5% for the quarter." %}

This places capacity and service level in the same record. The decline is specific to Dallas. The other three warehouses lose only a few points in the same quarters:

{% include figure.html image="otif-by-warehouse.png" caption="On-time, in-full rate by warehouse and quarter, from the Tableau dashboard." alt="Table of quarterly rates for four warehouses. Dallas falls to 43.8 percent in the fourth quarter of 2024 and 53.2 percent in the fourth quarter of 2025; all others stay above 77 percent." %}

In the fourth quarter, Dallas runs at about 95% full, and the time to pack an order goes from 26 hours to 75. The increase is concentrated at the top of the range. Average fulfillment time is about 26 hours below 85% utilization, 31 hours between 85% and 95%, and 96 hours above 95%.

{% include figure.html image="fulfillment-by-utilization.png" caption="Average fulfillment time by warehouse utilization on the order date." alt="Bar chart of fulfillment hours: 26.4 below 70 percent, 26.3 from 70 to 85, 30.6 from 85 to 95 and 96.1 above 95 percent." %}

The generator builds in that effect with a congestion factor above 86% full, following the queueing idea that waits climb steeply as a system nears capacity. The analysis recovers this effect from the order data.

## Safety stock and supplier variability

Safety stock protects against two sources of uncertainty: customer demand and supplier lead time.

SS = z · √( L · σ<sub>d</sub>² + d² · σ<sub>L</sub>² )
{: .eq}

Two suppliers stand apart, for different reasons. Keystone Pacific is consistent but about 10 days late on average. Delta Imports is late by fewer than two days on average, but its lead time is highly variable.

{% include figure.html image="supplier-reliability.png" caption="Average delay against lead-time variability for each supplier. Larger markers indicate more short shipments to customers." alt="Scatter plot of suppliers. Delta Imports has high variability and Keystone Pacific has a long average delay; the other suppliers cluster near on time with low variability." %}

As an example, consider one electronics item from Delta Imports stocked in Detroit. It sells 3.56 units a day with a standard deviation of 4.6. Lead time averages 29.7 days, with a standard deviation of 16.

- Demand uncertainty: 29.7 × 4.6² = 628
- Supplier uncertainty: 3.56² × 16² = 3,237
- Safety stock: 1.645 × √3,865 = **103 units**

A planner who trusts the promised 28 days would hold 41. About 84% of the variance comes from the supplier, not from customers. Across every product and warehouse the gap adds up to about $50,000 of extra inventory, and $41,000 of it belongs to Delta Imports.

Average daily demand has to include days with no sales, so the query first builds every product, warehouse and day, then joins the orders onto it. Omitting those days would overstate demand.

## Validation

The first version of the timeline check incorrectly flagged nine valid orders. One of the date formats has no seconds, so an order approved moments after it was placed appeared to be approved before it. A one-minute tolerance resolved the issue. It illustrates why validation rules must account for how the data was recorded.

## Future work

Next steps are to replace the largest-overrun rule with a regression that can divide responsibility between stages, and to apply the pipeline to real operational data.
