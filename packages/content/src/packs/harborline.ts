import type { ContentPack } from '../schema'
import { harborlineScenes } from './harborline/scenes'
import { harborlineDecisions } from './harborline/decisions'
import { harborlineEmails } from './harborline/emails'
import { harborlineSlackThreads } from './harborline/slack-threads'
import { harborlineResearchDocs } from './harborline/research-docs'
import { harborlineQuests } from './harborline/quests'

/**
 * Harborline / Deskide content pack, assembled from per-section modules under
 * ./harborline. The exported object is identical to the previous single-file
 * literal; `content:validate` guards the assembled shape.
 */
export const harborlinePack: ContentPack = {
  id: 'harborline-week-mvp',
  industryId: 'IND-B2B',
  companyName: 'Harborline',
  productName: 'Deskide',
  contentVersion: 4,
  scenes: harborlineScenes,
  decisions: harborlineDecisions,
  emails: harborlineEmails,
  slackThreads: harborlineSlackThreads,
  researchDocs: harborlineResearchDocs,
  quests: harborlineQuests,
}
