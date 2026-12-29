---
title: "Ranks, a padel score keeper in a single HTML file"
date: "2026-12-01"
updated: "2026-12-29"
excerpt: "I wrote a small web app for casual padel, tennis, badminton and futsal. It shuffles players, keeps score and shares live results by link. No accounts needed."
tags: ["Frontend", "JavaScript", "Personal Project"]
---

When my friends and I play padel, someone writes the names in a phone note and someone else works out who plays with whom. The scores go into a group chat, and a week later nobody can find them.

The apps I found for this usually want everyone to make an account, or charge for the tournament features. I wanted to open something at the court, type in the names and start. So I made [Ranks](https://ranks.duonout.com). One person runs the session on their phone, and everyone else follows the scores through a link.

## Everything is in index.html

The app is one HTML file of about 290 KB, written in plain JavaScript and CSS. There's no framework and no build step. Sessions are saved in `localStorage`, and deploying means uploading the file.

I left React out because most of the app is forms and lists. The harder parts are working out the pairs and drawing the share images, and a framework wouldn't have helped with those.

## Shuffling players for padel

Groups play in different ways, so there are several formats:

- **Americano:** partners and opponents rotate as much as possible, and points are individual. There's also a balanced version that uses skill levels from 1 to 5.
- **Mexicano:** each round is paired using the current standings.
- **King of the Court:** winners stay on the top court and losers move down.
- **Level courts:** courts are split by skill level.
- **Team Partner:** you keep the same partner all session.
- **Team Battle:** two groups play each other and the team totals decide it.

For futsal and mini soccer there's a round robin league and a winner-stays-on format.

People arrive late and leave early, so you can tap a name to swap or remove a player. The rounds that haven't been played yet are drawn again.

## Rankings between sessions

Ranks uses Elo. Everyone starts at 1000, and you earn more for beating someone stronger. If two players finish first on the same points, they're both champions.

## Sharing live scores without accounts

When the organizer shares a session, their phone sends it to a small Vercel function, which stores it and returns a 6-character ID and a secret key. Anyone with the link can watch, but updates need the key. The server only keeps a SHA-256 hash of it.

Viewers fetch the scores every 6 seconds while the page is open. A padel score changes every few minutes, so I didn't need WebSockets.

If the server can't be reached, the app puts the whole session into the link. Those links are long and don't update, but they still work.

## English and Indonesian

The interface is written in English and translated on the page with a dictionary and some regex rules. The Indonesian text is casual on purpose. My first version was more formal, and it felt stiff to the people using it.

Ranks also covers tennis, badminton, table tennis and pickleball. It's free at [ranks.duonout.com](https://ranks.duonout.com).
