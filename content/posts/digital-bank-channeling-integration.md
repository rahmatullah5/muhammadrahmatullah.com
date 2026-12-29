---
title: "Integrating a digital bank for loan channeling"
date: "2025-02-10"
updated: "2026-12-29"
excerpt: "Notes from connecting a digital bank to our loan system at Kredivo: disbursement, repayment and cancellation, file formats, safe retries and reconciliation."
tags: ["Backend", "Integration", "Kredivo", "Fintech"]
---

In loan channeling, the customer borrows through one company's app and the money comes from a partner bank. In early 2025 I was the only engineer in charge of connecting a new digital bank to Kredivo's loan system.

I've left out the bank's name, our internal system names and the business figures.

## What had to work

Loans needed to go through the whole cycle with the new bank: disbursement, repayment and cancellation. On top of that, both sides had to end up with the same records. If our books say a loan was cancelled and theirs say it was paid out, someone has a problem.

We had integrated lenders before, but this partnership worked differently and there was nothing I could copy. The knowledge I needed was also spread across several systems and teams, with no single document describing it. I mapped the fields from one system to another by hand and checked the data flows with the owner of each one.

```
mobile app --> lender service --> loan core (MySQL) --> partner bank
                                       |
                                       +--> ETL --> BigQuery snapshots --> reconciliation
```

## Making it safe to run twice

Jobs fail halfway and messages get delivered more than once. In a loan system that could mean paying someone twice. The processing runs through cron jobs and queues, and I made each step idempotent, so running it again doesn't change the result.

## Reconciliation

Every day the records in our loan system are compared with the bank's. For our side I used snapshots in BigQuery, so the comparison isn't reading tables that are changing at the same time. I agreed on the snapshot structure with the ETL team, who built the pipelines.

## Working with the bank

The bank had its own file format and its own validation rules. I dealt with their team directly on both, and on how the matching should work.

## What I decided not to do

I could have built a general framework for adding any lender. There wasn't time, and with one example of this kind of partnership I'd have been guessing at what the next one needs. I kept the parts separate enough to reuse and left it at that.

The integration went live on schedule.
