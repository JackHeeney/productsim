# Spatial Office Fantasy (Habbo-style)

**Status:** Accepted direction  
**Last updated:** 2026-07-24

## Player feedback

The interview/decision flow feels quiz-like. Desired fantasy: explore an **office building** like Habbo Hotel — floors, hallways, elevators, departments, meeting rooms, outdoor plaza — in **8-bit / HD-2D pixel** style.

## Design response

ProductSim’s work mode becomes a **top-down spatial office sim**:

| Element | Behaviour |
|---|---|
| Floors | Lobby · Product · Engineering · Leadership / meeting level |
| Circulation | Hallways, elevator (floor change), stairs optional later |
| Rooms | Open desks, meeting rooms, kitchen, outdoor plaza exit |
| Teams | Departments clustered by floor; NPCs at desks |
| Interaction | Walk near NPC/door → prompt → open dialogue/decision (HTML overlay) |
| Tools | Slack/mail/analytics remain laptop UI opened from your desk or phone hotkey |

## Why this fits

- Matches HD-2D pixel art bible and Phaser spatial layer (ADR-002 elevated).
- Converts “answer options on a card” into **go find people / rooms**, which feels like the job.
- Still keeps simulation authority in the engine; the map is presentation + discovery affordance.

## MVP spatial slice

1. Lobby + elevator  
2. Product floor (Amira) + Engineering floor (Priya)  
3. One meeting room  
4. Outdoor plaza stub  
5. E-to-interact opens existing decision scenes  

Full Habbo social multiplayer is **out of scope**; single-player exploration only.
