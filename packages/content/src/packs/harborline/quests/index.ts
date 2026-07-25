import type { ContentPack } from '../../../schema'
import { questDay1Onboard } from './day1'
import { questDay2Discovery } from './day2'
import { questDay3Delivery } from './day3'

/** Multi-day branched quest chains for Harborline / Deskide. */
export const harborlineQuests: NonNullable<ContentPack['quests']> = [
  questDay1Onboard,
  questDay2Discovery,
  questDay3Delivery,
]
