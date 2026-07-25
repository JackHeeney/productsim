import { harborlinePack } from './packs/harborline'
import { applyInterviewDraw, drawInterviewQuestions } from './interview-pools'
import { packSchema, type ContentPack } from './schema'

export * from './schema'
export { harborlinePack }
export { drawInterviewQuestions, applyInterviewDraw } from './interview-pools'

export const industries = [
  {
    id: 'IND-B2B' as const,
    name: 'B2B SaaS',
    company: 'Harborline',
    product: 'Deskide',
    depth: 'Full week path',
    blurb: 'Clinic operations software — stakeholders, delivery risk, enterprise pressure.',
  },
  {
    id: 'IND-CON' as const,
    name: 'Consumer App',
    company: 'Brightloop',
    product: 'Habit companion',
    depth: 'Interview pool live',
    blurb: 'Growth metrics, retention, and UX debt in a consumer product.',
  },
  {
    id: 'IND-MKT' as const,
    name: 'Marketplace',
    company: 'Stallion Gate',
    product: 'Local services',
    depth: 'Interview pool live',
    blurb: 'Two-sided trust, supply and demand, and messy incentives.',
  },
]

export const expansionTeasers = ['Fintech', 'Healthtech', 'Gaming tools', 'Enterprise platform']

function flavourForIndustry(industryId: string, company: string, product: string): ContentPack {
  const base = harborlinePack
  if (industryId === 'IND-B2B') return base

  const rename = (text: string) =>
    text
      .replaceAll('Harborline', company)
      .replaceAll('Deskide', product)
      .replaceAll('SMS v2', industryId === 'IND-CON' ? 'streak v2' : 'vetting v2')
      .replaceAll('SMS', industryId === 'IND-CON' ? 'push' : 'dispatch')
      .replaceAll('clinic', industryId === 'IND-CON' ? 'cohort' : 'city')
      .replaceAll('no-show', industryId === 'IND-CON' ? 'churn' : 'cancellation')

  return {
    ...base,
    id: `${industryId}-week`,
    industryId: industryId as ContentPack['industryId'],
    companyName: company,
    productName: product,
    scenes: base.scenes.map((s) => ({
      ...s,
      title: rename(s.title),
      body: rename(s.body),
      a11ySummary: rename(s.a11ySummary),
    })),
    decisions: base.decisions.map((d) => ({
      ...d,
      prompt: rename(d.prompt),
      options: d.options.map((o) => ({
        ...o,
        label: rename(o.label),
        schedule: o.schedule?.map((sc) => ({ ...sc, revealText: rename(sc.revealText) })),
      })),
    })),
    emails: (base.emails ?? []).map((e) => ({
      ...e,
      from: rename(e.from),
      subject: rename(e.subject),
      body: rename(e.body),
      replyOptions: e.replyOptions?.map((o) => ({ ...o, label: rename(o.label) })),
    })),
    slackThreads: (base.slackThreads ?? []).map((t) => ({
      ...t,
      title: rename(t.title),
      messages: t.messages.map((m) => ({ ...m, text: rename(m.text) })),
      replyOptions: t.replyOptions?.map((o) => ({ ...o, label: rename(o.label) })),
    })),
    researchDocs: (base.researchDocs ?? []).map((r) => ({
      ...r,
      title: rename(r.title),
      summary: rename(r.summary),
      body: rename(r.body),
    })),
    quests: (base.quests ?? []).map((q) => ({
      ...q,
      title: rename(q.title),
      steps: q.steps.map((s) => ({
        ...s,
        label: rename(s.label),
        toast: s.toast ? rename(s.toast) : s.toast,
      })),
    })),
  }
}

/** Build a content pack for an industry, with randomised interview questions. */
export function getPack(industryId: string, seed = Date.now()): ContentPack {
  const draw = drawInterviewQuestions(
    (['IND-B2B', 'IND-CON', 'IND-MKT'].includes(industryId)
      ? industryId
      : 'IND-B2B') as ContentPack['industryId'],
    seed,
  )
  const base = flavourForIndustry(industryId, draw.company, draw.product)
  return applyInterviewDraw(base, draw)
}

export function validatePack(pack: ContentPack) {
  return packSchema.parse(pack)
}
