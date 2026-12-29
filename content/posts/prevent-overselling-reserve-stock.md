---
title: "How to reserve stock during checkout in Postgres"
date: "2026-12-29"
excerpt: "How my online store builder avoids selling the last item twice: a reserved column, one SQL update, a 30-minute hold, and what to do when payment comes in late."
tags: ["Full Stack", "PostgreSQL", "TypeScript", "E-commerce", "Duonout"]
---

When should an online shop take an item out of stock? If you wait for the payment, two people can pay for the last one. If you do it when the order is placed, everyone who orders and never pays is sitting on your stock.

I had to pick something for [Duo Toko](https://ecommerce.duonout.com), a store builder I made for small shops in Indonesia. I went with holding the stock for 30 minutes. If the buyer hasn't paid by then, it goes back on sale.

Payments in Duo Toko are still simulated. The checkout talks to a fake gateway that sends signed notifications, the way a real one would.

## On hand and reserved

Each product variant has two numbers. `on_hand` is what's physically in the shop and `reserved` is what's been promised to people who haven't paid yet. Buyers can order the difference.

```sql
on_hand  int not null default 0,
reserved int not null default 0,
constraint variant_stock check (
  on_hand >= 0 and reserved >= 0 and reserved <= on_hand
)
```

The check is there in case I get something wrong somewhere else. I'd rather have a failed request than negative stock.

## Reserving the item

```sql
update variant
set reserved = reserved + $3
where id = $1 and store_id = $2
  and active
  and on_hand - reserved >= $3
returning id;
```

If this returns a row, the buyer has the item. If it returns nothing, it's sold out.

I don't read the stock first, because another buyer could get in between the read and the write. With a single update, Postgres makes the second buyer wait for the first and then checks the condition again using the new numbers.

It all happens in the same transaction as the order. If a basket has three products and one of them is gone, none of them get reserved.

## Giving it back after 30 minutes

```sql
select id from orders
where store_id = $1 and status = 'pending_payment' and expires_at < now()
order by expires_at
limit 50
for update skip locked;
```

Each of these orders is marked as expired and its reserved stock is released. `skip locked` means that if two requests run this at the same time, they each take different orders.

## When someone pays at minute 31

This case is easy to forget. The order has expired, the stock is back on sale, and then the payment comes through. You can't just ignore it, because the buyer's money has already left their account.

So the app tries to reserve the same items again. If they're still there, the order carries on as normal. If someone else bought them, the order is marked for a refund and the seller gets a note explaining what happened.

## Double taps and repeated notifications

People tap "Pay" twice, and payment gateways send the same notification more than once.

For the first, the browser creates a key for each checkout and there's a unique index on it, so the second tap gets the same order back. For the second, I save every notification by its ID using `on conflict do nothing` and stop if it was already there.

The browser only sends product IDs and quantities. Prices, promo codes and shipping are worked out on the server.

You can place a test order in one of the [sample shops](https://ecommerce.duonout.com). If you're dealing with time slots, have a look at [how I handled double bookings](/blog/prevent-double-booking-postgres).
