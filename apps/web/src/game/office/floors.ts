export type FloorId = 'lobby' | 'product' | 'engineering' | 'meetings' | 'elevator'

export type InteractableKind = 'npc' | 'elevator' | 'door' | 'desk' | 'meeting'

export type Interactable = {
  id: string
  kind: InteractableKind
  label: string
  x: number
  y: number
  w: number
  h: number
  /** Opens this decision when interacted (fallback; quest talk_npc preferred) */
  decisionId?: string
  /** Matches quest step npcId (npc_pl, npc_eng, npc_cpo, npc_sup, …) */
  npcId?: string
  /** Scene copy id from content pack */
  sceneId?: string
  targetFloor?: FloorId
  /** Cast / sprite key override (e.g. char_hafsa or spr_npc_mint fallback) */
  sprite?: string
  /** Random walk within this many tiles of spawn; omit to stay put */
  wanderRadius?: number
  /** Filler chatter — random line when spoken to (no decision) */
  ambientLines?: string[]
}

export type FloorDef = {
  id: FloorId
  name: string
  /** 0 = outdoor/lobby, higher = up the building */
  level: number
  width: number
  height: number
  /** 0 wall/void, 1 floor, 2 carpet accent, 3 outdoor */
  tiles: number[][]
  spawn: { x: number; y: number }
  interactables: Interactable[]
}

const W = 24
const H = 16

function fill(base: number): number[][] {
  return Array.from({ length: H }, () => Array.from({ length: W }, () => base))
}

function rect(map: number[][], x: number, y: number, w: number, h: number, v: number) {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      if (yy >= 0 && yy < H && xx >= 0 && xx < W) map[yy][xx] = v
    }
  }
}

function frameWalls(map: number[][]) {
  for (let x = 0; x < W; x++) {
    map[0][x] = 0
    map[H - 1][x] = 0
  }
  for (let y = 0; y < H; y++) {
    map[y][0] = 0
    map[y][W - 1] = 0
  }
}

function makeOfficeFloor(carpet = 2): number[][] {
  const map = fill(1)
  frameWalls(map)
  rect(map, 2, 2, W - 4, H - 4, carpet)
  // hallway strip
  rect(map, 1, 7, W - 2, 2, 1)
  return map
}

function lobbyTiles(): number[][] {
  const map = fill(1)
  frameWalls(map)
  // outdoor plaza left
  rect(map, 1, 1, 6, H - 2, 3)
  // lobby carpet
  rect(map, 8, 2, 14, 12, 2)
  // door gap to outdoor
  map[8][7] = 1
  map[9][7] = 1
  return map
}

/** Compact cabin carved out of the standard map — walls everywhere else. */
function elevatorCabinTiles(): number[][] {
  const map = fill(0)
  // cabin interior (small room, centre of map)
  rect(map, 9, 5, 6, 6, 1)
  // control-panel column along the left wall
  rect(map, 9, 6, 1, 4, 2)
  return map
}

export const TILE = 32

