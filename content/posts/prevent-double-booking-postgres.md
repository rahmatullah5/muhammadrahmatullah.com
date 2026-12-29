---
title: "How to prevent double bookings in Postgres"
date: "2026-12-29"
excerpt: "I used a Postgres exclusion constraint to stop overlapping bookings in a salon booking app. The SQL, the error code to catch, and why a unique index won't do."
tags: ["Full Stack", "PostgreSQL", "TypeScript", "Duonout"]
---

[Duo Booking](https://duo-booking.duonout.com) is a booking app I built for salons and barbershops in Indonesia. Customers open a link, pick a stylist and a time, and they're done. Many of these shops take bookings over WhatsApp, and can find out about a double booking when both customers are standing at the door.

The obvious way to avoid that in code is to check whether the slot is free and then insert the booking. It works until two people press the button at the same moment. Both checks run, both say the slot is free, and both bookings go in.

I left that job to Postgres.

## The exclusion constraint

```sql
create extension if not exists btree_gist;

-- inside create table booking
constraint booking_no_overlap exclude using gist (
  staff_id with =,
  tstzrange(start_at, end_at) with &&
) where (status in ('booked', 'arrived', 'done'))
```

This tells Postgres to reject a row if another row has the same stylist and a time range that overlaps. The app's status names are in Indonesian, so I've translated them here.

You need the `btree_gist` extension because of the `staff_id with =` part. GiST indexes can't do a plain equals on a text or integer column without it.

Back-to-back bookings are fine. `tstzrange` includes the start and leaves out the end, so one booking can finish at 11:00 and the next can start at 11:00.

The `where` at the end skips cancelled bookings. Without it, a cancelled appointment would block that hour forever.

## Why not a unique index?

A unique index on stylist and start time only catches two bookings that start at exactly the same time. Salon services have different lengths. If someone has a 90-minute colouring at 10:00, a haircut at 10:30 has a different start time and would go straight in.

Locking the stylist's row before each insert also works. The catch is that every bit of code that creates or moves a booking has to remember the lock, including the code I haven't written yet.

## Catching the error

The second booking fails with code `23P01`. I check the constraint name too, because I may add another exclusion constraint one day and it shouldn't show a message about bookings.

```ts
if (pg.code === "23P01" && pg.constraint === "booking_no_overlap") {
  return json({ error: "That time was just taken. Please pick another." }, 409);
}
```

## Showing the free times

The constraint only guards the table. The page still has to work out which times to offer, and the server does that from each stylist's working hours, breaks, days off and existing bookings.

Times that are already taken stay on the page, crossed out, so customers don't have to message the shop to ask. If a customer doesn't mind who does it, the booking goes to whoever has the fewest appointments that day.

There's a [demo salon](https://duo-booking.duonout.com) you can click through without signing up. For stock, where the limit is a quantity and not a time, I did it [a different way](/blog/prevent-overselling-reserve-stock).
