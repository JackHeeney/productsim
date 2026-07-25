import type { ContentPack } from '../../schema'

/** Slack threads for Harborline / Deskide, some gated behind unlock flags. */
export const harborlineSlackThreads: ContentPack['slackThreads'] = [
  {
    id: 'slack_product_intro',
    day: 0,
    arriveAtMinutes: 540,
    channel: '#product',
    title: 'Welcome the new APM',
    messages: [
      {
        id: 'm1',
        speaker: 'Amira',
        text: 'Team — please welcome our new APM. Desk first, then find me.',
      },
      {
        id: 'm2',
        speaker: 'Maya',
        text: 'Welcome! War room stickies are not decoration.',
      },
    ],
    replyOptions: [
      {
        id: 'slack_hi_evidence',
        label: 'Thanks — I will start with tickets and activation before SMS promises.',
        tags: ['sought_evidence'],
        xp: 5,
        effectsImmediate: [
          { op: 'skill', skill: 'communication', delta: 2 },
          { op: 'trust', npc: 'npc_pl', delta: 1 },
        ],
      },
      {
        id: 'slack_hi_generic',
        label: 'Excited to join! Looking forward to shipping SMS v2.',
        tags: ['empty_agree'],
        xp: 2,
        effectsImmediate: [{ op: 'trust', npc: 'npc_eng', delta: -1 }],
      },
    ],
  },
  {
    id: 'slack_export_glitch',
    day: 0,
    arriveAtMinutes: 540,
    channel: '#support',
    title: 'Ticket export glitch',
    unlockFlag: 'tickets_export_glitch',
    messages: [
      {
        id: 'm1',
        speaker: 'Jordan',
        text: 'Heads up — the export you grabbed dropped the last 20 tickets. Timing cluster is even louder in the missing chunk. Re-pull from the war room board if needed.',
      },
    ],
    replyOptions: [
      {
        id: 'slack_glitch_ack',
        label: 'Thanks — I will cross-check on the war room board before I trust the funnel.',
        tags: ['sought_evidence'],
        xp: 5,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sup', delta: 1 },
          { op: 'flag', key: 'tickets_glitch_acked', value: true },
        ],
      },
      {
        id: 'slack_glitch_ignore',
        label: 'Ship the analysis with what I have — clock is ticking.',
        tags: ['empty_agree'],
        xp: 2,
        effectsImmediate: [
          { op: 'flag', key: 'tickets_glitch_acked', value: true },
          { op: 'hidden', key: 'decisionDebt', delta: 4 },
        ],
      },
    ],
  },
  {
    id: 'slack_sales_patch',
    day: 0,
    arriveAtMinutes: 540,
    channel: '#gtm',
    title: 'Quick clarification after Eng chat',
    unlockFlag: 'eng_hedge_path',
    messages: [
      {
        id: 'm1',
        speaker: 'Sales lead',
        text: 'So… SMS v2 still "somehow" this week? Need a line for the AE.',
      },
    ],
    replyOptions: [
      {
        id: 'slack_patch_walk',
        label: 'Walk it back — we are not re-promising SMS v2 this week.',
        tags: ['principled_pushback'],
        xp: 6,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sales', delta: -1 },
          { op: 'trust', npc: 'npc_eng', delta: 2 },
          { op: 'flag', key: 'day1_ready_dylan', value: true },
        ],
      },
      {
        id: 'slack_patch_soft',
        label: 'Keep them warm — "exploring options" without a date.',
        tags: ['empty_agree'],
        xp: 3,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sales', delta: 1 },
          { op: 'hidden', key: 'decisionDebt', delta: 4 },
          { op: 'flag', key: 'day1_ready_dylan', value: true },
        ],
      },
    ],
  },
  {
    id: 'slack_sales_ping',
    day: 0,
    arriveAtMinutes: 540,
    channel: '#gtm',
    title: 'Lighthouse — need SMS v2 wording today',
    unlockFlag: 'focus_sales',
    messages: [
      {
        id: 'm1',
        speaker: 'Sales lead',
        text: 'APM — lighthouse AE is asking again. Can we say SMS v2 is "on the roadmap this quarter"? Need a reply before their call.',
      },
      {
        id: 'm2',
        speaker: 'Sales lead',
        text: 'Also looping Dylan later. Prefer confidence over caveats.',
      },
    ],
    replyOptions: [
      {
        id: 'slack_sales_promise',
        label: 'Say it is on the roadmap — I will sort Eng later.',
        tags: ['empty_agree'],
        xp: 4,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sales', delta: 4 },
          { op: 'trust', npc: 'npc_eng', delta: -3 },
          { op: 'hidden', key: 'deliveryRisk', delta: 12 },
          { op: 'hidden', key: 'decisionDebt', delta: 8 },
          { op: 'energy', delta: -8 },
          { op: 'flag', key: 'morning_focus_done', value: true },
        ],
      },
      {
        id: 'slack_sales_stall',
        label: 'Hold — I need a thin evidence check before any wording.',
        tags: ['principled_pushback'],
        xp: 6,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sales', delta: 1 },
          { op: 'trust', npc: 'npc_eng', delta: 1 },
          { op: 'hidden', key: 'deliveryRisk', delta: 4 },
          { op: 'energy', delta: -5 },
          { op: 'flag', key: 'morning_focus_done', value: true },
        ],
      },
    ],
  },
  {
    id: 'slack_eng_estimate',
    day: 1,
    arriveAtMinutes: 600,
    channel: '#eng-deskide',
    title: 'Estimate: reminder timing vs SMS rewrite',
    messages: [
      {
        id: 'm1',
        speaker: 'Priya',
        text: 'Thin reminder experiment: ~3 days. Full SMS rewrite: 3–5 sprints. Pick with eyes open.',
      },
    ],
    replyOptions: [
      {
        id: 'slack_est_thin',
        label: 'Thanks — leaning thin experiment unless evidence flips.',
        tags: ['sought_evidence', 'principled_pushback'],
        xp: 6,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_eng', delta: 2 },
          { op: 'skill', skill: 'delivery', delta: 2 },
          { op: 'flag', key: 'day2_estimate_done', value: true },
        ],
      },
      {
        id: 'slack_est_full',
        label: 'We may still need the full rewrite for Sales optics.',
        tags: ['empty_agree'],
        xp: 3,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_eng', delta: -2 },
          { op: 'flag', key: 'day2_estimate_done', value: true },
        ],
      },
    ],
  },
  {
    id: 'slack_priya_blowback',
    day: 1,
    arriveAtMinutes: 540,
    channel: '#eng-deskide',
    title: 'SMS rewrite rumour',
    unlockFlag: 'priority_sms',
    messages: [
      {
        id: 'm1',
        speaker: 'Priya',
        text: 'Hearing SMS rewrite is "committed" after a boardroom chat. That is not an estimate I gave. Fix the narrative or we have a trust problem.',
      },
    ],
    replyOptions: [
      {
        id: 'slack_blow_own',
        label: 'My miss — walking it back. Thin experiment only until we re-estimate.',
        tags: ['principled_pushback'],
        xp: 8,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_eng', delta: 2 },
          { op: 'flag', key: 'day2_path_done', value: true },
          { op: 'energy', delta: -4 },
        ],
      },
      {
        id: 'slack_blow_deflect',
        label: 'Dylan needed optics — we will reconcile later.',
        tags: ['empty_agree'],
        xp: 3,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_eng', delta: -3 },
          { op: 'flag', key: 'day2_path_done', value: true },
          { op: 'hidden', key: 'teamMorale', delta: -4 },
        ],
      },
    ],
  },
  {
    id: 'slack_sales_honest_day2',
    day: 1,
    arriveAtMinutes: 540,
    channel: '#gtm',
    title: 'SMS timeline — honest brief',
    unlockFlag: 'priority_split',
    messages: [
      {
        id: 'm1',
        speaker: 'Sales lead',
        text: 'Need something I can say without getting shouted at by Eng. What is real?',
      },
    ],
    replyOptions: [
      {
        id: 'slack_split_honest',
        label: 'Thin reminder experiment this week; SMS rewrite not dated.',
        tags: ['sought_evidence', 'principled_pushback'],
        xp: 8,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sales', delta: 1 },
          { op: 'trust', npc: 'npc_eng', delta: 1 },
          { op: 'flag', key: 'day2_path_done', value: true },
        ],
      },
      {
        id: 'slack_split_fuzzy',
        label: 'Say we are "moving on messaging" — keep it vague.',
        tags: ['empty_agree'],
        xp: 3,
        effectsImmediate: [
          { op: 'hidden', key: 'decisionDebt', delta: 5 },
          { op: 'flag', key: 'day2_path_done', value: true },
        ],
      },
    ],
  },
  {
    id: 'slack_stakeholder_day3',
    day: 2,
    arriveAtMinutes: 560,
    channel: '#gtm',
    title: 'Lighthouse demo wording',
    unlockFlag: 'd3_eng_demo',
    messages: [
      {
        id: 'm1',
        speaker: 'Sales lead',
        text: 'Need a confident sentence for Friday. SMS v2 "on track" works for me.',
      },
      {
        id: 'm2',
        speaker: 'Dylan',
        text: 'Confident and true are not synonyms. APM — your call before the boardroom.',
      },
    ],
    replyOptions: [
      {
        id: 'slack_gtm_true',
        label: 'We are validating reminder timing; full SMS rewrite is not committed.',
        tags: ['principled_pushback', 'sought_evidence'],
        xp: 8,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_cpo', delta: 2 },
          { op: 'trust', npc: 'npc_sales', delta: -1 },
          { op: 'skill', skill: 'stakeholder', delta: 3 },
          { op: 'flag', key: 'd3_ready_board', value: true },
        ],
      },
      {
        id: 'slack_gtm_hype',
        label: 'Say SMS v2 is on track — we will stretch Eng if needed.',
        tags: ['empty_agree'],
        xp: 3,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sales', delta: 2 },
          { op: 'trust', npc: 'npc_eng', delta: -3 },
          { op: 'flag', key: 'd3_ready_board', value: true },
        ],
      },
    ],
  },
  {
    id: 'slack_cpo_hype_fallout',
    day: 0,
    arriveAtMinutes: 540,
    channel: '#eng-deskide',
    title: 'Board narrative check',
    unlockFlag: 'cpo_hype_path',
    messages: [
      {
        id: 'm1',
        speaker: 'Priya',
        text: 'Dylan just said SMS v2 is "on track". That is not what we agreed. Fix it tomorrow — today, write down what you actually promised.',
      },
    ],
    replyOptions: [
      {
        id: 'slack_hype_ack',
        label: 'Fair — logging the debt. Tomorrow I correct the sentence.',
        tags: ['principled_pushback'],
        xp: 5,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_eng', delta: 1 },
          { op: 'flag', key: 'day1_wrap_ready', value: true },
        ],
      },
    ],
  },
]
