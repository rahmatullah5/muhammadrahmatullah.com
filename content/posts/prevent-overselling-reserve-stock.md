---
title: "Prevent Overselling: Reserving Stock During Checkout"
date: "2026-12-29"
excerpt: "How to stop two buyers from getting the last item: on-hand and reserved stock, one conditional update, expiring holds and late payments, from Duo Toko."
highlight: "30 min"
highlightLabel: "stock held between ordering and paying"
tags: ["Full Stack", "PostgreSQL", "TypeScript", "E-commerce", "Duonout"]
---

<!-- @format -->

Reduce stock when a buyer pays, and two people can pay for the last item. Reduce it when they order, and unpaid orders empty your shop. The answer is to hold the stock for a limited time. This is how it works in Duo Toko, a store builder I made for small Indonesian shops, including the awkward case where the money arrives too late.

## Metadata

| Field              | Detail                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| **Project Period** | Dec 2026 – Present                                                     |
| **Role**           | Product, design, architecture and engineering                          |
| **Team**           | [Duonout](https://www.duonout.com/portfolio/duo-toko)                  |
| **Status**         | Live at [ecommerce.duonout.com](https://ecommerce.duonout.com). Payment is simulated for now |

---

## Context and Scope

[Duo Toko](https://ecommerce.duonout.com) lets a small shop open an online store at its own address. Its sellers often track stock in a notebook and take orders in chat, so the last item gets promised twice.

Real payments aren't connected yet. The checkout talks to a simulated gateway that sends signed notifications, so the order flow is built for the real thing.

---

## Goals and Non-Goals

- The last item can be sold once.
- Unpaid orders give their stock back without anyone doing anything.
- A double tap on "Pay" creates one order.
- Not a goal: reserving stock when something is put in the basket.

---

## Two Numbers Instead of One

Each product variant stores what is physically there and what is promised:

```sql
on_hand  int not null default 0,
reserved int not null default 0,
constraint variant_stock check (
  on_hand >= 0 and reserved >= 0 and reserved <= on_hand
)
```

What a buyer can order is `on_hand - reserved`. The check constraint is a safety net: if code elsewhere has a bug, the write fails instead of the stock going negative.

---

## Reserve With One Conditional Update

```sql
update variant
set reserved = reserved + $3
where id = $1 and store_id = $2
  and active
  and on_hand - reserved >= $3
returning id;
```

If a row comes back, the stock is yours. If none does, it's sold out. There is no separate read first, so there is no gap for a second buyer. When two requests hit the same row, Postgres makes the second wait and then checks the condition again with the new values.

This runs inside the order's transaction. If one item in the basket is gone, the whole order is undone.

From there an order does one of three things to stock:

| Event               | `on_hand` | `reserved` |
| ------------------- | --------- | ---------- |
| Order placed        | same      | up         |
| Sale committed      | down      | down       |
| Expired or cancelled | same     | down       |

Every change is also written to a stock history table with its reason.

---

## Letting Holds Expire

An order holds its stock for 30 minutes. Overdue orders are picked up in small batches:

```sql
select id from orders
where store_id = $1 and status = 'pending_payment' and expires_at < now()
order by expires_at
limit 50
for update skip locked;
```

`skip locked` lets several requests do this at once without waiting for each other or handling the same order twice.

---

## When the Payment Arrives Late

Someone pays at minute 31. The order has expired and the stock is released. Rejecting the payment is wrong, because the money has already moved. So the system:

1. Tries to reserve the same items again.
2. If they're still there, the order continues as paid.
3. If not, the order is marked as needing a refund, with a note telling the seller why.

This is easy to miss when you only test payments that arrive on time.

---

## Safe to Repeat

- **Checkout** carries a key made in the browser. A unique index on store and key means a retry returns the same order.
- **Payment notifications** are stored by event ID with `on conflict do nothing`. A repeated one is ignored.
- **Signatures and amounts are checked.** An order never becomes paid from a screenshot.
- **Prices come from the server.** The browser sends only items and quantities.

---

## Implementation & Impact

- Overselling is prevented by the database, not by careful timing.
- Sellers get stock back from abandoned orders automatically.
- Sample shops with a simulated payment are open to try at [ecommerce.duonout.com](https://ecommerce.duonout.com).

If what you're protecting is a time slot rather than a quantity, see [preventing double bookings with a Postgres constraint](/blog/prevent-double-booking-postgres).
