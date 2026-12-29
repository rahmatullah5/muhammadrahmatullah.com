---
title: "Building a local-first family budgeting app with SQLite"
date: "2026-11-13"
updated: "2026-12-29"
excerpt: "Sedompet is a shared budgeting app for families. It runs on SQLite in the browser, syncs through Supabase Postgres and can be end-to-end encrypted."
tags: ["Full Stack", "React", "PostgreSQL", "SQLite", "Personal Project"]
---

Most budgeting apps are made for one person with one phone. In many Indonesian families, one parent pays the electricity and the other does the groceries. The money is spread over cash, a couple of bank accounts and a few e-wallets, so it's hard to know what's left this month.

I was using a single-user budgeting app myself and wanted the same thing for my family. [Sedompet](https://sedompet.vercel.app) is what I built. The name comes from "satu dompet", one wallet. Everyone records from their own phone, and the balance and budgets update for all of them. So far about Rp 1 billion has been recorded in it.

There's a [demo family](https://sedompet.vercel.app/demo) with two months of data if you want to look around first.

## Local-first with SQLite in the browser

The app keeps a copy of the wallet in SQLite, compiled to WebAssembly and saved in IndexedDB. Every screen reads from there, so it opens without waiting for the network and also works offline. Postgres on Supabase holds the main copy.

```
React UI --> SQLite in the browser --> outbox --> Supabase Postgres
                    ^                                    |
                    +---------- realtime, then pull -----+
```

When you add a transaction it's written to SQLite first. A trigger copies the change into an `outbox` table, and the app uploads it from there.

When someone else changes something, Supabase Realtime tells the app, which downloads the data again. If Postgres refuses one of your changes, the app drops it and reloads, so you see what the server has.

I looked at PowerSync for this. It would have been one more hosted service for the amount of data one family makes.

## Family roles and private pockets

There are owners, admins, members and viewers. Members can only edit what they added themselves, and viewers, usually the kids, can only look.

You can also have a private pocket that nobody else sees, admins included. These rules are Row-Level Security policies in Postgres, so they hold even if the app has a bug.

## Optional end-to-end encryption

Row-Level Security keeps other users out, but I run the database, so I could still read everything. Owners can switch on end-to-end encryption for their wallet.

Each wallet has an AES-GCM key, and that key is encrypted separately for every member. Amounts, notes, account names and category names are encrypted. Dates and member names aren't, because the server needs them for permissions and reminders.

## An upsert bug with Row-Level Security

Sharing the wallet key with a new member failed, and the app didn't show the error. I was using `upsert`. With `ON CONFLICT DO UPDATE`, Postgres also checks the table's SELECT policy against the new row, and members can only select their own key rows.

I changed it to a plain `insert` and treated a duplicate key error as success. If you use Supabase, be careful with upserts on rows the user isn't allowed to read.

## Phone number and PIN login

Many parents don't use email, and SMS codes are expensive and don't always arrive. So you log in with a phone number and a 6-digit PIN. New members join with an invite code that the owner sends over WhatsApp.

## Scanning receipts on the phone

Receipts are read in the browser with Tesseract.js, and a set of rules looks for the shop, date and total. It only fills in the form, and you check it before saving. Sending the photo to an AI service was an option, but this way it stays on the phone and scanning is free.

## Testing the permissions

There are 19 SQL test suites that run against a temporary Postgres database. They cover each role, private pockets, invites, expired plans and key sharing. The migrations are run twice to make sure that's safe.

The frontend is React, TypeScript and Tailwind, hosted on Vercel. Reminders for bills and budgets are sent as web push from a Supabase Edge Function.
