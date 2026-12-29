---
title: "Building a Habit Tracker With Real Levels, Not Points"
date: "2026-12-29"
excerpt: "How I designed Ascend, a habit tracker PWA where each level is a set of measurable milestones: the data model, web push reminders and offline logging."
highlight: "0 points"
highlightLabel: "every level is a number you can check"
tags: ["Full Stack", "Next.js", "React", "PostgreSQL", "Personal Project"]
---

<!-- @format -->

Most habit apps give you points for showing up. Points don't tell you whether you got better. I built Ascend so that a level means something you can check: "Runner" is a 5k under 35 minutes plus 40 km in the last 30 days, not 500 XP. This is the data model behind it, and how it runs as a web app on my own phone.

## Metadata

| Field              | Detail                                                        |
| ------------------ | ------------------------------------------------------------- |
| **Project Period** | Dec 2026 – Present                                            |
| **Role**           | Product, design and engineering                               |
| **Team**           | Personal project, under [Duonout](https://www.duonout.com/portfolio/ascend) |
| **Status**         | In use. Private, login only                                   |

---

## Context and Scope

My goals lived in one app, workouts in another, focus time and food in two more. None of them noticed when I quietly stopped. Ascend puts fitness, skills, money and career in one place, used mostly from an Android phone.

---

## Goals and Non-Goals

- Every level is defined by numbers, not opinion.
- Logging takes one tap most of the time.
- Reminders work without an app store.
- Not a goal: AI coaching. I want analysis I can trace back to my own logs.

---

## A Metric Is More Than a Number

Kilometres add up. Body weight doesn't. A 5k time is better when it is lower. Treating them all as "a number per day" breaks quickly, so each metric says how its entries combine and which direction is progress:

| Setting  | Values              | Example                                    |
| -------- | ------------------- | ------------------------------------------ |
| Combine  | sum, max, min, last | km add up, best lift is max, weight is last |
| Better   | higher, lower       | more pages is better, a lower 5k time is better |

These two settings are enough to calculate totals, bests and progress without special cases per habit.

---

## A Level Is a List of Requirements

Each level stores its requirements as data:

```json
[
  { "metricId": 1, "stat": "best",  "window": null, "target": 35 },
  { "metricId": 2, "stat": "total", "window": 30,   "target": 40 }
]
```

The statistic can be a total, a best, the latest value or the number of active days, over all time or the last N days. "Runner" is the example above: a best 5k time of 35 minutes and 40 km in 30 days.

Because levels are data, I can add or change one without touching the code. All requirements must hold for the level to be earned.

### Should you lose a level?

My first version took ranks away when the numbers stopped holding. Now a level stays earned, and streaks and streak goals show whether you're keeping it up. That keeps two questions apart: have you done it, and are you still doing it?

---

## Reminders Without an App Store

Ascend is a PWA. A service worker receives web push messages, and a scheduled job sends them six times a day. They stay quiet during a focus session. For one user, that covers what a native app would have given me, without a second codebase.

---

## Logging Offline

A log made without a connection waits on the phone and is sent later. Each one carries its own ID, so a sync that is cut off and retried doesn't count twice. I used the same idea for [offline sales in Duo Kasir](/blog/offline-pos-sales-queue).

---

## Tech Stack

Next.js with server actions, React, TypeScript and Postgres on Neon with plain SQL. It runs on Vercel in Singapore, next to the database.

---

## Implementation & Impact

- In use, across fitness, skills, money and career.
- Reviews show weekly findings, personal bests and a year-long activity map, all from plain statistics.
- New metrics and levels are data entry, not development.
