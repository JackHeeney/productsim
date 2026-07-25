import type { ContentPack } from '@productsim/content'
import type { IndustryId, MicroReward, RunState } from '@productsim/sim'

export type Step =
  | 'landing'
  | 'setup'
  | 'industry'
  | 'email'
  | 'arrival'
  | 'reception'
  | 'interview_pl'
  | 'interview_cpo'
  | 'offer'
  | 'morning'
  | 'work'
  | 'eod'
  | 'debrief'

export type DeskTab = 'tasks' | 'email' | 'slack' | 'research'

export type ActiveInteraction = {
  mode: 'decision' | 'flavour'
  label: string
  decisionId?: string
  sceneId?: string
  body?: string
  /** Quest step completed when this decision resolves (talk_npc / desk_decision). */
  questStepId?: string
  questId?: string
} | null

export type SpotInteract = {
  id: string
  label: string
  /** Personal name for dialogue; floating label can stay role-first. */
  name?: string
  sceneId?: string
  decisionId?: string
  npcId?: string
  kind?: string
  ambientLines?: string[]
}

export type GameStore = {
  step: Step
  state: RunState
  pack: ContentPack | null
  selectedOptionId: string | null
  activeInteraction: ActiveInteraction
  floorName: string
  deskOpen: boolean
  deskTab: DeskTab
  activeToast: MicroReward | null
  eodLines: string[]
  startFresh: () => void
  resetSave: () => void
  /** Name (+ future character creator). */
  submitSetup: (name: string) => void
  chooseIndustry: (id: IndustryId) => void
  continueFromEmail: () => void
  continueFromArrival: () => void
  /** Reception welcome cutscene finished — go to interview. */
  continueFromReception: () => void
  selectOption: (id: string) => void
  confirmDecision: (decisionId: string, optionId?: string) => void
  continueAfterOffer: () => void
  continueMorning: () => void
  finishWorkDay: () => void
  continueFromEod: () => void
  openDesk: (tab?: DeskTab, opts?: { remote?: boolean }) => void
  closeDesk: () => void
  setDeskTab: (tab: DeskTab) => void
  useInventory: (slotIndex: number) => void
  openInteraction: (interaction: {
    decisionId: string
    sceneId?: string
    label: string
    questStepId?: string
    questId?: string
  }) => void
  openFlavour: (interaction: {
    label: string
    sceneId?: string
    body?: string
  }) => void
  interactSpot: (spot: SpotInteract) => void
  closeInteraction: () => void
  setFloorName: (name: string) => void
  tick: (realSeconds: number) => void
  completeDeskStep: (questId: string, stepId: string, replyOptionId?: string) => void
  consumeToast: () => void
  syncPause: () => void
}
