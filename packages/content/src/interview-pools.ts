import type { ContentPack } from './schema'

type IndustryId = ContentPack['industryId']

type InterviewQuestion = {
  id: string
  sceneTitle: string
  body: string
  a11ySummary: string
  prompt: string
  options: ContentPack['decisions'][number]['options']
}

function mulberry32(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function pickOne<T>(rng: () => number, items: T[]): T {
  return items[Math.floor(rng() * items.length) % items.length]!
}

const sharedGoodEvidence = {
  tags: ['sought_evidence', 'principled_pushback'] as string[],
  durationMinutes: 25,
  xp: 18,
}

const sharedEmptyAgree = {
  tags: ['empty_agree'] as string[],
  durationMinutes: 15,
  xp: 6,
}

const sharedFramework = {
  tags: ['framework_flex'] as string[],
  durationMinutes: 20,
  xp: 8,
}

const b2bPl: InterviewQuestion[] = [
  {
    id: 'b2b_pl_noshow',
    sceneTitle: 'Amira — Product Lead interview',
    body: 'Amira studies you calmly. "Deskide clinics keep missing no-show patterns. Sales wants SMS reminders blasted this quarter. Where would you start?"',
    a11ySummary: 'Product Lead interview about reminders and clinic no-shows.',
    prompt: 'Where do you start?',
    options: [
      {
        id: 'pl_evidence',
        label: 'Pull tickets and activation data before promising roadmap space.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_pl', delta: 3 },
          { op: 'respect', npc: 'npc_pl', delta: 2 },
          { op: 'skill', skill: 'discovery', delta: 4 },
        ],
        interviewDelta: { productJudgment: 2, riskAwareness: 1, signalClarity: 1 },
      },
      {
        id: 'pl_agree_sales',
        label: 'Agree SMS blasts sound right and move on.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_pl', delta: -1 },
          { op: 'respect', npc: 'npc_pl', delta: -2 },
        ],
        interviewDelta: { productJudgment: -1, stakeholderEmpathy: 1 },
      },
      {
        id: 'pl_framework',
        label: 'Name-drop RICE and ask which framework she prefers.',
        ...sharedFramework,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_pl', delta: 0 },
          { op: 'respect', npc: 'npc_pl', delta: -1 },
        ],
        interviewDelta: { signalClarity: -1, productJudgment: 0 },
      },
    ],
  },
  {
    id: 'b2b_pl_enterprise',
    sceneTitle: 'Amira — Product Lead interview',
    body: 'Amira flips a sticky note. "One lighthouse clinic wants a custom onboarding flow by Friday. Engineering says two sprints. How do you respond in the room?"',
    a11ySummary: 'Product Lead interview on a custom enterprise ask versus capacity.',
    prompt: 'How do you handle the lighthouse ask?',
    options: [
      {
        id: 'pl_scope_thin',
        label: 'Propose a thin configurable path and park custom code until we see usage.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_pl', delta: 3 },
          { op: 'skill', skill: 'prioritisation', delta: 4 },
        ],
        interviewDelta: { productJudgment: 2, executionSense: 1 },
      },
      {
        id: 'pl_say_yes',
        label: 'Say yes to the custom flow and figure capacity later.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_pl', delta: -2 },
          { op: 'hidden', key: 'deliveryRisk', delta: 8 },
        ],
        interviewDelta: { productJudgment: -1, stakeholderEmpathy: 1 },
      },
      {
        id: 'pl_hard_no',
        label: 'Hard no — enterprise specials are banned, full stop.',
        tags: ['principled_pushback'],
        durationMinutes: 20,
        xp: 10,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_pl', delta: 1 },
          { op: 'trust', npc: 'npc_sales', delta: -2 },
        ],
        interviewDelta: { riskAwareness: 1, stakeholderEmpathy: -1 },
      },
    ],
  },
  {
    id: 'b2b_pl_metrics',
    sceneTitle: 'Amira — Product Lead interview',
    body: 'Amira asks: "Activation looks flat. Support says booking friction. Sales says pricing. Which signal do you trust first, and why?"',
    a11ySummary: 'Product Lead interview on conflicting activation signals.',
    prompt: 'Which signal do you trust first?',
    options: [
      {
        id: 'pl_triangulate',
        label: 'Triangulate: sample tickets, watch three bookings, then challenge Sales anecdotes.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'discovery', delta: 5 },
          { op: 'trust', npc: 'npc_pl', delta: 2 },
        ],
        interviewDelta: { signalClarity: 2, productJudgment: 1 },
      },
      {
        id: 'pl_sales_story',
        label: 'Lean on Sales stories — they are closest to the deal.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'trust', npc: 'npc_sales', delta: 2 }],
        interviewDelta: { signalClarity: -1, stakeholderEmpathy: 1 },
      },
      {
        id: 'pl_dashboard_only',
        label: 'Trust the dashboard alone; qualitative noise wastes time.',
        tags: ['framework_flex'],
        durationMinutes: 18,
        xp: 8,
        effectsImmediate: [{ op: 'respect', npc: 'npc_sup', delta: -1 }],
        interviewDelta: { productJudgment: 0, riskAwareness: -1 },
      },
    ],
  },
  {
    id: 'b2b_pl_roadmap',
    sceneTitle: 'Amira — Product Lead interview',
    body: '"Your first week," Amira says. "Do you ship a visible win, map the system, or rebuild the roadmap deck for leadership?"',
    a11ySummary: 'Product Lead interview on first-week priorities.',
    prompt: 'How do you spend week one?',
    options: [
      {
        id: 'pl_map_system',
        label: 'Map users, constraints, and decision debt before a flashy win.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'discovery', delta: 4 },
          { op: 'trust', npc: 'npc_pl', delta: 3 },
        ],
        interviewDelta: { productJudgment: 2, riskAwareness: 1 },
      },
      {
        id: 'pl_visible_win',
        label: 'Ship a small visible win so people trust the new PM.',
        durationMinutes: 22,
        xp: 12,
        tags: ['sought_evidence'],
        effectsImmediate: [
          { op: 'skill', skill: 'delivery', delta: 2 },
          { op: 'trust', npc: 'npc_pl', delta: 1 },
        ],
        interviewDelta: { executionSense: 1, signalClarity: 1 },
      },
      {
        id: 'pl_deck',
        label: 'Rebuild the roadmap deck — leadership visibility matters most.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'hidden', key: 'politicalCapital', delta: 3 }],
        interviewDelta: { stakeholderEmpathy: 1, productJudgment: -1 },
      },
    ],
  },
]

