---
title: "How to calculate when to reorder stock"
date: "2026-12-29"
excerpt: "The formula my warehouse app uses to work out days of stock left and how much to order, with an example, and why staff count stock without seeing the total."
tags: ["Full Stack", "PostgreSQL", "TypeScript", "Inventory", "Duonout"]
---

Many small wholesalers keep their stock in a notebook, or in the owner's head. They find out sugar has run out when a customer asks for it. I built [Duo Gudang](https://duo-gudang.duonout.com) for them, and the first thing it had to do was tell the owner what to order.

## Days of stock left

The app looks at what was sold in the last 14 days:

```
sold per day = sold in the last 14 days / 14
days left    = stock now / sold per day
```

Take sugar. If 28 sacks were sold in 14 days, that's 2 a day. With 10 sacks in the warehouse, there's enough for 5 days.

Setting a minimum per item is simpler, and the app has that as well. But a minimum of 5 sacks says nothing about how fast sugar sells. By the time the alert shows up, you have two and a half days left, and that's a problem if the supplier needs three.

## How much to order

```
order = sold in the last 14 days + minimum stock - stock now
```

For the sugar that's 28 + 5 - 10, so 23 sacks. The owner can change the number before sending the list to the supplier on WhatsApp.

I leave out anything recorded as damaged or lost. A torn sack leaves the warehouse too, but nobody bought it. If you count it as a sale, the app will tell you to order more than you need.

If an item hasn't sold at all in 14 days, the app doesn't show a days-left figure for it.

I didn't use sales forecasting, because an owner can check 14 days of sales by hand and see where the number came from.

## Counting stock without showing the total

The formula only works if the stock number is right, so someone has to go and count the shelves now and then.

If the screen says 45 and you count 41, it's tempting to assume you miscounted and write 45. So in Duo Gudang, warehouse staff don't see the system's number when they count. They get a list of items and type in what they find.

That number is removed on the server before the list is sent:

```ts
lines.map((l) =>
  blind ? { ...l, current: null, systemQty: null } : l,
);
```

Hiding it on the page wouldn't be enough, since anyone can open the network tab and read the response.

Only the owner or an admin can then apply the count. Each difference is saved as its own stock movement, with its value in rupiah, so you can go back and see what was missing and when.

There's a [sample warehouse](https://duo-gudang.duonout.com) with two weeks of data if you want to try it.
