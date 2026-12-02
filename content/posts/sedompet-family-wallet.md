---
title: "Sedompet: One Shared Wallet for the Whole Family"
date: "2026-11-13"
updated: "2026-12-02"
excerpt: "A local-first family budgeting web app: SQLite in the browser, Supabase Postgres with row-level security behind it, optional end-to-end encryption, so everyone in a household records into one wallet from their own phone."
highlight: "1B"
highlightLabel: "IDR recorded in shared family wallets"
tags: ["Full Stack", "React", "PostgreSQL", "SQLite", "Personal Project"]
---

<!-- @format -->

## Metadata

| Field              | Detail                                                       |
| ------------------ | ------------------------------------------------------------ |
| **Project Period** | Nov 2026 – Present                                           |
| **Role**           | Solo engineer (product, design, architecture, development)   |
| **Team**           | Personal project                                             |
| **Users**          | My own family, then friends and relatives by invitation      |
| **Status**         | Live at [sedompet.vercel.app](https://sedompet.vercel.app), with an offline [demo](https://sedompet.vercel.app/demo) |

---

## Context and Scope

Most budgeting apps assume one person, one phone, one set of numbers. Indonesian households don't work that way. One parent pays the electricity, the other does the groceries, the kids get a weekly allowance, and the family's money is spread across cash, two bank accounts and a few e-wallets. When everyone tracks alone, nobody knows what is actually left this month.

I had been using a single-user, offline budgeting app for my own finances and wanted the same depth, shared. Its sync copied the whole database file between one person's devices. There were no members, no roles and no server-side source of truth, so it couldn't be stretched into a family product.

**Sedompet** (from _"satu dompet"_, one wallet) is what I built instead: a web app where a family, a shared boarding house or a group of friends records into one wallet from their own phones, with roles, private pockets and live updates. If Ayah logs fuel and Ibu logs groceries, both screens and the budget update straight away.

---

## Goals and Non-Goals

### Goals

- One wallet ("Dompet") shared by many members, each on their own device, with live updates.
- Family roles: owner, admin, member (edits only their own entries), viewer (children, read-only).
- Private pockets: a member's personal savings stay invisible to the rest of the family, admins included.
- Full budgeting depth: nested categories, budgets with carry-over, recurring bills and salary, loans, split expenses, balance corrections, reports and a forecast.
- Fast on bad mobile connections. The UI never waits on the network to show data.
- Bring years of history over from the old app without losing a rupiah.
- Plain, casual Indonesian copy ("Masih aman! Sisa Rp 3,9 jt, kira-kira Rp 260 rb per hari") instead of an admin dashboard.

### Non-Goals

- No SMS or email infrastructure for login. See the phone + PIN design below.
- No bank-account aggregation or automatic import from banks.
- No native apps. Mobile-first web app, installable as a PWA.

---

## The Design

### System Context

```
┌─ Each family member's phone ─────────┐
│ React UI ◀──reads── SQLite (WASM)    │
│    │ writes          ▲  in IndexedDB │
│    ▼                 │               │
│ SQLite ─trigger─▶ outbox             │
│    (optional AES-GCM per Dompet)     │
└──────────────────│───────▲───────────┘
          upsert / RPC     │ pull on
                   ▼       │ realtime
┌─ Supabase ───────────────────────────┐
│ Postgres + Row-Level Security        │
│ Auth: phone → identity + PIN         │
│ Realtime · RPCs · Edge Functions     │
│ pg_cron → Web Push                   │
└──────────────────────────────────────┘
```

### Data Storage

Every finance table (accounts, categories, transactions, budgets, recurring items, loans, holdings, activity) carries a `dompet_id`. The same schema exists twice: SQLite in the browser as a cache, and Postgres on Supabase as the source of truth.

Money is stored as integers in the account's currency. Transfers, corrections and loan movements carry a `flag` so they move balances without counting as spending.

### Local-First Sync (Outbox Pattern)

Every screen reads synchronously from SQLite in the browser, so navigation and charts are instant and work offline.

- **Writes.** The UI writes to SQLite exactly as in offline mode. `AFTER INSERT/UPDATE/DELETE` triggers append to an `outbox` table. An uploader batches consecutive rows per table, keeping foreign-key order, and upserts them to Supabase.
- **Other people's changes.** A Supabase Realtime subscription triggers a debounced pull that replaces the local cache in one transaction, with the triggers switched off.
- **Rejections.** If Postgres refuses a change (a member editing someone else's entry, say), the outbox row is dropped and the cache is re-pulled, so every screen converges on the server's state.

Because every mutation goes through the outbox, features written first for the offline demo, including the history importer, worked against the cloud backend unchanged.

### Security Model

Authorization lives in the database. Row-Level Security policies and `SECURITY DEFINER` functions enforce:

- Members only see Dompets they belong to.
- Private accounts, and every transaction in them, are visible only to their owner.
- Members can only change what they created. Viewers can't write at all.
- A transaction can't reference an account, category or payer from another Dompet.
- A Dompet always keeps at least one owner. Deactivating a phone number revokes access immediately.

### Optional End-to-End Encryption

RLS keeps other users out, but the database operator (me) can still read everything. Owners can turn on end-to-end encryption per Dompet:

- Each person has a 64-digit recovery code. HKDF turns it into a personal key, and each person also gets an ECDH P-256 key pair.
- Each Dompet has one AES-GCM key, wrapped separately for every member's public key. Row IDs are used as additional authenticated data, so an encrypted value can't be moved to a different row.
- Amounts, notes, account and category names are encrypted. Dates, kinds and member names stay plain so the server can still enforce permissions and send reminders.
- A new device is linked by approval from an existing one, compared with a 6-digit fingerprint. Old rows are re-encrypted in the background after the feature is switched on.

One bug from this is worth recording. Sharing the key with a waiting member used `upsert`. In Postgres, `ON CONFLICT DO UPDATE` checks the table's SELECT policy against the new row, and members can only select their own key rows, so the insert failed with an RLS error that the client swallowed. A plain `insert` that treats a duplicate-key error as success fixed it. The rule I took from it: never upsert rows the caller can't select.

### Login Without SMS

Phone numbers are how Indonesian families identify each other, but SMS OTP is expensive and unreliable. Sedompet uses phone number + 6-digit PIN, gated by activation:

- New numbers get a one-month free trial. Owners share 6-character invite codes over WhatsApp, and I can issue single-use activation codes.
- A `register_phone` database function creates the auth account only for an allowed number, and reserves the invitee's seat in the right Dompet in the same transaction.
- Supabase's public sign-up rejected the synthetic login address (there's no mail server behind it), so registration moved into the database, while sign-in still uses Supabase's standard password flow.
- An expired plan makes the Dompet read-only. Nothing is deleted.

### Migration From the Old App

The importer reads the old app's SQLite backup in the browser (the file never leaves the device) and maps accounts, nested categories, transfers, corrections, loans and budgets. IDs are derived from the source rows, so re-running an import never duplicates anything.

---

## What Was Added After Launch

Most of these came from my family's feedback in the first three weeks.

- **Multi-currency and investments.** Foreign-currency pockets under a parent account, and holdings for Indonesian and US stocks, crypto and gold. Prices and exchange rates come from a small Vercel edge function with a CORS allowlist and per-IP rate limit, cached locally.
- **Reminders.** Web Push from a Supabase Edge Function, driven by `pg_cron`: bills due, budgets running out, and a nudge if nobody has recorded anything in 24 hours (daytime only, once a day, and it stops after a week of silence).
- **Receipt scanning on the device.** Tesseract.js OCR in the browser plus a rule-based parser for merchant, date and total. It only pre-fills the form. I chose this over sending receipts to an AI API so photos never leave the phone and it costs nothing per scan.
- **Payroll tax calculator.** Indonesian PPh 21 using the 2024 TER tables, BPJS deductions and the December true-up, with payslip PDF import. I checked it against all ten of my 2026 payslips and it matched each one exactly. Tax data is stored only for that user.
- **Daily backups.** A compressed snapshot per Dompet, encrypted with the Dompet key if E2EE is on, kept for 30 days. Restore works as a diff through the same outbox, after taking a fresh backup first.
- **App lock.** WebAuthn (Face ID, fingerprint) per device, with PIN fallback.
- **Family streaks and badges.** Cooperative only, within a Dompet. There is no leaderboard between families.

---

## Alternatives Considered

| Option | Why not |
| ------ | ------- |
| Share the old app's file-based sync through one cloud folder | Whole-database merges, race conditions, no roles. |
| Firestore as the source of truth | I'd have to rewrite a lot of SQL aggregation (budgets, reports, forecasts) as document queries. Row-level rules on relational data fit Postgres better. |
| A dedicated sync engine such as PowerSync | Good long-term option, but another hosted service for a family-sized dataset. Outbox + realtime pull gives the same local-first behaviour with fewer parts. |
| SMS OTP or email magic links | Cost, delivery problems, and many parents don't use email. |
| Cloud OCR or an LLM for receipts | Per-scan cost, and receipt photos would leave the device. |

---

## Testing

- **Rules are tested where they live.** 19 SQL scenario suites run against a throwaway local Postgres with a stubbed Supabase `auth` schema. They cover every role, private-account isolation, cross-Dompet references, invite abuse, trials and expiry, E2EE key sharing, backups, budget carry-over and push selection. Migrations run twice to prove they are idempotent.
- **Privacy.** Real finance data in seeds and backups stays out of version control.
- **Mobile.** Every sheet is checked at 375 px for horizontal scroll, and form inputs are at least 16 px so iOS doesn't zoom on focus.

---

## Tech Stack

| Layer     | Technology                                                                  |
| --------- | --------------------------------------------------------------------------- |
| Frontend  | React 18, TypeScript, Vite, Tailwind CSS v4                                 |
| Local DB  | SQLite compiled to WebAssembly (sql.js), persisted in IndexedDB             |
| Backend   | Supabase: PostgreSQL, Row-Level Security, PL/pgSQL RPCs, Auth, Realtime, Edge Functions, pg_cron |
| Crypto    | WebCrypto: HKDF, ECDH P-256, AES-GCM; WebAuthn for app lock                 |
| On-device | tesseract.js (receipts), pdf.js (payslips)                                  |
| Hosting   | Vercel (static SPA + one edge function for market prices)                   |

---

## Implementation & Impact

- **Rp 1 billion** recorded across shared family wallets, with balances and budgets exact to the rupiah.
- An offline demo family with two months of data that covers every feature and resets daily. Open it in two tabs as two family members and watch entries sync.
- Things the single-user app couldn't do: roles for children, private pockets, per-member spending, allowance budgets and a family activity feed.
- The forecast combines recurring bills and income with the last 90 days of spending to project month-end and three-month balances.
