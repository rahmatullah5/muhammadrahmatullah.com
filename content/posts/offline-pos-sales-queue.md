---
title: "How I made a web-based POS work offline"
date: "2026-12-29"
excerpt: "Duo Kasir is a point of sale that runs in the browser. When the signal drops, sales wait in localStorage and get sent later without being recorded twice."
tags: ["Full Stack", "React", "TypeScript", "Offline", "Duonout"]
---

[Duo Kasir](https://duo-kasir.duonout.com) is a cashier app for small shops, cafés and salons in Indonesia. It runs in the browser on whatever phone or tablet the shop already has. That means it also depends on that phone's signal, and a cashier with a queue can't wait for the signal to come back.

Saving sales on the phone and sending them later is easy enough. The hard part is not recording the same sale twice.

## The problem with retrying

Say the cashier takes a payment, the app sends the sale, and the request times out. Maybe the server never got it. Or maybe the server saved it and the reply got lost on the way back. From the phone, both look the same.

If the app doesn't retry, some sales go missing. If it does, some get counted twice and the drawer doesn't match at closing time.

## Let the phone create the sale ID

The phone makes the ID before it sends anything, and uses the same ID every time it retries. The server checks whether it has seen that ID:

```ts
const dup = await q1(
  "select id, number from sale where id = $1 and business_id = $2",
  [saleId, business.id],
);
if (dup) return { id: dup.id, number: dup.number, duplicate: true };
```

If it has, it sends back the receipt number from the first time. The phone can treat that as a normal success.

## The queue

Unsent sales sit in `localStorage`, so they're still there if the cashier closes the tab. This is roughly how they get sent:

```ts
for (const p of readQueue(userId)) {
  try {
    await api("/api/kasir/sales", { body: p.body });
    remove(p.id);
  } catch (e) {
    if (isNetworkError(e)) break;
    markRefused(p.id, e.message);
  }
}
```

If the network is down, it stops, since the next sale would fail as well. If the server refuses a sale for some other reason, the sale stays in the list with the error message next to it, and the queue moves on to the next one. I didn't want a sale to disappear without anyone knowing.

The queue runs when the browser fires its `online` event. I also run it every 20 seconds while something is waiting, because `online` only tells you the phone is connected to a network. It can be connected to Wi-Fi with no internet.

The app keeps a copy of the last data it loaded too, so the till can still open without a signal.

## Do you need a local database for this?

I didn't, for a list of unsent sales. I did use SQLite in the browser for [Sedompet](/blog/sedompet-family-wallet), my family budgeting app, because everything in it has to work offline.

The [demo café](https://duo-kasir.duonout.com) opens without signing up. Turn off your connection and make a sale if you want to see it working.
