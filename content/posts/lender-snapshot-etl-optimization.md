---
title: "Speeding Up a Slow MySQL Report: 2–3 Minutes to 14 Seconds"
date: "2025-01-15"
updated: "2026-12-29"
excerpt: "How I replaced a slow MySQL reporting query with ETL snapshots, then moved production to it with a feature flag, a parallel run and daily reconciliation."
highlight: "14s"
highlightLabel: "down from 2–3 minutes"
tags: ["Backend", "ETL", "Kredivo", "Performance"]
---

<!-- @format -->

A report for one of our largest lenders ran directly against MySQL and took 2–3 minutes. Tuning the query wasn't enough, because it scanned too much data at read time. I moved the work into a scheduled ETL snapshot, ran old and new side by side in production, and switched over with a feature flag. The weekly average went from 2.63 minutes to 14.75 seconds.

## Metadata

| Field              | Detail                                           |
| ------------------ | ------------------------------------------------ |
| **Project Period** | Q4 2024 – Q1 2025                                |
| **Role**           | Lead Engineer (Proposal, Design, Implementation) |
| **Team**           | Engineering, Data/ETL, Infrastructure            |
| **Stakeholders**   | Engineering Lead, Data Team Lead                 |
| **Status**         | Deployed to Production                           |

> The lending partner's name is withheld.

---

## Context and Scope

The partner is one of the company's largest lenders. Its data generation process relied on direct queries that took **2–3 minutes on average**, and significantly longer during high-volume periods (e.g., post-holiday carry-over processing).

Because downstream processes depended on this query completion, the delay created:

- Processing bottlenecks
- Slower financial reporting
- Risk of operational backlog during peak volume

Given the partner's scale, reliability and data consistency were critical. We could not safely test in staging due to production-scale data characteristics.

---

## Goals and Non-Goals

### Goals

- Reduce the partner's data generation query time to under 30 seconds.
- Maintain strict financial data consistency during the migration.
- Enable a zero-downtime cutover from old to new process.
- Improve reliability during peak load and post-holiday periods.

### Non-Goals

- Not refactoring the entire ETL pipeline — focused specifically on this lender.
- Not changing the downstream data consumers.
- Not migrating other lender integrations to the snapshot approach (though it sets a template).

---

## The Actual Design

### System-Context Diagram

```
Before:  MySQL ◄──direct query, 2–3 min── lender report

After:   MySQL ──► ETL / DAG (scheduled) ──► snapshot ──► lender report

During the switch, both paths ran and a feature flag chose
which one the consumers read.
```

### APIs

- No new external APIs introduced.
- Internal integration with ETL DAG pipeline for snapshot generation.
- Feature flag API to toggle between old (real-time query) and new (snapshot-based) process.

### Data Storage

| Store    | Purpose                                                           |
| -------- | ----------------------------------------------------------------- |
| MySQL    | Source transactional data (disbursement, repayment, cancellation) |
| ETL/DAG  | Scheduled snapshot generation pipeline                            |
| Snapshot | Pre-computed query results for lender reporting                     |

### Code and Pseudo-Code

**Parallel-Run Strategy:**

```
1. Deploy snapshot-based process alongside existing real-time query
2. Feature flag controls which path is active for consumers
3. Both paths run simultaneously during validation period
4. Daily manual reconciliation: compare snapshot vs. real-time results
5. After N days with zero discrepancies → flip feature flag → full cutover
6. Keep old path as fallback for rollback
```

### Degree of Constraint

- Must test directly in production (staging cannot replicate production-scale data).
- Financial accuracy is non-negotiable — zero tolerance for discrepancies.
- Downstream processes cannot experience any interruption during migration.
- This partner is one of the largest lenders — any failure has immediate financial impact.

---

## Alternatives Considered

| Approach                    | Why Not Chosen                                                      |
| --------------------------- | ------------------------------------------------------------------- |
| Optimize the existing query | Fundamental design issue — query scanned too much data at runtime   |
| Cache query results         | Stale data risk for financial calculations                          |
| Big-bang migration          | Too risky for production financial data without parallel validation |

---

## Cross-Cutting Concerns

- **Feature Flags**: Safe toggle between old and new paths for zero-risk cutover.
- **Reconciliation**: Daily manual comparison between snapshot and real-time data.
- **Monitoring**: Query execution time tracked before and after migration.
- **Rollback Strategy**: Old path kept active as fallback during the transition period.

---

## Implementation & Impact

I proposed and implemented an ETL-based snapshot enhancement:

- Designed optimized snapshot queries for the lender's disbursement, repayment, and cancellation.
- Integrated the snapshot with ETL (DAG creation handled by the ETL team).
- Coordinated with engineering and infra to ensure smooth orchestration.
- Introduced a **feature flag mechanism** to safely switch between old and new processes.
- Designed a temporary parallel-run strategy where both processes ran simultaneously.
- Performed daily manual reconciliation to ensure consistency before full migration.

**Results:**

| Metric (weekly average)  | Before   | After  |
| ------------------------ | -------- | ------ |
| Data generation duration | 2.63 min | 14.75 s |

- Reduced query time from **2–3 minutes to 14 seconds** — a ~90% performance improvement.
- Removed a critical processing bottleneck for one of the company's largest lenders.
- Improved reliability during peak and post-holiday high-volume periods.
- Enabled safer and more scalable processing architecture using snapshot-based data retrieval.
- Successfully deployed to production without financial discrepancies.

This initiative improved system scalability while maintaining strict financial data integrity.
