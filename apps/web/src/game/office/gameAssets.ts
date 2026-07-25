/**
 * Load production pixel assets from /img (apps/web/public/img → assets/img).
 * Falls back to procedural textures in pixelArt.ts when a key is missing.
 */
import * as Phaser from 'phaser'

export const IMG = '/img'

/** Cast keys that have full 32×32 sheets */
export const CAST_KEYS = [
  'player_01',
  'player_02',
  'player_03',
  'player_04',
  'player_05',
  'player_06',
  'amira',
  'dylan',
  'priya',
  'leo',
  'jordan',
  'hafsa',
] as const

export type CastKey = (typeof CAST_KEYS)[number]

const CHAR_FILE: Record<CastKey, string> = {
  player_01: 'char_player_01_32.png',
  player_02: 'char_player_02_32.png',
  player_03: 'char_player_03_32.png',
  player_04: 'char_player_04_32.png',
  player_05: 'char_player_05_32.png',
  player_06: 'char_player_06_32.png',
  amira: 'char_amira_32.png',
  dylan: 'char_dylan_32.png',
  priya: 'char_priya_32.png',
  leo: 'char_leo_32.png',
  jordan: 'char_jordan_32.png',
  hafsa: 'char_hafsa_32.png',
}

/** Phaser texture key for a cast member */
export function charTex(key: CastKey) {
  return `char_${key}`
}

/** Frame indices on the 4×4 sheet (margin 2, spacing 2, 32×32) */
export const CHAR_FRAMES = {
  idle: [0, 1],
  walk_down: [2, 3],
  walk_left: [4, 5],
  walk_right: [6, 7],
  walk_up: [8, 9],
  talk: [10, 11],
  work_sit: [12, 13],
  celebrate: [14, 15],
} as const

export type CharAnim = keyof typeof CHAR_FRAMES

export function charAnimKey(cast: CastKey, anim: CharAnim) {
  return `${charTex(cast)}_${anim}`
}

/** Map interactable / role → cast sheet */
export function castForInteractable(item: {
  id: string
  npcId?: string
  sprite?: string
  label: string
}): CastKey {
  if (item.sprite?.startsWith('char_')) {
    const key = item.sprite.replace(/^char_/, '') as CastKey
    if (CAST_KEYS.includes(key)) return key
  }
  if (item.npcId === 'npc_pl' || item.id.includes('amira')) return 'amira'
  if (item.npcId === 'npc_eng' || item.id.includes('priya')) return 'priya'
  if (item.npcId === 'npc_cpo' || item.id.includes('dylan')) return 'dylan'
  if (item.npcId === 'npc_sup') return 'hafsa'
  const label = item.label.toLowerCase()
  if (label.includes('jordan') && label.includes('sales')) return 'jordan'
  if (label.includes('leo') || label.includes('design') || label.includes('morgan')) return 'leo'
  if (label.includes('quinn') || label.includes('sales')) return 'jordan'
  if (item.id.includes('reception')) return 'player_03'
  if (item.id.includes('chris')) return 'player_02'
  if (item.id.includes('casey')) return 'player_04'
  if (item.id.includes('riley')) return 'player_05'
  if (item.id.includes('avery')) return 'player_06'
  if (item.id.includes('taylor')) return 'player_02'
  return 'player_01'
}

