/** Dialogue portrait URLs from assets/img/characters/portraits */

const BASE = '/img/characters/portraits'

export type PortraitEmotion =
  | 'neutral'
  | 'pleased'
  | 'concerned'
  | 'firm'
  | 'tired'

const ROLE_FILE: Record<string, string> = {
  player: 'portrait_player',
  product_lead: 'portrait_product_lead',
  cpo: 'portrait_cpo',
  engineer: 'portrait_engineer',
  design: 'portrait_design',
  sales: 'portrait_sales',
  support: 'portrait_support',
}

export function portraitRoleFromSpeaker(speaker: string): keyof typeof ROLE_FILE | null {
  const s = speaker.toLowerCase()
  if (s === 'player' || s === 'you' || s.startsWith('player')) return 'player'
  if (s.includes('dylan') || s.includes('cpo')) return 'cpo'
  if (s.includes('amira') || s.includes('product lead')) return 'product_lead'
  if (s.includes('priya') || s.includes('eng lead') || s.includes('engineering lead')) {
    return 'engineer'
  }
  if (s.includes('leo') || s.includes('morgan') || s.includes('· design')) return 'design'
  if (s.includes('quinn') || s.includes('· sales')) return 'sales'
  if (s.includes('hafsa') || s.includes('support') || s.includes('jordan')) return 'support'
  if (s.includes('sam') || s.includes('reception')) return 'player'
  return null
}

export function portraitUrl(
  speaker: string,
  emotion: PortraitEmotion = 'neutral',
): string | null {
  const role = portraitRoleFromSpeaker(speaker)
  if (!role) return null
  return `${BASE}/${ROLE_FILE[role]}_${emotion}.png`
}