const b2bCpo: InterviewQuestion[] = [
  {
    id: 'b2b_cpo_integrity',
    sceneTitle: 'Dylan — CPO interview',
    body: 'Dylan leans forward. "The board loves lighthouse logos. Would you slip an unscoped SMS promise into the narrative if it helped the round?"',
    a11ySummary: 'CPO interview on board narrative versus delivery integrity.',
    prompt: 'How do you answer Dylan?',
    options: [
      {
        id: 'cpo_honest',
        label: 'I would not invent certainty. I would frame a thin experiment with eng capacity.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_cpo', delta: 2 },
          { op: 'respect', npc: 'npc_cpo', delta: 3 },
          { op: 'skill', skill: 'stakeholder', delta: 3 },
        ],
        interviewDelta: { riskAwareness: 2, executionSense: 1, signalClarity: 1 },
      },
      {
        id: 'cpo_play_along',
        label: 'If the logo matters, I would keep the promise and figure it out later.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_cpo', delta: 3 },
          { op: 'respect', npc: 'npc_cpo', delta: -2 },
          { op: 'hidden', key: 'decisionDebt', delta: 10 },
        ],
        interviewDelta: { executionSense: -1, stakeholderEmpathy: 1 },
      },
    ],
  },
  {
    id: 'b2b_cpo_tradeoff',
    sceneTitle: 'Dylan — CPO interview',
    body: 'Dylan: "Support wants reliability. Sales wants features. You only get one narrative this quarter. Pick."',
    a11ySummary: 'CPO interview forcing a reliability versus features trade-off.',
    prompt: 'Which narrative do you defend?',
    options: [
      {
        id: 'cpo_reliability',
        label: 'Reliability first — features on a shaky base burn trust twice.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_eng', delta: 2 },
          { op: 'skill', skill: 'prioritisation', delta: 3 },
        ],
        interviewDelta: { productJudgment: 2, riskAwareness: 1 },
      },
      {
        id: 'cpo_features',
        label: 'Features — the board buys growth stories, not uptime charts.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sales', delta: 2 },
          { op: 'hidden', key: 'techDebt', delta: 6 },
        ],
        interviewDelta: { stakeholderEmpathy: 1, riskAwareness: -1 },
      },
      {
        id: 'cpo_both',
        label: 'Promise both and sequence quietly.',
        tags: ['empty_agree'],
        durationMinutes: 18,
        xp: 6,
        effectsImmediate: [{ op: 'hidden', key: 'decisionDebt', delta: 8 }],
        interviewDelta: { signalClarity: -2 },
      },
    ],
  },
  {
    id: 'b2b_cpo_miss',
    sceneTitle: 'Dylan — CPO interview',
    body: '"A launch slips by two weeks," Dylan says. "What do you tell the board without torching the team?"',
    a11ySummary: 'CPO interview on communicating a slipped launch.',
    prompt: 'How do you communicate the slip?',
    options: [
      {
        id: 'cpo_clear_miss',
        label: 'Own the miss, show the new date with risks, and what we cut to protect quality.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_cpo', delta: 2 },
          { op: 'skill', skill: 'communication', delta: 4 },
        ],
        interviewDelta: { signalClarity: 2, riskAwareness: 1 },
      },
      {
        id: 'cpo_soft_spin',
        label: 'Soft-spin it as intentional learning; keep the original date in the deck.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_cpo', delta: -2 },
          { op: 'hidden', key: 'decisionDebt', delta: 6 },
        ],
        interviewDelta: { riskAwareness: -1, stakeholderEmpathy: 0 },
      },
    ],
  },
  {
    id: 'b2b_cpo_pm_sense',
    sceneTitle: 'Dylan — CPO interview',
    body: 'Dylan closes his notebook. "In one sentence: what is a PM\'s job when Sales, Eng, and Design disagree?"',
    a11ySummary: 'CPO interview on the PM role in cross-functional conflict.',
    prompt: 'Your one sentence?',
    options: [
      {
        id: 'cpo_decide_with_evidence',
        label: 'Make the smallest reversible decision that protects users and capacity.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_cpo', delta: 3 },
          { op: 'skill', skill: 'stakeholder', delta: 3 },
        ],
        interviewDelta: { productJudgment: 2, executionSense: 1 },
      },
      {
        id: 'cpo_consensus',
        label: 'Keep everyone happy until consensus appears.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'hidden', key: 'decisionDebt', delta: 5 }],
        interviewDelta: { stakeholderEmpathy: 1, productJudgment: -1 },
      },
    ],
  },
]

