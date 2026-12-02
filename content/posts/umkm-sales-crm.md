---
title: "Sales CRM for Selling to Small Businesses Over WhatsApp"
date: "2026-11-14"
updated: "2026-12-02"
excerpt: "An internal CRM for a small team selling websites and software to Indonesian small businesses (UMKM): WhatsApp outreach from a lead sheet, duplicate detection, deals, quotes and invoices, demo handoff to engineers, and attendance."
highlight: "Sheet → invoice"
highlightLabel: "one tool from first WhatsApp to paid invoice"
tags: ["Full Stack", "React", "PostgreSQL", "TypeScript", "Personal Project"]
---

<!-- @format -->

## Metadata

| Field              | Detail                                                        |
| ------------------ | ------------------------------------------------------------- |
| **Project Period** | Nov 2026 – Present                                            |
| **Role**           | Solo engineer (product, design, development)                  |
| **Team**           | Personal project, used by a small sales team                  |
| **Users**          | Owner, admins, sales staff and engineers                      |
| **Status**         | In use. Internal, login only.                                 |

---

## Context and Scope

I sell websites and small business software (point of sale, booking, budgeting, inventory) to UMKM, Indonesia's micro and small businesses. These businesses answer WhatsApp, not email. The lead list lives in a shared Google Sheet, one tab per city.

A sheet works for one person. With a team it can't stop two people messaging the same shop, show who has replied, or connect a lead to its quote, invoice and the hours spent on it.

This CRM sits on top of the sheet. Leads still come in from the sheet, a CSV, a public form or manual entry. Everything after that, from the first message to the paid invoice, happens in one place.

---

## Goals and Non-Goals

### Goals

- Keep the Google Sheet as an input, so people who collect leads don't have to change how they work.
- One-tap WhatsApp outreach with templates that fill in the lead's name, area, source and a suggested package.
- Catch duplicates before two people contact the same business.
- Roles: owner, admin, sales (only sees leads assigned to them), engineer (only sees demo requests).
- Track the whole sale: lead status, deal stage, tasks, quotes, invoices, customers.
- Give the owner a view of the team: targets, attendance, hours and pay.

### Non-Goals

- No WhatsApp Business API. Messages open in the salesperson's own WhatsApp with the text filled in. It costs nothing and doesn't risk the number getting flagged for bulk sending.
- No self-signup. The owner creates accounts.
- No email marketing.

---

## The Design

### Architecture

```
Google Sheet (CSV per tab) ──┐
CSV import / public form ────┤
                             ▼
React SPA ◀──▶ Vercel functions ◀──▶ Neon Postgres
 optimistic     auth, roles,         leads, state, deals,
 writes +       dedupe, sheet        docs, shifts, briefs
 20 s polling   fetch
```

The frontend is React, TypeScript, Vite and Tailwind. The backend is a set of Vercel serverless functions over Neon Postgres. Shared pipeline state goes through two database functions, `crm_get` and `crm_apply`. The client sends a list of small operations (status change, assign, note, merge) and gets the new state back. Writes show up immediately on the sender's screen, and other people see them on the next poll, every 20 seconds.

### The Sheet Stays the Source for Raw Leads

The API reads each sheet tab live as CSV and maps it to a region. Edits made in the CRM are stored as overrides in Postgres, so the sheet is never written to and every edit can be reverted. Manual, imported and form leads live only in Postgres.

One thing this design depends on: a sheet lead's ID is its tab plus its row number column, so renumbering rows in the sheet breaks the link to its history.

### Duplicate Detection

The first scan of the sheet found 85 groups of duplicates, so this had to be built early. Each lead is reduced to identity keys, stored with a unique index:

- **Hard matches** block the save: same WhatsApp or phone number (normalised), email, Google Maps link, Instagram or TikTok handle, or same name in the same region.
- **Soft matches** ask for confirmation: a similar name, or the same website.

For duplicates already in the sheet, a review screen lists the groups. The team can merge them (extra rows are hidden in the CRM, the sheet is untouched) or mark them as not duplicates. Both decisions are stored and can be undone.

### Outreach

Templates are written in the company's voice and are ordered by sales step: first contact, asking for materials, sending a sample, offering a package. Variables cover the lead's name and greeting (Kak, Pak or Bu), where we found them, and the package that fits their business type and size. The salesperson picks a template, checks the text and taps send, which opens WhatsApp with the message ready.

Statuses follow what actually happens on WhatsApp: new, needs review (the data looks wrong), not a fit, contacted, replied, interested, demo, deal, not interested, wrong number. Funnel charts count the furthest stage each lead reached.

### Website Samples and Demo Handoff

A sample site with the business's own name and photos is part of the pitch, so the CRM handles the handoff:

- Sales sends the lead a private link to a short form (or collects the same details over WhatsApp). Photos are compressed in the browser and stored up to 3 MB each.
- Sales then requests a demo. It appears on the engineers' board with the brief attached, and moves through requested, building, ready and done.
- Engineers only see leads with a demo assigned to them. One revision per demo is enforced on the server.

### Deals, Quotes and Invoices

Deals move through stages to Closed Won or Closed Lost. Quotes and invoices are numbered per year (`INV/2026/0001`) from a counter in Postgres, so two people can't get the same number. A pricing calculator works from a rate card that only managers can edit.

### Accounts and Security

- Passwords are hashed with scrypt. Sessions are random tokens stored in the database and sent in an `HttpOnly`, `SameSite=Lax` cookie.
- A login for an unknown user still runs a dummy scrypt hash, so response time doesn't reveal which usernames exist.
- Every role rule is checked on the server. A salesperson's API calls only ever return their assigned leads.
- The public lead form has a hidden honeypot field, a minimum fill time, and per-IP and daily limits.

### Attendance and Pay

Staff clock in and out in the app. If the app sees no activity for a set time (15 minutes by default), it asks whether the person is on a break. Opening WhatsApp from a lead counts as activity for 10 minutes, since the work happens outside the tab. Breaks the owner hasn't approved are left out of paid hours. A shift that goes quiet for three hours is closed automatically at the last activity. Hourly rates have an effective-from month, so a raise doesn't rewrite past payroll.

---

## Alternatives Considered

| Option | Why not |
| ------ | ------- |
| An off-the-shelf CRM | Usually built around email, priced per seat, and wouldn't keep the Google Sheet as the input or handle the demo handoff to engineers. |
| Keep everything in Google Sheets | No roles, no protection against double contact, and formulas got fragile as more people edited. |
| WhatsApp Business API | Paid per conversation, needs template approval, and bulk sending to cold leads risks a ban. |
| Supabase or Upstash for shared state | Tried both. Neon connected straight to the Vercel project and could be managed fully from the CLI, which made changes faster to ship. |

---

## Tech Stack

| Layer     | Technology                                                      |
| --------- | --------------------------------------------------------------- |
| Frontend  | React, TypeScript, Vite, Tailwind CSS v4                        |
| Backend   | Vercel serverless functions (TypeScript)                        |
| Database  | Neon Postgres, PL/pgSQL functions for state changes             |
| Data      | Google Sheets CSV export; all 514 Indonesian cities and regencies for location filters |
| Auth      | scrypt, database sessions, HttpOnly cookies                     |

---

## Implementation & Impact

- One tool from the lead sheet to a paid invoice: outreach, deals, quotes, invoices, demos and attendance.
- Duplicate contacts are blocked at entry, and the 85 duplicate groups already in the sheet can be cleaned up without editing it.
- Sales, engineers and the owner each see only what their role needs, enforced on the server.
- Built in about three weeks alongside my full-time job.
