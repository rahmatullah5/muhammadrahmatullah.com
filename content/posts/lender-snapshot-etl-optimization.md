---
title: "Fixing a slow MySQL report: from 2–3 minutes to 14 seconds"
date: "2025-01-15"
updated: "2026-12-29"
excerpt: "A lender report read directly from MySQL and took minutes. I moved it to an ETL snapshot, ran both versions in production and switched with a feature flag."
tags: ["Backend", "ETL", "MySQL", "Kredivo", "Performance"]
---

One of the largest lenders we work with at Kredivo needs a regular report on its loans: what was disbursed, repaid and cancelled. The query behind it ran directly on MySQL and took 2 to 3 minutes. After a long holiday, when several days of transactions had piled up, it took much longer. Other jobs were waiting for it to finish.

I can't name the lender here, but the engineering is the same without it.

## Why I didn't just tune the query

The trouble was the amount of data it had to read each time, so tuning alone wouldn't have been enough. Caching the result was out too, because these numbers go into financial calculations and can't be stale.

So I moved the heavy part out of the request. A scheduled ETL job now prepares the data and saves it as a snapshot, and the report reads the snapshot.

```
Before:  MySQL <-- direct query, 2-3 min -- lender report

After:   MySQL --> ETL job (scheduled) --> snapshot --> lender report
```

I wrote the snapshot queries and the ETL team built the DAG that runs them.

## Testing it in production

Staging doesn't have enough data to show how this behaves, so the real test had to happen in production. We also couldn't have a single wrong number.

I put the new version behind a feature flag and ran it next to the old one:

1. Both versions produced their data, but everyone kept reading the old one.
2. Every day I compared the two by hand.
3. Once they had matched for long enough, I switched the flag.
4. The old version stayed in place for a while so we could switch back.

## The result

| Weekly average      | Before   | After   |
| ------------------- | -------- | ------- |
| Time to get the data | 2.63 min | 14.75 s |

That's about 90% faster, and we found no differences in the numbers after the switch. The jobs that depend on the report no longer wait minutes for it.

I only changed this one lender. The others still work the old way, but they could be moved using the same steps.