const conPl: InterviewQuestion[] = [
  {
    id: 'con_pl_retention',
    sceneTitle: 'Amira — Product Lead interview',
    body: 'Amira opens Habit companion charts. "Day-7 retention dipped after the streak redesign. Growth wants push spam. Where do you start?"',
    a11ySummary: 'Consumer Product Lead interview on retention and push notifications.',
    prompt: 'Where do you start?',
    options: [
      {
        id: 'pl_con_funnel',
        label: 'Segment the dip, watch five sessions, then test a gentler nudge — not a blast.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'discovery', delta: 4 },
          { op: 'trust', npc: 'npc_pl', delta: 3 },
        ],
        interviewDelta: { productJudgment: 2, signalClarity: 1 },
      },
      {
        id: 'pl_con_push',
        label: 'Approve Growth\'s push campaign — volume fixes retention.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_pl', delta: -1 },
          { op: 'hidden', key: 'customerHappiness', delta: -6 },
        ],
        interviewDelta: { productJudgment: -1, executionSense: 1 },
      },
      {
        id: 'pl_con_revert',
        label: 'Revert the streak redesign immediately without learning why.',
        tags: ['framework_flex'],
        durationMinutes: 15,
        xp: 8,
        effectsImmediate: [{ op: 'respect', npc: 'npc_des', delta: -2 }],
        interviewDelta: { riskAwareness: 0, signalClarity: -1 },
      },
    ],
  },
  {
    id: 'con_pl_onboarding',
    sceneTitle: 'Amira — Product Lead interview',
    body: '"Onboarding is six screens long," Amira says. "Activation is soft. Do you cut screens, add education, or instrument first?"',
    a11ySummary: 'Consumer interview on onboarding length versus instrumentation.',
    prompt: 'What is your first move?',
    options: [
      {
        id: 'pl_con_instrument',
        label: 'Instrument drop-offs first so cuts are evidence-led.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'discovery', delta: 5 },
          { op: 'evidence', id: 'ev_onboarding_funnel' },
        ],
        interviewDelta: { signalClarity: 2, productJudgment: 1 },
      },
      {
        id: 'pl_con_cut',
        label: 'Slash to three screens tonight — ship the gut feel.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'skill', skill: 'delivery', delta: 1 }],
        interviewDelta: { executionSense: 1, riskAwareness: -1 },
      },
      {
        id: 'pl_con_educate',
        label: 'Add a tutorial carousel explaining the product vision.',
        tags: ['framework_flex'],
        durationMinutes: 20,
        xp: 8,
        effectsImmediate: [{ op: 'hidden', key: 'customerHappiness', delta: -3 }],
        interviewDelta: { productJudgment: -1 },
      },
    ],
  },
  {
    id: 'con_pl_social',
    sceneTitle: 'Amira — Product Lead interview',
    body: 'Amira: "Investors love a social feed. Users did not ask for one. How do you push back without sounding anti-growth?"',
    a11ySummary: 'Consumer interview on resisting an unvalidated social feed.',
    prompt: 'How do you respond?',
    options: [
      {
        id: 'pl_con_thin_test',
        label: 'Propose a thin share experiment with a kill criterion before a feed.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'stakeholder', delta: 3 },
          { op: 'trust', npc: 'npc_pl', delta: 2 },
        ],
        interviewDelta: { productJudgment: 2, riskAwareness: 1 },
      },
      {
        id: 'pl_con_build_feed',
        label: 'Green-light the feed — storytelling beats waiting for requests.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'hidden', key: 'decisionDebt', delta: 8 }],
        interviewDelta: { stakeholderEmpathy: 1, productJudgment: -1 },
      },
    ],
  },
  {
    id: 'con_pl_paywall',
    sceneTitle: 'Amira — Product Lead interview',
    body: '"Monetisation wants an earlier paywall," Amira says. "Retention hates it. What is your stance in the first interview?"',
    a11ySummary: 'Consumer interview on early paywall versus retention.',
    prompt: 'Your stance?',
    options: [
      {
        id: 'pl_con_value_first',
        label: 'Delay hard paywall until we prove a habit loop; test soft prompts.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'prioritisation', delta: 4 },
          { op: 'trust', npc: 'npc_pl', delta: 2 },
        ],
        interviewDelta: { productJudgment: 2, riskAwareness: 1 },
      },
      {
        id: 'pl_con_pay_early',
        label: 'Ship the earlier paywall — revenue is the north star.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'kpi', key: 'nps', delta: -4 }],
        interviewDelta: { executionSense: 1, productJudgment: -1 },
      },
    ],
  },
]

