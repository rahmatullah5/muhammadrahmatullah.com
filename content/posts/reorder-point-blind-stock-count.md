---
title: "Stock App Logic: When to Reorder and Honest Counts"
date: "2026-12-29"
excerpt: "How to calculate days of stock left and order amounts from real sales, and why staff should count stock without seeing the system number. From Duo Gudang."
highlight: "14 days"
highlightLabel: "of real sales behind every reorder"
tags: ["Full Stack", "PostgreSQL", "TypeScript", "Inventory", "Duonout"]
---

<!-- @format -->

Two questions decide whether a stock app is useful: what should I order today, and is the number on the screen true? The first needs the right sales figure, not only a minimum level. The second needs people to count without being told the answer. This is how Duo Gudang handles both.

## Metadata

| Field              | Detail                                                             |
| ------------------ | ------------------------------------------------------------------ |
| **Project Period** | Dec 2026 – Present                                                 |
| **Role**           | Product, design, architecture and engineering                      |
| **Team**           | [Duonout](https://www.duonout.com/portfolio/duo-gudang)            |
| **Status**         | Live at [duo-gudang.duonout.com](https://duo-gudang.duonout.com)   |

---

## Context and Scope

[Duo Gudang](https://duo-gudang.duonout.com) is a warehouse stock app for Indonesian wholesalers and small distributors. Staff record goods in, goods out and transfers on their phones. The owner sees what is running out and what went missing.

---

## Goals and Non-Goals

- Tell the owner what to order before the shelf is empty.
- Show losses in rupiah, separately from sales.
- Get stock counts that reflect the shelf, not the screen.
- Not a goal: a full ERP, or expiry dates and batches in the first version.

---

## Days of Stock Left

```
daily pace  = goods sold in the last 14 days ÷ 14
days left   = stock now ÷ daily pace
```

Suppose 28 sacks of sugar left in 14 days, so two a day. With 10 on the shelf there are 5 days left. A fixed minimum of 5 sacks would stay quiet until there were two and a half days left.

### Count only real demand

A torn sack also leaves the warehouse. If it counts as a sale, the app thinks sugar sells faster than it does and orders too much. So goods recorded as damaged or lost are left out of the pace and added up separately as losses.

### How much to order

```
suggested order = 14 days of sales + minimum stock − stock now
```

For the sugar that is 28 + 5 − 10 = 23 sacks. The owner can change the amount, then send the list to the supplier on WhatsApp.

An item that hasn't sold in 14 days has no pace, so the app shows no days-left figure for it instead of dividing by zero.

---

## Blind Stock Counts

Show someone "45 in system" and ask them to count. If they find 41, many will recount until it's closer to 45, or write 45. The count then confirms the screen, which is the thing you wanted to check.

So staff see the item list without the system quantity. What matters is where that is enforced:

```ts
lines.map((l) =>
  blind ? { ...l, current: null, systemQty: null } : l,
);
```

The number is removed on the server, not hidden with CSS. A value that reaches the browser can be found.

Only an owner or admin can then post the count. Each difference becomes a stock movement of its own, so the correction stays in the history with its value.

---

## Every Change Is a Document

Stock is never edited directly. Each receipt, issue, transfer and count is a numbered document saved in one transaction with the stock change. When a number looks wrong, the stock card shows each movement, when it happened and who recorded it.

---

## Alternatives Considered

| Approach                      | Why Not Chosen                                                   |
| ----------------------------- | ---------------------------------------------------------------- |
| Fixed minimum levels only     | Ignores how fast each item sells                                 |
| Sales forecasting             | Hard to explain to the owner, and two weeks of sales is easy to check |
| Showing the system number while counting | People tend to agree with it                          |

---

## Implementation & Impact

- The owner opens the app to what has run out and what is about to.
- Losses are visible in rupiah instead of disappearing into sales.
- Staff can be limited to one location and never receive cost prices.
- A sample warehouse is open to try at [duo-gudang.duonout.com](https://duo-gudang.duonout.com).

It shares its approach with the other Duo apps, including [the offline cashier](/blog/offline-pos-sales-queue).
