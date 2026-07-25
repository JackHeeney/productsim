import type { ContentPack } from '../../schema'

/** Inbox emails for Harborline / Deskide, keyed by day of arrival. */
export const harborlineEmails: ContentPack['emails'] = [
  {
    id: 'mail_welcome',
    day: 0,
    arriveAtMinutes: 540,
    from: 'Amira Okonkwo <amira@harborline.example>',
    subject: 'Welcome — first week focus',
    body: 'Welcome aboard.\n\nDeskide clinics are drowning in no-show noise. Sales wants SMS v2. I want evidence before roadmap theatre.\n\nToday: read this, say hi in #product, skim the product brief on your desk, then find me on Floor 2.\n\n— Amira',
    priority: 'high',
  },
  {
    id: 'mail_feedback_digest',
    day: 1,
    arriveAtMinutes: 545,
    from: 'Support Digest <noreply@harborline.example>',
    subject: 'Weekly themes: reminders & checkout',
    body: 'Top themes (n=120):\n• 38% mention reminder timing confusion\n• 22% checkout friction on mobile\n• 11% SMS promises from Sales calls\n\nThis is a Fact digest — treat quotes as signal, not roadmap.',
    priority: 'high',
  },
  {
    id: 'mail_support_spike',
    day: 2,
    arriveAtMinutes: 550,
    from: 'Jordan Lee <jordan@harborline.example>',
    subject: 'Spike: reminder copy broken for two clinics',
    body: 'Two lighthouse clinics are filing tickets every hour. Reminder copy says "tomorrow" when it means "today".\n\nRequest: hotfix today if possible. Opinion from Sales: demo polish matters more this week.',
    priority: 'high',
    replyOptions: [
      {
        id: 'mail_sup_ack',
        label: 'Ack — I will triage with Eng and protect a thin fix.',
        tags: ['sought_evidence'],
        xp: 4,
        effectsImmediate: [{ op: 'trust', npc: 'npc_sup', delta: 2 }],
      },
      {
        id: 'mail_sup_later',
        label: 'Park it until after the lighthouse demo.',
        tags: ['empty_agree'],
        xp: 2,
        effectsImmediate: [{ op: 'trust', npc: 'npc_sup', delta: -2 }],
      },
    ],
  },
  {
    id: 'mail_day2_morning',
    day: 1,
    arriveAtMinutes: 540,
    from: 'Amira Okonkwo <amira@harborline.example>',
    subject: 'Day 2 — triangulate, then lock a bet',
    body: 'Morning.\n\nYesterday was orientation. Today is triangulation: Support reality (Jordan is in the plaza), competitor skim, then a priority lock Eng can estimate.\n\nDo not live in #gtm.\n\n— Amira',
    priority: 'high',
  },
]
