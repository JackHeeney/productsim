# Event and Dialogue Schema

**Status:** Draft · machine-readable contracts (not runtime yet)

## Scene

```json
{
  "id": "day1_amira_1on1",
  "type": "meeting",
  "day": 0,
  "block": 2,
  "title": "1:1 with Amira",
  "npcIds": ["npc_pl"],
  "prerequisites": [],
  "learningObjectiveIds": ["lo_listen_context"],
  "nodes": ["d1_a_open"],
  "a11y": { "summary": "Onboarding 1:1 with your Product Lead" }
}
```

## Dialogue turn

```json
{
  "id": "d1_a_open",
  "speaker": "npc_pl",
  "text": "How are you finding Deskide so far?",
  "next": "d1_a_decision",
  "generated": false
}
```

## Decision / option

```json
{
  "id": "d1_a_decision",
  "prompt": "Amira asks where you'll focus first.",
  "options": [
    {
      "id": "opt_evidence",
      "label": "I want evidence on no-shows before roadmap promises.",
      "tags": ["sought_evidence", "principled_pushback"],
      "effectsImmediate": [
        { "op": "trust", "npc": "npc_pl", "delta": 2 },
        { "op": "skill", "skill": "discovery", "delta": 3 }
      ],
      "schedule": [
        { "id": "c_amira_covers", "delayDays": 1, "effects": [{ "op": "flag", "key": "amira_buffers_sales", "value": true }] }
      ]
    }
  ]
}
```

## Evidence artefact

```json
{
  "id": "ev_tickets_noshow",
  "kind": "tickets",
  "quality": 2,
  "summary": "38% of tickets mention reminder timing confusion.",
  "topics": ["checkout", "reminders"]
}
```

## Quest / chain step

```json
{
  "id": "q_day1_onboard",
  "title": "Get oriented",
  "day": 0,
  "learningObjectiveIds": ["lo_listen_context"],
  "steps": [
    {
      "id": "q_day1_s1",
      "kind": "read_email",
      "label": "Read Amira's welcome mail",
      "refId": "mail_welcome",
      "durationMinutes": 8,
      "xp": 6,
      "effects": [{ "op": "evidence", "id": "ev_welcome_context" }]
    },
    {
      "id": "q_day1_s2",
      "kind": "reply_slack",
      "label": "Say hi in #product",
      "refId": "slack_product_intro",
      "requires": ["q_day1_s1"],
      "durationMinutes": 5,
      "xp": 5
    }
  ]
}
```

`kind`: `read_email` | `send_email` | `reply_slack` | `research` | `talk_npc` | `desk_decision`.

## Inbox artefacts

- **Email:** `{ id, from, subject, body, day, arriveAtMinutes?, priority, replyOptions? }`
- **Slack thread:** `{ id, channel, title, messages[], replyOptions? }`
- **Research doc:** `{ id, title, kind, summary, body, evidenceId? }`

## Fields common

`localisationKey`, `caption`, `reducedMotionAlt`, `contentVersion`.