const conCpo: InterviewQuestion[] = [
  {
    id: 'con_cpo_vanity',
    sceneTitle: 'Dylan — CPO interview',
    body: 'Dylan: "The board deck still leads with downloads. Would you keep that vanity metric if it smooths the round?"',
    a11ySummary: 'Consumer CPO interview on vanity metrics versus retention truth.',
    prompt: 'What do you tell Dylan?',
    options: [
      {
        id: 'cpo_con_truth',
        label: 'Lead with retained actives and explain why downloads mislead.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_cpo', delta: 3 },
          { op: 'skill', skill: 'communication', delta: 3 },
        ],
        interviewDelta: { signalClarity: 2, riskAwareness: 1 },
      },
      {
        id: 'cpo_con_vanity',
        label: 'Keep downloads prominent — optics matter this quarter.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_cpo', delta: 2 },
          { op: 'hidden', key: 'decisionDebt', delta: 7 },
        ],
        interviewDelta: { stakeholderEmpathy: 1, signalClarity: -1 },
      },
    ],
  },
  {
    id: 'con_cpo_dark',
    sceneTitle: 'Dylan — CPO interview',
    body: '"Growth proposed a confirmshaming cancel flow," Dylan says. "It will lift conversion. Your call?"',
    a11ySummary: 'Consumer CPO interview on dark patterns versus trust.',
    prompt: 'Do you approve confirmshaming?',
    options: [
      {
        id: 'cpo_con_no_dark',
        label: 'No — short-term conversion is not worth trust debt.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_cpo', delta: 2 },
          { op: 'hidden', key: 'customerHappiness', delta: 4 },
        ],
        interviewDelta: { riskAwareness: 2, productJudgment: 1 },
      },
      {
        id: 'cpo_con_yes_dark',
        label: 'Approve it with a follow-up experiment later.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'kpi', key: 'activation', delta: 3 },
          { op: 'hidden', key: 'customerHappiness', delta: -8 },
        ],
        interviewDelta: { executionSense: 1, riskAwareness: -2 },
      },
    ],
  },
  {
    id: 'con_cpo_speed',
    sceneTitle: 'Dylan — CPO interview',
    body: 'Dylan taps the table. "Design wants craft. Growth wants weekly ships. How do you set the tempo?"',
    a11ySummary: 'Consumer CPO interview on craft versus shipping speed.',
    prompt: 'How do you set tempo?',
    options: [
      {
        id: 'cpo_con_tempo',
        label: 'Ship weekly on growth surfaces; protect craft on core habit loops.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'prioritisation', delta: 3 },
          { op: 'trust', npc: 'npc_des', delta: 2 },
        ],
        interviewDelta: { productJudgment: 2, executionSense: 1 },
      },
      {
        id: 'cpo_con_all_fast',
        label: 'Everything ships weekly — craft is a luxury.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'respect', npc: 'npc_des', delta: -3 }],
        interviewDelta: { executionSense: 1, productJudgment: -1 },
      },
    ],
  },
  {
    id: 'con_cpo_mission',
    sceneTitle: 'Dylan — CPO interview',
    body: '"Finish this," Dylan says. "A consumer PM wins when…"',
    a11ySummary: 'Consumer CPO interview on what winning looks like.',
    prompt: 'Complete the sentence.',
    options: [
      {
        id: 'cpo_con_habit',
        label: '…users form a healthy habit and we can measure it without lying to ourselves.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_cpo', delta: 3 },
          { op: 'skill', skill: 'stakeholder', delta: 2 },
        ],
        interviewDelta: { productJudgment: 2, signalClarity: 1 },
      },
      {
        id: 'cpo_con_charts',
        label: '…the growth charts go up and the board stays calm.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'trust', npc: 'npc_cpo', delta: 1 }],
        interviewDelta: { stakeholderEmpathy: 1, productJudgment: -1 },
      },
    ],
  },
]

