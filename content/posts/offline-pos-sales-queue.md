---
title: "Building an Offline POS That Never Records a Sale Twice"
date: "2026-12-29"
excerpt: "How Duo Kasir, a browser-based point of sale, keeps selling without a signal: a local queue, sale IDs made on the phone and an API that is safe to retry."
highlight: "Offline"
highlightLabel: "sales wait on the phone and send once"
tags: ["Full Stack", "React", "TypeScript", "Offline", "Duonout"]
---

<!-- @format -->

A shop can't stop selling because the signal dropped. But if the till sends a sale, loses the connection and sends it again, the day's total is wrong. Duo Kasir handles both with a small queue on the phone and one rule: the phone decides the sale's ID, not the server.

## Metadata

| Field              | Detail                                                             |
| ------------------ | ------------------------------------------------------------------ |
| **Project Period** | Dec 2026 – Present                                                 |
| **Role**           | Product, design, architecture and engineering                      |
| **Team**           | [Duonout](https://www.duonout.com/portfolio/duo-kasir)             |
| **Status**         | Live at [duo-kasir.duonout.com](https://duo-kasir.duonout.com)     |

---

## Context and Scope

[Duo Kasir](https://duo-kasir.duonout.com) is a cashier app for Indonesian shops, cafés and salons. It runs in the browser of whatever phone or tablet the shop already owns. Cashiers tap products and take cash, QRIS or a transfer, and the owner follows sales from home.

---

## Goals and Non-Goals

- Keep selling with no connection.
- Record each sale exactly once, however many times it is sent.
- Show the cashier what is still waiting to be sent.
- Not a goal: running for weeks offline, or syncing between two tills without a server.

---

## Why Retrying Is Dangerous

When a request times out, the phone can't tell which of these happened:

- The sale never reached the server.
- The server saved it, and only the reply was lost.

Not retrying loses sales in the first case. Retrying doubles them in the second. If the server creates the ID, it has no way to know the second request is the same sale.

---

## The ID Is Made on the Phone

Each sale gets its ID before it is sent, and keeps it through every retry. The server looks it up first:

```ts
const dup = await q1(
  "select id, number from sale where id = $1 and business_id = $2",
  [saleId, business.id],
);
if (dup) return { id: dup.id, number: dup.number, duplicate: true };
```

A repeated sale gets the original receipt number back, so to the phone it looks like a normal success.

---

## The Queue

Unsent sales are kept in `localStorage`, separately for each user, so they survive a closed tab. They are sent in order (simplified here):

```ts
for (const p of readQueue(userId)) {
  try {
    await api("/api/kasir/sales", { body: p.body });
    remove(p.id);
  } catch (e) {
    if (isNetworkError(e)) break; // still offline: stop and try later
    markRefused(p.id, e.message); // server said no: keep it and show why
  }
}
```

The two kinds of failure need different treatment:

- **No network:** stop. The next sale would fail too.
- **The server refused it:** keep the sale with its message and move on. Dropping it silently would hide money from the owner, and retrying forever would block everything behind it.

The queue runs when the browser reports it is back online, and every 20 seconds while something is waiting. The timer matters because the browser's `online` event only says there is a network, not that the internet works.

The till also keeps the last good copy of its data, so it can open while the signal is down.

---

## Alternatives Considered

| Approach                      | Why Not Chosen                                                     |
| ----------------------------- | ------------------------------------------------------------------ |
| Native Android app            | Installing and updating is one more hurdle for a small shop        |
| Matching duplicates by amount and time | Two customers can buy the same coffee in the same minute  |
| A full local database         | More than a queue needs. I did use one in [Sedompet](/blog/sedompet-family-wallet), where all data has to work offline |

---

## Implementation & Impact

- The till keeps working through a lost connection and sends sales when it returns.
- Sales, stock movements and shifts are saved in one transaction, so they always agree.
- Prices come from the server. The till sends only items and quantities.
- You can try it with a sample café at [duo-kasir.duonout.com](https://duo-kasir.duonout.com), no sign-up needed.