export function queueOfficeAssetLoad(scene: Phaser.Scene) {
  // Floors (16×16) — displayed at 32×32
  scene.load.image('tile_carpet', `${IMG}/floors/grey_carpet.png`)
  scene.load.image('tile_carpet_blue', `${IMG}/floors/blue_carpet.png`)
  scene.load.image('tile_wood', `${IMG}/floors/wood.png`)
  scene.load.image('tile_marble', `${IMG}/floors/marble_lobby.png`)
  scene.load.image('tile_concrete', `${IMG}/floors/concrete.png`)

  // Walls / windows / doors
  scene.load.image('tile_wall', `${IMG}/walls/cool_grey_wall.png`)
  scene.load.image('tile_wall_wood', `${IMG}/walls/wood_panel_wall.png`)
  scene.load.image('tile_wall_teal', `${IMG}/walls/teal_accent_wall.png`)
  scene.load.image('tile_wall_base', `${IMG}/walls/slate_baseboard_wall.png`)
  scene.load.image('tile_window', `${IMG}/windows/clear_glass_window.png`)
  scene.load.image('tile_window_open', `${IMG}/windows/open_blinds_window.png`)
  scene.load.image('tile_window_closed', `${IMG}/windows/closed_blinds_window.png`)
  scene.load.image('prop_door_wood', `${IMG}/doors_elevators/wood_door.png`)
  scene.load.image('prop_door_glass', `${IMG}/doors_elevators/glass_door.png`)
  scene.load.image('prop_elev', `${IMG}/doors_elevators/elevator_closed.png`)
  scene.load.image('prop_elev_open', `${IMG}/doors_elevators/elevator_open.png`)

  // Office props (single PNGs from assets/img/props)
  scene.load.image('prop_desk', `${IMG}/props/desk_with_monitor.png`)
  scene.load.image('prop_desk_empty', `${IMG}/props/desk_empty.png`)
  scene.load.image('prop_chair', `${IMG}/props/rolling_chair.png`)
  scene.load.image('prop_table', `${IMG}/props/meeting_table.png`)
  scene.load.image('prop_whiteboard', `${IMG}/props/whiteboard.png`)
  scene.load.image('prop_sofa', `${IMG}/props/sofa.png`)
  scene.load.image('prop_bookshelf', `${IMG}/props/bookshelf.png`)
  scene.load.image('prop_plant', `${IMG}/props/potted_plant.png`)
  scene.load.image('prop_coffee', `${IMG}/props/coffee_machine.png`)
  scene.load.image('prop_water_cooler', `${IMG}/props/water_cooler.png`)
  scene.load.image('prop_printer', `${IMG}/props/printer.png`)
  scene.load.image('prop_filing', `${IMG}/props/filing_cabinet.png`)
  scene.load.image('prop_trash', `${IMG}/props/trash_bin.png`)
  scene.load.image('prop_laptop', `${IMG}/props/laptop.png`)
  scene.load.image('prop_desktop_pc', `${IMG}/props/desktop_pc.png`)
  scene.load.image('prop_vending', `${IMG}/props/vending_machine.png`)
  // Fridge stays procedural until a dedicated fridge PNG ships
  scene.load.image('prop_elev_marker', `${IMG}/props/elevator_cabin_marker.png`)
  scene.load.image('prop_reception', `${IMG}/props/reception_desk.png`)
  scene.load.image('prop_sticky', `${IMG}/props/sticky_notes.png`)

  for (const key of CAST_KEYS) {
    scene.load.spritesheet(charTex(key), `${IMG}/characters/sprites/${CHAR_FILE[key]}`, {
      frameWidth: 32,
      frameHeight: 32,
      margin: 2,
      spacing: 2,
    })
  }
}

export function registerCharacterAnimations(scene: Phaser.Scene) {
  for (const cast of CAST_KEYS) {
    const tex = charTex(cast)
    if (!scene.textures.exists(tex)) continue
    for (const [anim, frames] of Object.entries(CHAR_FRAMES) as [CharAnim, readonly number[]][]) {
      const key = charAnimKey(cast, anim)
      if (scene.anims.exists(key)) continue
      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(tex, { frames: [...frames] }),
        frameRate: anim.startsWith('walk') ? 8 : 4,
        repeat: -1,
      })
    }
  }
}

export function playCastAnim(
  sprite: Phaser.GameObjects.Sprite,
  cast: CastKey,
  anim: CharAnim,
) {
  const key = charAnimKey(cast, anim)
  if (!sprite.anims || !sprite.scene.anims.exists(key)) return
  if (sprite.anims.currentAnim?.key === key) return
  sprite.anims.play(key, true)
}

export function facingFromVelocity(vx: number, vy: number): CharAnim {
  if (vx === 0 && vy === 0) return 'idle'
  if (Math.abs(vx) >= Math.abs(vy)) return vx < 0 ? 'walk_left' : 'walk_right'
  return vy < 0 ? 'walk_up' : 'walk_down'
}
