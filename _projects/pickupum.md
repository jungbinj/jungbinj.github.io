---
order: 7
chapter: own
short: PickUpUM
title: PickUpUM, a platform for pickup basketball
summary: An application for organizing and joining pickup basketball games at University of Michigan recreation centers.
when: November 2026, in progress
made: "2026-11"
team_size: 1
number: 5 ratings
finding: combined into one player score from 1 to 100
ref: Overall
formula: "=SCORE(shooting, handles, passing, iq, chemistry)"
who: Me
tools: [Swift, Xcode, JavaScript]
skills: [Software design]
chart: court
---

Pickup basketball presents a coordination problem: players cannot know in advance how many others will attend. PickUpUM allows one player to host a game and others to view and join it beforehand.

{% include figure.html chart="court" caption="Games can be 1v1, 3v3 or 5v5." %}

## How it works

- **Host or join.** One tab to host a game, one to browse the games others have posted.
- **Alerts.** Hosts are notified when a player joins. Players are notified when a game is posted at their preferred court.
- **Player ratings.** Teammates rate shooting, handles, passing, game sense and chemistry, which combine into one score from 1 to 100.

## Building it

I am starting with the iOS version in Swift, along with a website version in HTML, CSS and JavaScript. It covers basketball only for now, to keep the initial scope manageable.