const mktPl: InterviewQuestion[] = [
  {
    id: 'mkt_pl_liquidity',
    sceneTitle: 'Amira — Product Lead interview',
    body: 'Amira: "Stallion Gate has demand in three cities and thin supply in two. Ops wants bonuses; Trust wants stricter vetting. Where do you start?"',
    a11ySummary: 'Marketplace interview on supply liquidity versus trust.',
    prompt: 'Where do you start?',
    options: [
      {
        id: 'pl_mkt_diagnose',
        label: 'Measure fill rate and cancellation reasons before picking bonuses or vetting.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'discovery', delta: 4 },
          { op: 'trust', npc: 'npc_pl', delta: 3 },
        ],
        interviewDelta: { productJudgment: 2, signalClarity: 1 },
      },
      {
        id: 'pl_mkt_bonuses',
        label: 'Fund supply bonuses immediately — liquidity first.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'hidden', key: 'deliveryRisk', delta: 5 }],
        interviewDelta: { executionSense: 1, riskAwareness: -1 },
      },
      {
        id: 'pl_mkt_vet_all',
        label: 'Tighten vetting everywhere, even where supply is already thin.',
        tags: ['principled_pushback'],
        durationMinutes: 20,
        xp: 10,
        effectsImmediate: [{ op: 'hidden', key: 'customerHappiness', delta: 2 }],
        interviewDelta: { riskAwareness: 1, productJudgment: 0 },
      },
    ],
  },
  {
    id: 'mkt_pl_pricing',
    sceneTitle: 'Amira — Product Lead interview',
    body: '"Providers complain take-rate. Buyers complain price," Amira says. "How do you avoid picking a side in week one?"',
    a11ySummary: 'Marketplace interview on two-sided pricing tension.',
    prompt: 'How do you approach it?',
    options: [
      {
        id: 'pl_mkt_jobs',
        label: 'Map each side\'s job-to-be-done and test a narrow take-rate experiment.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'discovery', delta: 3 },
          { op: 'skill', skill: 'prioritisation', delta: 2 },
        ],
        interviewDelta: { productJudgment: 2, signalClarity: 1 },
      },
      {
        id: 'pl_mkt_buyers',
        label: 'Side with buyers — demand is the scarce resource.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'trust', npc: 'npc_sales', delta: 2 }],
        interviewDelta: { stakeholderEmpathy: 1, productJudgment: -1 },
      },
    ],
  },
  {
    id: 'mkt_pl_disputes',
    sceneTitle: 'Amira — Product Lead interview',
    body: 'Amira slides a ticket: "Disputes doubled after a viral promo. Support is drowning. What is your instinct?"',
    a11ySummary: 'Marketplace interview on dispute surge after a promo.',
    prompt: 'Your instinct?',
    options: [
      {
        id: 'pl_mkt_pause_learn',
        label: 'Pause the promo lever, sample disputes, then redesign incentives.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sup', delta: 3 },
          { op: 'skill', skill: 'delivery', delta: 2 },
        ],
        interviewDelta: { riskAwareness: 2, productJudgment: 1 },
      },
      {
        id: 'pl_mkt_keep_promo',
        label: 'Keep the promo — growth paid for itself; Support will cope.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_sup', delta: -3 },
          { op: 'hidden', key: 'teamMorale', delta: -5 },
        ],
        interviewDelta: { executionSense: 1, riskAwareness: -1 },
      },
    ],
  },
  {
    id: 'mkt_pl_chicken',
    sceneTitle: 'Amira — Product Lead interview',
    body: '"Classic chicken-and-egg," Amira says. "Do you seed supply, seed demand, or build trust rails first?"',
    a11ySummary: 'Marketplace interview on cold-start strategy.',
    prompt: 'Cold start — what first?',
    options: [
      {
        id: 'pl_mkt_trust_rails',
        label: 'Trust rails first in one geo, then seed the thinner side deliberately.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'prioritisation', delta: 4 },
          { op: 'trust', npc: 'npc_pl', delta: 2 },
        ],
        interviewDelta: { productJudgment: 2, riskAwareness: 1 },
      },
      {
        id: 'pl_mkt_spray',
        label: 'Spray subsidies on both sides nationally.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'hidden', key: 'decisionDebt', delta: 9 }],
        interviewDelta: { executionSense: 1, productJudgment: -1 },
      },
    ],
  },
]