export const floors: Record<FloorId, FloorDef> = {
  lobby: {
    id: 'lobby',
    name: 'Lobby & Plaza',
    level: 0,
    width: W,
    height: H,
    tiles: lobbyTiles(),
    spawn: { x: 12, y: 10 },
    interactables: [
      {
        id: 'elevator_lobby',
        kind: 'elevator',
        label: 'Elevator',
        x: 20,
        y: 7,
        w: 2,
        h: 2,
      },
      {
        id: 'door_plaza',
        kind: 'door',
        label: 'Outdoor plaza',
        x: 2,
        y: 7,
        w: 3,
        h: 3,
        sceneId: 'flavour_plaza',
      },
      {
        id: 'npc_reception',
        kind: 'npc',
        label: 'Sam · Reception',
        x: 11,
        y: 4,
        w: 2,
        h: 2,
        sprite: 'char_player_03',
        sceneId: 'flavour_reception',
        wanderRadius: 1,
      },
      {
        id: 'npc_lobby_chris',
        kind: 'npc',
        label: 'Chris · Waiting',
        x: 10,
        y: 12,
        w: 1,
        h: 1,
        sprite: 'char_player_02',
        wanderRadius: 3,
        ambientLines: [
          'Chris glances up from their phone. "Just waiting on a visitor badge. Is the coffee machine still broken?"',
          '"Interview day vibes," Chris says. "I have read the same careers page three times."',
          'Chris waves vaguely at the sofa. "If you need a place to think, this is surprisingly good for it."',
        ],
      },
      {
        id: 'npc_lobby_jordan',
        kind: 'npc',
        label: 'Jordan · Support',
        x: 4,
        y: 5,
        w: 1,
        h: 1,
        npcId: 'npc_sup',
        sprite: 'char_hafsa',
        wanderRadius: 4,
        ambientLines: [
          'Jordan sips a takeaway cup. "Plaza air fixes half my stand-up anxiety. The other half is Slack."',
          '"If anyone asks, I am on a walking one-to-one with myself," Jordan says.',
          'Jordan nods at the harbour. "Best stand-up is no stand-up. Second best is out here."',
        ],
      },
    ],
  },
  product: {
    id: 'product',
    name: 'Floor 2 — Product',
    level: 2,
    width: W,
    height: H,
    tiles: makeOfficeFloor(2),
    spawn: { x: 20, y: 8 },
    interactables: [
      {
        id: 'elevator_product',
        kind: 'elevator',
        label: 'Elevator',
        x: 20,
        y: 7,
        w: 2,
        h: 2,
      },
      {
        id: 'npc_amira',
        kind: 'npc',
        label: 'Amira · Product Lead',
        x: 6,
        y: 4,
        w: 2,
        h: 2,
        npcId: 'npc_pl',
        sprite: 'char_amira',
        decisionId: 'dec_mon_focus',
        sceneId: 'day0_focus',
        wanderRadius: 2,
      },
      {
        id: 'npc_product_casey',
        kind: 'npc',
        label: 'Casey · PM',
        x: 10,
        y: 4,
        w: 1,
        h: 1,
        sprite: 'char_player_04',
        wanderRadius: 3,
        ambientLines: [
          'Casey does not look up. "Synching two decks. If Sales asks about SMS again, I am not here."',
          '"Welcome," Casey whispers. "Pro tip: never leave sticky notes overnight. They multiply."',
          'Casey taps a laptop. "I am deep in discovery notes. Or avoiding Slack. Same energy."',
        ],
      },
      {
        id: 'npc_product_morgan',
        kind: 'npc',
        label: 'Morgan · Design',
        x: 16,
        y: 6,
        w: 1,
        h: 1,
        sprite: 'char_leo',
        wanderRadius: 4,
        ambientLines: [
          'Morgan points at the war room glass. "We circled SMS v2, then crossed it out. Progress."',
          '"Coffee first, critique second," Morgan says, clutching a mug.',
          'Morgan shrugs. "If anyone needs me, I am emotionally in Figma."',
        ],
      },
      {
        id: 'meeting_product',
        kind: 'meeting',
        label: 'Product war room',
        x: 14,
        y: 3,
        w: 4,
        h: 3,
        sceneId: 'flavour_war_room',
      },
      {
        id: 'desk_player',
        kind: 'desk',
        label: 'Your desk',
        x: 5,
        y: 11,
        w: 2,
        h: 2,
      },
    ],
  },
  engineering: {
    id: 'engineering',
    name: 'Floor 3 — Engineering',
    level: 3,
    width: W,
    height: H,
    tiles: makeOfficeFloor(1),
    spawn: { x: 20, y: 8 },
    interactables: [
      {
        id: 'elevator_eng',
        kind: 'elevator',
        label: 'Elevator',
        x: 20,
        y: 7,
        w: 2,
        h: 2,
      },
      {
        id: 'npc_priya',
        kind: 'npc',
        label: 'Priya · Eng Lead',
        x: 8,
        y: 5,
        w: 2,
        h: 2,
        npcId: 'npc_eng',
        sprite: 'char_priya',
        decisionId: 'dec_eng_chat',
        sceneId: 'eng_chat',
        wanderRadius: 2,
      },
      {
        id: 'npc_eng_riley',
        kind: 'npc',
        label: 'Riley · Eng',
        x: 5,
        y: 10,
        w: 1,
        h: 1,
        sprite: 'char_player_05',
        wanderRadius: 3,
        ambientLines: [
          'Riley stares at a terminal. "Deploying to staging. Or staring. Hard to tell from here."',
          '"If Sales promised SMS v2, I did not hear it," Riley says flatly.',
          'Riley lifts a mug. "This is my third coffee. Do not ask about the build."',
        ],
      },
      {
        id: 'npc_eng_avery',
        kind: 'npc',
        label: 'Avery · Snacks',
        x: 17,
        y: 12,
        w: 1,
        h: 1,
        sprite: 'char_player_06',
        wanderRadius: 3,
        ambientLines: [
          'Avery guards the snack bowl. "Label your oat milk. I am not joking."',
          '"Kitchen diplomacy," Avery says. "I negotiate granola like a roadmap."',
          'Avery offers a half-smile. "Take a snack before Product finishes them. Again."',
        ],
      },
      {
        id: 'kitchen',
        kind: 'door',
        label: 'Kitchen / snacks',
        x: 15,
        y: 11,
        w: 3,
        h: 2,
        sceneId: 'flavour_kitchen_snack',
      },
    ],
  },
  meetings: {
    id: 'meetings',
    name: 'Floor 4 — Meetings',
    level: 4,
    width: W,
    height: H,
    tiles: makeOfficeFloor(2),
    spawn: { x: 20, y: 8 },
    interactables: [
      {
        id: 'elevator_meet',
        kind: 'elevator',
        label: 'Elevator',
        x: 20,
        y: 7,
        w: 2,
        h: 2,
      },
      {
        id: 'npc_dylan',
        kind: 'npc',
        label: 'Dylan · CPO',
        x: 10,
        y: 5,
        w: 2,
        h: 2,
        npcId: 'npc_cpo',
        sprite: 'char_dylan',
        decisionId: 'dec_cpo_checkin',
        sceneId: 'cpo_checkin',
        wanderRadius: 2,
      },
      {
        id: 'npc_meet_taylor',
        kind: 'npc',
        label: 'Taylor · Ops',
        x: 16,
        y: 12,
        w: 1,
        h: 1,
        sprite: 'char_player_03',
        wanderRadius: 3,
        ambientLines: [
          'Taylor scrolls a calendar. "I am early for a meeting that will start late. Classic."',
          '"Boardroom air does something to people," Taylor murmurs. "They start saying lighthouse."',
          'Taylor shrugs. "If you need a quiet corner, the sofa is surprisingly political-neutral."',
        ],
      },
      {
        id: 'npc_meet_quinn',
        kind: 'npc',
        label: 'Quinn · Sales',
        x: 18,
        y: 4,
        w: 1,
        h: 1,
        sprite: 'char_jordan',
        wanderRadius: 4,
        ambientLines: [
          'Quinn grins. "Lighthouse account loves a crisp narrative. Also loves SMS. Just saying."',
          '"Between us," Quinn whispers, "Engineering is less keen on my roadmap vibes."',
          'Quinn checks Slack. "I am not pitching you. I am ambiently pitching the hallway."',
        ],
      },
      {
        id: 'boardroom',
        kind: 'meeting',
        label: 'Boardroom',
        x: 4,
        y: 3,
        w: 5,
        h: 4,
        sceneId: 'flavour_boardroom',
      },
    ],
  },
  elevator: {
    id: 'elevator',
    name: 'Elevator',
    level: -1,
    width: W,
    height: H,
    tiles: elevatorCabinTiles(),
    spawn: { x: 12, y: 8 },
    interactables: [
      {
        id: 'floor_btn_lobby',
        kind: 'elevator',
        label: 'G · Lobby',
        x: 9,
        y: 6,
        w: 1,
        h: 1,
        targetFloor: 'lobby',
      },
      {
        id: 'floor_btn_product',
        kind: 'elevator',
        label: '2 · Product',
        x: 9,
        y: 7,
        w: 1,
        h: 1,
        targetFloor: 'product',
      },
      {
        id: 'floor_btn_eng',
        kind: 'elevator',
        label: '3 · Engineering',
        x: 9,
        y: 8,
        w: 1,
        h: 1,
        targetFloor: 'engineering',
      },
      {
        id: 'floor_btn_meet',
        kind: 'elevator',
        label: '4 · Meetings',
        x: 9,
        y: 9,
        w: 1,
        h: 1,
        targetFloor: 'meetings',
      },
    ],
  },
}

/** Destination floors only — cabin is transit, not in the cycle. */
export const floorOrder: FloorId[] = ['lobby', 'product', 'engineering', 'meetings']
