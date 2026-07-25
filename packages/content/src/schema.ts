import { z } from 'zod'

export const effectSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('trust'), npc: z.string(), delta: z.number() }),
  z.object({ op: z.literal('respect'), npc: z.string(), delta: z.number() }),
  z.object({ op: z.literal('skill'), skill: z.string(), delta: z.number() }),
  z.object({ op: z.literal('kpi'), key: z.string(), delta: z.number() }),
  z.object({ op: z.literal('hidden'), key: z.string(), delta: z.number() }),
  z.object({
    op: z.literal('flag'),
    key: z.string(),
    value: z.union([z.boolean(), z.string(), z.number()]),
  }),
  z.object({ op: z.literal('energy'), delta: z.number() }),
  z.object({ op: z.literal('attention'), delta: z.number() }),
  z.object({ op: z.literal('evidence'), id: z.string() }),
  z.object({
    op: z.literal('item'),
    id: z.enum(['laptop', 'phone', 'sticky_notes', 'snack', 'drink', 'document']),
    qty: z.number().int().positive().optional(),
    label: z.string().optional(),
    evidenceId: z.string().optional(),
  }),
])

export const scheduleSchema = z.object({
  id: z.string(),
  delayDays: z.number().int().nonnegative(),
  effects: z.array(effectSchema),
  revealText: z.string(),
})

export const optionSchema = z.object({
  id: z.string(),
  label: z.string(),
  tags: z.array(z.string()).optional(),
  durationMinutes: z.number().int().positive().optional(),
  xp: z.number().int().nonnegative().optional(),
  effectsImmediate: z.array(effectSchema).optional(),
  schedule: z.array(scheduleSchema).optional(),
  interviewDelta: z.record(z.number()).optional(),
})

export const decisionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  options: z.array(optionSchema).min(2),
  learningObjectiveIds: z.array(z.string()).optional(),
  defaultDurationMinutes: z.number().int().positive().optional(),
})

export const sceneSchema = z.object({
  id: z.string(),
  title: z.string(),
  day: z.number().int().nonnegative().optional(),
  npcIds: z.array(z.string()).optional(),
  body: z.string(),
  decisionId: z.string().optional(),
  a11ySummary: z.string(),
})

export const replyOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  tags: z.array(z.string()).optional(),
  effectsImmediate: z.array(effectSchema).optional(),
  xp: z.number().int().nonnegative().optional(),
})

export const emailSchema = z.object({
  id: z.string(),
  day: z.number().int().nonnegative(),
  arriveAtMinutes: z.number().optional(),
  from: z.string(),
  subject: z.string(),
  body: z.string(),
  priority: z.enum(['low', 'normal', 'high']).optional(),
  replyOptions: z.array(replyOptionSchema).optional(),
})

export const slackMessageSchema = z.object({
  id: z.string(),
  speaker: z.string(),
  text: z.string(),
})

export const slackThreadSchema = z.object({
  id: z.string(),
  day: z.number().int().nonnegative(),
  arriveAtMinutes: z.number().optional(),
  channel: z.string(),
  title: z.string(),
  messages: z.array(slackMessageSchema).min(1),
  replyOptions: z.array(replyOptionSchema).optional(),
  /** Only deliver once this flag is truthy on the run state. */
  unlockFlag: z.string().optional(),
})

export const researchDocSchema = z.object({
  id: z.string(),
  day: z.number().int().nonnegative(),
  title: z.string(),
  kind: z.enum(['competition', 'feedback', 'analytics', 'notes']),
  summary: z.string(),
  body: z.string(),
  evidenceId: z.string().optional(),
  /** Only deliver once this flag is truthy on the run state. */
  unlockFlag: z.string().optional(),
})

export const questStepKindSchema = z.enum([
  'read_email',
  'send_email',
  'reply_slack',
  'research',
  'talk_npc',
  'desk_decision',
  /** Walk to an office spot (war room, boardroom, kitchen, plaza, desk…). refId = spot id. */
  'visit',
])

export const questStepSchema = z.object({
  id: z.string(),
  kind: questStepKindSchema,
  label: z.string(),
  refId: z.string().optional(),
  npcId: z.string().optional(),
  decisionId: z.string().optional(),
  /** Optional flavour scene shown when a visit step completes. */
  sceneId: z.string().optional(),
  requires: z.array(z.string()).optional(),
  /** All listed flags must be truthy on the run state. */
  requiresFlags: z.array(z.string()).optional(),
  durationMinutes: z.number().int().positive().optional(),
  xp: z.number().int().nonnegative().optional(),
  toast: z.string().optional(),
  effects: z.array(effectSchema).optional(),
  schedule: z.array(scheduleSchema).optional(),
  tags: z.array(z.string()).optional(),
})

export const questSchema = z.object({
  id: z.string(),
  title: z.string(),
  day: z.number().int().nonnegative().optional(),
  learningObjectiveIds: z.array(z.string()).optional(),
  steps: z.array(questStepSchema).min(1),
})

export const packSchema = z.object({
  id: z.string(),
  industryId: z.enum(['IND-B2B', 'IND-CON', 'IND-MKT']),
  companyName: z.string(),
  productName: z.string(),
  contentVersion: z.number().int(),
  scenes: z.array(sceneSchema),
  decisions: z.array(decisionSchema),
  emails: z.array(emailSchema).default([]),
  slackThreads: z.array(slackThreadSchema).default([]),
  researchDocs: z.array(researchDocSchema).default([]),
  quests: z.array(questSchema).default([]),
})

export type ContentPack = z.infer<typeof packSchema>
export type QuestDef = z.infer<typeof questSchema>
export type QuestStepDef = z.infer<typeof questStepSchema>
export type EmailDef = z.infer<typeof emailSchema>
export type SlackThreadDef = z.infer<typeof slackThreadSchema>
export type ResearchDocDef = z.infer<typeof researchDocSchema>