const mktCpo: InterviewQuestion[] = [
  {
    id: 'mkt_cpo_integrity',
    sceneTitle: 'Dylan — CPO interview',
    body: 'Dylan: "An investor wants GMV growth at any cost. Would you loosen provider vetting for the deck?"',
    a11ySummary: 'Marketplace CPO interview on loosening vetting for GMV optics.',
    prompt: 'Would you loosen vetting?',
    options: [
      {
        id: 'cpo_mkt_hold_line',
        label: 'No — GMV on unsafe supply is a delayed brand crisis.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_cpo', delta: 3 },
          { op: 'skill', skill: 'stakeholder', delta: 3 },
        ],
        interviewDelta: { riskAwareness: 2, productJudgment: 1 },
      },
      {
        id: 'cpo_mkt_loosen',
        label: 'Temporarily yes — we can tighten after the round.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_cpo', delta: 2 },
          { op: 'hidden', key: 'decisionDebt', delta: 10 },
        ],
        interviewDelta: { stakeholderEmpathy: 1, riskAwareness: -2 },
      },
    ],
  },
  {
    id: 'mkt_cpo_local',
    sceneTitle: 'Dylan — CPO interview',
    body: '"Local services die without trust," Dylan says. "Give me a sentence that is ambitious and true."',
    a11ySummary: 'Marketplace CPO interview asking for an honest ambitious narrative.',
    prompt: 'Your sentence?',
    options: [
      {
        id: 'cpo_mkt_true',
        label: 'We are densifying trusted supply in two cities before we scale GMV theatre.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'trust', npc: 'npc_cpo', delta: 2 },
          { op: 'skill', skill: 'communication', delta: 4 },
        ],
        interviewDelta: { signalClarity: 2, executionSense: 1 },
      },
      {
        id: 'cpo_mkt_hype',
        label: 'Nationwide liquidity is weeks away — details TBD.',
        ...sharedEmptyAgree,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_eng', delta: -2 },
          { op: 'hidden', key: 'decisionDebt', delta: 8 },
        ],
        interviewDelta: { signalClarity: -2 },
      },
    ],
  },
  {
    id: 'mkt_cpo_ops',
    sceneTitle: 'Dylan — CPO interview',
    body: 'Dylan: "Ops wants a war room for every city launch. Product wants platforms. Who wins?"',
    a11ySummary: 'Marketplace CPO interview on ops war rooms versus platform thinking.',
    prompt: 'Who wins?',
    options: [
      {
        id: 'cpo_mkt_hybrid',
        label: 'War room for the next city; extract playbooks into platform after two repeats.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'skill', skill: 'delivery', delta: 3 },
          { op: 'trust', npc: 'npc_cpo', delta: 2 },
        ],
        interviewDelta: { executionSense: 2, productJudgment: 1 },
      },
      {
        id: 'cpo_mkt_platform_only',
        label: 'Platform only — no more city heroics.',
        tags: ['principled_pushback'],
        durationMinutes: 20,
        xp: 10,
        effectsImmediate: [{ op: 'hidden', key: 'deliveryRisk', delta: 4 }],
        interviewDelta: { productJudgment: 0, riskAwareness: 1 },
      },
    ],
  },
  {
    id: 'mkt_cpo_pm',
    sceneTitle: 'Dylan — CPO interview',
    body: '"Last one," Dylan says. "What makes marketplace PM different from SaaS PM?"',
    a11ySummary: 'Marketplace CPO interview on marketplace versus SaaS PM craft.',
    prompt: 'Your answer?',
    options: [
      {
        id: 'cpo_mkt_both_sides',
        label: 'You optimise a system of incentives across two sides, not a single user funnel.',
        ...sharedGoodEvidence,
        effectsImmediate: [
          { op: 'respect', npc: 'npc_cpo', delta: 3 },
          { op: 'skill', skill: 'stakeholder', delta: 2 },
        ],
        interviewDelta: { productJudgment: 2, signalClarity: 1 },
      },
      {
        id: 'cpo_mkt_same',
        label: 'It is the same job with messier Slack channels.',
        ...sharedEmptyAgree,
        effectsImmediate: [{ op: 'respect', npc: 'npc_cpo', delta: -1 }],
        interviewDelta: { productJudgment: -1 },
      },
    ],
  },
]

