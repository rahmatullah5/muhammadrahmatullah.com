---
title: "Ranks: A Scorer and Shuffler for Casual Padel Sessions"
date: "2026-12-01"
updated: "2026-12-02"
excerpt: "A one-file web app for running casual padel, tennis, badminton and futsal sessions: shuffles players into fair matches, keeps score, ranks everyone with Elo, and shares live results through a short link."
highlight: "1 file"
highlightLabel: "no framework, no build step, no accounts"
tags: ["Frontend", "JavaScript", "Personal Project"]
---

<!-- @format -->

## Metadata

| Field              | Detail                                                         |
| ------------------ | -------------------------------------------------------------- |
| **Project Period** | Dec 2026 – Present                                             |
| **Role**           | Solo engineer (product, design, development)                   |
| **Team**           | Personal project, under [Duonout](https://duonout.com)         |
| **Users**          | Casual groups that play together regularly                     |
| **Status**         | Live at [ranks.duonout.com](https://ranks.duonout.com)         |

---

## Context and Scope

Casual padel sessions with friends tend to start the same way: someone writes names in a phone note, someone else works out who plays with whom so nobody sits out twice in a row, and the scores end up in a group chat nobody can find a week later.

Apps for this usually want everyone to make an account, charge for tournament features, or are built around a social feed. I wanted something one person can open at the court, type names into, and start straight away.

**Ranks** does that. One person runs the session on their phone. Everyone else watches the same scores through a link.

---

## Goals and Non-Goals

### Goals

- From a list of names to the first round in one screen: add players, pick a format, shuffle, start.
- Many ways to shuffle, because groups differ: random, balanced by skill level, by court level, partners fixed or rotating, two teams playing each other.
- Casual scoring. "First to N" or "N games" per sport, set by the group, instead of strict official rules.
- Rankings that carry over between sessions, so there is something to play for next week.
- Results that look good when shared to a group chat or an Instagram story.
- Works in English and Indonesian.

### Non-Goals

- No accounts, no profiles, no social feed, no pricing.
- No official tournament rules or federation rankings.

---

## The Design

### One HTML File

The whole app is a single `index.html` of about 290 KB: vanilla JavaScript, CSS and markup, no framework and no build step. State lives in `localStorage`. Deploying means uploading one file.

The only server code is one 67-line Vercel function for share links.

### Formats

Every format is a small scheduler that returns the next round from the current players, their history and, for some, their results:

| Format | How pairs are made |
| ------ | ------------------ |
| Americano | Rotate so each player partners and faces as many different people as possible. Points are individual. |
| Balanced Americano | Same, but pairs are matched by skill level (1–5) so matches are close. |
| Mexicano | Each round pairs players by their current standing, so it depends on the previous round's results. |
| King of the Court | Winners stay on the top court, losers move down. |
| Level courts | Courts split by skill level, so stronger and newer players each get even games. |
| Team Partner | Pairs stay together all session. They are drawn at random, balanced by level, or entered by the organizer. |
| Team Battle | Two groups. You partner your own team and play the other; team totals decide the winner. |
| Team League / Winner Stays | Football (futsal, mini soccer): round robin with 3/1/0 points and goal difference, or winner stays on. Teams by snake draft or random. |

Every racket format except Team Partner also runs as singles. When there are fewer than four players per court, the spare courts host singles instead of leaving people waiting.

Rounds can be drawn one at a time (the default), planned ahead so the schedule can go into the invite, or run court by court: all courts start together, and each court draws its next match as soon as it finishes, picking the players who have played least and waited longest.

Late arrivals and early leavers are handled by tapping a name: swap, replace, add a new player, or mark someone as gone. Unplayed rounds are redrawn around them.

### Rankings

Rating is Elo. Everyone starts at 1000, and beating stronger players earns more. Both saved matches and Americano-style session games count. Players with equal points share a rank (1, 1, 3), and a tie for first is shown as co-champions instead of being broken arbitrarily.

### Live Share Links

A session can be shared as a link that keeps updating:

- The organizer's phone packs the session (JSON, deflate) and posts it to the share function, which stores it in a private Vercel Blob store under a 6-character ID and returns that ID plus a random key.
- Only `sha256(key)` is stored on the server. Later updates must present the key, which is checked with a constant-time comparison. Anyone with the link can view, but only the organizer's device can change it.
- The organizer's device pushes updates on save (debounced 1.2 s). Viewers poll every 6 seconds while the tab is visible.
- If the API is unreachable, the app falls back to a long link with the whole snapshot in the URL hash, so sharing still works offline.

Invites (date, time, place, format, and the planned rounds) use the same mechanism as fixed snapshots, with a Google Maps link and an `.ics` calendar file.

### Share Images

Results, player cards and invites are drawn on a `<canvas>` at 1080×1350, the portrait size Instagram and WhatsApp show without cropping. Each player gets a card with their rank and a line built from their own session stats: wins, best partner, toughest opponent, biggest margin. Lines are picked deterministically per session and player, so re-opening the card gives the same text, and the picker avoids repeating a line the same player has already seen.

### Two Languages Without Rewriting the UI

The UI is written in English. Indonesian is a dictionary plus a set of regex rules, applied by a `MutationObserver` that translates text nodes as they are rendered. The same `tr()` function handles canvas text, alerts and share messages. The Indonesian copy is deliberately casual, the way people actually talk at the court, because the first, more formal version read as stiff to the people using it.

---

## Alternatives Considered

| Option | Why not |
| ------ | ------- |
| React or Svelte with a build step | The app is mostly form state and rendering lists. A framework would add tooling and bundle size without making the hard parts (schedulers, canvas drawing) easier. |
| Accounts and a real database | Asking a dozen people to sign up at the court is exactly the friction we wanted to remove. One organizer device plus share links covers the use case. |
| WebSockets for live updates | Polling every 6 seconds is fine for a score that changes every few minutes, and it needs no extra service. |
| Storing share data in the URL only | Works, and is still the fallback, but links get long and can't update. |

---

## Tech Stack

| Layer    | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| App      | One HTML file: vanilla JavaScript, CSS, Canvas 2D, Web Audio     |
| Storage  | `localStorage` on the organizer's device                         |
| Sharing  | Vercel serverless function + private Vercel Blob store           |
| Hosting  | Vercel, custom domain                                            |

---

## Implementation & Impact

- A whole session runs from one phone, and nobody else has to install anything or sign up.
- Seven racket formats and two football formats, singles and doubles, across padel, tennis, badminton, table tennis, pickleball, futsal and mini soccer.
- Scores everyone can follow live from their own phone, and rankings that carry over week to week.
