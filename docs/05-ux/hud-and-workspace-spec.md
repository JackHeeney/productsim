# HUD and Workspace Spec

**Status:** Draft  
**Last updated:** 2026-07-24

## Work Mode primary surface

Spatial pixel office (Phaser). Desk tools open as HTML overlays with retro / 8-bit chrome.

## HUD (persistent in Work Mode)

- Day name / index  
- Live clock **HH:MM:SS** (amber after ~16:30)  
- Energy meter  
- Active quest tip (next step)  
- **Inventory** (12 slots): laptop, company phone, sticky notes, snacks/drinks, documents  
- Trust glance (top stakeholders)  
- XP / level  
- Unread badge (email + Slack)  

## Desk access

- **Day 1:** walk to your physical desk (E). Remote Open desk / hotkeys 1–4 are locked.  
- **Day 2:** company laptop unlocks in Inventory — open desk from anywhere.  
- **Day 3:** company phone unlocks — same remote desk access for email / Slack.  

## Desk Workspace (opened from your desk, Inventory devices, or hotkeys 1–4 once unlocked)

| Tab | Purpose |
|---|---|
| Tasks | Prioritised quest steps + calendar beats |
| Email | Read / reply / archive authored mail |
| Slack | Channels + DMs; authored reply options |
| Research | Competition, user feedback, analytics snippets |

Tools never accept free-text that mutates sim state — only authored buttons/options.

## Layout (desktop)

```
+---------------------------+--------+
| Pixel office (walk / E)   | HUD    |
| Desk overlay when open    | sidebar|
+---------------------------+--------+
| Reward toasts (queued)             |
+------------------------------------+
```

## Constraints

- Hit targets ≥44px  
- Pixel chrome must not clip text  
- Notifications: max 3 visible; queue rest; priority not colour-only  
- Distinguish **Fact** / **Opinion** / **Request** / **System** chips  
- Clock pauses while desk / dialogue is open  

## Narrow fallback

Desk tabs as bottom rail; one panel at a time; HUD compresses.
