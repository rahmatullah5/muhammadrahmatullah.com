---
title: "Building a WhatsApp sales CRM for small businesses (UMKM)"
date: "2026-11-14"
updated: "2026-12-29"
excerpt: "I built a CRM for a small team that sells to Indonesian small businesses over WhatsApp, from leads in a Google Sheet to quotes, invoices and demo requests."
tags: ["Full Stack", "React", "PostgreSQL", "TypeScript", "Personal Project"]
---

I sell websites and small business software to UMKM, the micro and small businesses you find everywhere in Indonesia. They answer WhatsApp, not email. My leads were in a shared Google Sheet with one tab per city.

A sheet is fine for one person. With a team, two people can message the same shop, and you can't easily see who has replied or which lead an invoice belongs to. I built a CRM on top of the sheet to fix that. It took about three weeks next to my full-time job, and a small sales team uses it now. It's internal, so there's no public demo.

## Keeping the Google Sheet

I didn't want the people collecting leads to change how they work, so the sheet stayed. The API reads each tab as CSV. If someone edits a lead in the CRM, the change is saved in Postgres and the sheet isn't touched, so any edit can be undone.

There's one weak spot. A lead from the sheet is identified by its tab and row number. If someone renumbers the rows, the history no longer matches.

## Finding duplicate leads

The first scan found 85 groups of duplicates in the sheet.

A new lead is blocked if it has the same phone number, email, Google Maps link, Instagram or TikTok as an existing one, or the same name in the same region. If the name is only similar, or the website matches, the app asks you to confirm.

For the ones already in the sheet, there's a screen to merge them or mark them as different businesses.

## Sending WhatsApp messages

A salesperson picks a template, and it's filled in with the lead's name, where we found them and a package that suits their business. Tapping send opens their own WhatsApp with the text ready.

I decided against the WhatsApp Business API. It costs money per conversation, templates need approval, and sending bulk messages to people who don't know you can get the number banned.

## From sample website to invoice

Part of the pitch is a sample website with the shop's own name and photos. Sales sends the shop a link to a short form, then requests a demo. It shows up on the engineers' board with the details attached.

Quotes and invoices are made in the same app. Their numbers come from a counter in Postgres, so two people can't end up with the same one.

## Who can see what

Salespeople only see leads assigned to them, and engineers only see demo requests. The server checks this on every request.

Passwords are hashed with scrypt. If you try to log in with a username that doesn't exist, the server still runs a hash, so you can't tell from the response time which usernames are real.

## Attendance

Staff clock in and out in the app. If nothing happens for 15 minutes it asks if you're on a break. Opening WhatsApp from a lead counts as activity for 10 minutes, because that's where most of the work happens.

## What it's built with

React, TypeScript and Tailwind in front, Vercel functions and Neon Postgres behind. Your own changes appear straight away, and everyone else gets them within 20 seconds through polling.

I tried Supabase and Upstash for the shared data first. I moved to Neon because it connects directly to the Vercel project and I can manage it from the command line.
