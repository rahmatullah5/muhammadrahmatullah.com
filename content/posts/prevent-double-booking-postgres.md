---
title: "Prevent Double Bookings With a Postgres Constraint"
date: "2026-12-29"
excerpt: "Checking for a free slot before inserting still allows double bookings. How a Postgres exclusion constraint fixes it, from Duo Booking, a salon booking app."
highlight: "1 constraint"
highlightLabel: "makes overlapping bookings impossible"
tags: ["Full Stack", "PostgreSQL", "TypeScript", "Duonout"]
---

<!-- @format -->

Two customers open the same booking page and both see 15:00 free. Both press the button. If your code checks for a free slot and then inserts, both checks can pass before either insert happens, and one stylist now has two customers. The reliable fix is to let the database refuse the second one. This is how I did it in Duo Booking.

## Metadata

| Field              | Detail                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| **Project Period** | Dec 2026 – Present                                                     |
| **Role**           | Product, design, architecture and engineering                          |
| **Team**           | [Duonout](https://www.duonout.com/portfolio/duo-booking)               |
| **Status**         | Live at [duo-booking.duonout.com](https://duo-booking.duonout.com)     |

---

## Context and Scope

[Duo Booking](https://duo-booking.duonout.com) is an online booking app for Indonesian salons, barbershops and beauty clinics. A customer picks a service, a stylist and a time from one link, without an account. Many small salons take bookings over WhatsApp, and find the double booking when two people arrive at once.

---

## Goals and Non-Goals

- One stylist can never have two overlapping active bookings, whoever creates them.
- Cancelled bookings free their time straight away.
- The customer who loses the race gets a clear message, not an error page.
- Not a goal: holding a slot while someone is still filling in the form.

---

## The Constraint

```sql
create extension if not exists btree_gist;

-- in the booking table
check (end_at > start_at),
constraint booking_no_overlap exclude using gist (
  staff_id with =,
  tstzrange(start_at, end_at) with &&
) where (status in ('booked', 'arrived', 'done'))
```

Read it as: no two rows may have the same `staff_id` **and** overlapping time ranges, as long as both are active. (Status names are translated from Indonesian here.)

Three details matter:

- **`btree_gist`** is needed because a GiST index can't compare a plain text or integer column with `=` by itself.
- **The range excludes its end.** `tstzrange` uses `[start, end)` by default, so 10:00–11:00 and 11:00–12:00 don't clash.
- **The `where` clause** leaves out cancelled bookings, so their time can be booked again.

A plain unique index on staff and start time isn't enough. It would allow a 90-minute appointment at 10:00 and another one at 10:30.

---

## Turning the Error Into an Answer

When the second insert fails, Postgres returns error code `23P01`. The API maps that one constraint to a 409 response:

```ts
if (pg.code === "23P01" && pg.constraint === "booking_no_overlap") {
  return json({ error: "That time was just taken. Please pick another." }, 409);
}
```

Checking the constraint name matters. Another exclusion constraint added later shouldn't produce a message about bookings.

---

## You Still Need to Calculate Free Slots

The constraint protects the data. It doesn't tell customers what is open. The server combines each stylist's working hours, breaks, days off, the minimum notice and existing bookings into a list of times.

Two choices on the booking page:

- **Taken times stay visible**, crossed out, so customers don't have to ask about them.
- **"Anyone" goes to the least busy stylist that day**, which spreads the work.

---

## Alternatives Considered

| Approach                          | Why Not Chosen                                                    |
| --------------------------------- | ----------------------------------------------------------------- |
| Check, then insert                | Two requests can both pass the check                              |
| Lock the stylist's row            | Works, but every piece of code that writes bookings must remember it |
| Unique index on fixed slots       | Services have different lengths, so slots don't line up           |

---

## Implementation & Impact

- Double bookings are ruled out in the database, including for staff adding bookings by hand.
- The customer needs no account: a name and a WhatsApp number are enough.
- You can try it in the [live demo](https://duo-booking.duonout.com) without signing up.

The same idea fits meeting rooms, rental cars or anything else that one person can use at a time. For stock, where the limit is a quantity, I used [a conditional update instead](/blog/prevent-overselling-reserve-stock).
