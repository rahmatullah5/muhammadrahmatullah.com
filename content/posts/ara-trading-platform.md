---
title: "Building a broker flow screener for Indonesian stocks"
date: "2025-02-20"
updated: "2026-12-29"
excerpt: "ARA is a stock screener I built in Go and React. It tracks which brokers are buying on the Indonesian market, at what average price, and alerts me on Telegram."
tags: ["Full Stack", "Go", "React", "PostgreSQL", "Personal Project"]
---

The Indonesian stock exchange has data on which brokers are buying and selling each stock. It's useful if you want to know whether large players are accumulating something, but it's scattered and slow to go through by hand. I built ARA to do that for me every day.

![ARA Trading Platform](/blog/ara-trading.png)

## The idea

Say the big brokers have been buying a stock at an average of 2,100 and it now trades at 2,250. If I buy today I'm paying about 7% more than they did. ARA works out that gap for every stock and shows me the ones where it's small or negative.

This is a tool for my own research. It isn't investment advice, and a signal can be wrong.

## How a stock is scored

Larger buyers count for more. A broker that bought 10,000 lots says more than one that bought 100.

Then I look at how steady the buying is. Buying on 4 days out of 5 gives a consistency of 80%.

After that the current price is compared with the average price those brokers paid, and support and resistance levels are used as a last check.

A stock is marked "Strong BUY" when the price is at or below the brokers' average, consistency is at least 70%, and the estimated probability of the price going up is at least 70%.

The second version of the screener also writes out the reason for each result in plain sentences, so I can see why a stock was picked and decide if I agree.

## How it's built

```
market data --> Go backend --> PostgreSQL, Redis
                    |
                    +--> React dashboard
                    +--> Telegram bot
```

The backend is in Go. I considered Python with Django, but the job goes through the whole market every day and Go made it easy to do that work in parallel. PostgreSQL holds the prices, broker activity, results and orders. Redis is for caching and sessions.

I didn't use serverless functions because the app keeps connections open to the database and to Telegram.

It can also place bracket orders with a take-profit and a stop-loss. I still review things myself, and it doesn't trade on its own.

The backend runs on Railway. The [dashboard](https://ara-frontend.muhammadrahmatullah.com/) needs a Google login, and the [API docs](https://ara-backend-production.up.railway.app/docs) are open.
