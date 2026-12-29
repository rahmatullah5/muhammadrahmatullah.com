---
title: "Building my own habit tracker with Next.js and Postgres"
date: "2026-12-29"
excerpt: "I built a habit tracker PWA for my own phone with Next.js and Postgres. How I modelled habits and levels, sent web push reminders and handled offline logging."
tags: ["Full Stack", "Next.js", "React", "PostgreSQL", "Personal Project"]
---

My goals were in one app, my workouts in another, and focus time and food in two more. If I stopped doing something, none of them noticed. Most habit apps also run on streaks and points, and 500 XP doesn't tell me if I'm running any faster.

So I built Ascend. It tracks fitness, skills, money and career, and I use it mostly from my Android phone. It's private, so there's no demo to link to, but here's how it works.

## Storing different kinds of habits

At first a habit looks like one number per day. Then you add a few and they don't behave the same way. Kilometres add up over the day. For weight you want the latest reading. For a 5k you want the fastest time, and lower is better.

I gave every metric two settings. One says how entries on the same day are combined: `sum`, `max`, `min` or `last`. The other says whether higher or lower is better. With those two I don't need special code for running or for weight.

## Levels

A level is a list of requirements stored as JSON. My "Runner" level needs a 5k in 35 minutes and 40 km in the last 30 days:

```json
[
  { "metricId": 1, "stat": "best",  "window": null, "target": 35 },
  { "metricId": 2, "stat": "total", "window": 30,   "target": 40 }
]
```

`stat` can be a total, a best, the latest value or the number of active days. `window` is how many days back to look, or `null` for all time. I can add a level or change a target without touching the code.

In the first version you could lose a level if your numbers dropped. I took that out. Once you've earned a level you keep it, and streaks show whether you're still doing the work.

## Reminders on Android without a native app

Ascend is a PWA. A service worker receives web push messages, and a Vercel cron job sends them six times a day. They stop while a focus session is running. I'm the only user, so building and publishing an Android app just for notifications didn't make sense.

## Logging without a signal

If I log something offline, it's saved on the phone and sent later. Each entry has its own ID, so sending it twice doesn't count it twice. [Duo Kasir](/blog/offline-pos-sales-queue) does the same with sales.

## The rest of the stack

It's Next.js with server actions, React and TypeScript. The database is Postgres on Neon, with plain SQL and no ORM. Both run in Singapore so the app and its data are close together.

There's no AI in it. The weekly review counts and compares what I logged, so if it says I trained less this week I can look up why.