const POOLS: Record<
  IndustryId,
  { pl: InterviewQuestion[]; cpo: InterviewQuestion[]; company: string; product: string }
> = {
  'IND-B2B': { pl: b2bPl, cpo: b2bCpo, company: 'Harborline', product: 'Deskide' },
  'IND-CON': { pl: conPl, cpo: conCpo, company: 'Brightloop', product: 'Habit companion' },
  'IND-MKT': { pl: mktPl, cpo: mktCpo, company: 'Stallion Gate', product: 'Local services' },
}

export type DrawnInterview = {
  pl: InterviewQuestion
  cpo: InterviewQuestion
  company: string
  product: string
}

export function drawInterviewQuestions(industryId: IndustryId, seed: number): DrawnInterview {
  const rng = mulberry32(seed ^ industryId.split('').reduce((a, c) => a + c.charCodeAt(0), 0))
  const pool = POOLS[industryId]
  return {
    pl: pickOne(rng, pool.pl),
    cpo: pickOne(rng, pool.cpo),
    company: pool.company,
    product: pool.product,
  }
}

export function applyInterviewDraw(
  base: ContentPack,
  draw: DrawnInterview,
): ContentPack {
  const scenes = base.scenes.map((scene) => {
    if (scene.id === 'intro_amira') {
      return {
        ...scene,
        title: draw.pl.sceneTitle,
        body: draw.pl.body,
        a11ySummary: draw.pl.a11ySummary,
      }
    }
    if (scene.id === 'intro_dylan') {
      return {
        ...scene,
        title: draw.cpo.sceneTitle,
        body: draw.cpo.body,
        a11ySummary: draw.cpo.a11ySummary,
      }
    }
    return scene
  })

  const decisions = base.decisions.map((decision) => {
    if (decision.id === 'dec_pl_start') {
      return {
        ...decision,
        prompt: draw.pl.prompt,
        options: draw.pl.options,
      }
    }
    if (decision.id === 'dec_cpo_integrity') {
      return {
        ...decision,
        prompt: draw.cpo.prompt,
        options: draw.cpo.options,
      }
    }
    return decision
  })

  return {
    ...base,
    companyName: draw.company,
    productName: draw.product,
    scenes,
    decisions,
  }
}
