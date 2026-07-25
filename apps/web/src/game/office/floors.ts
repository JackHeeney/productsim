export type FloorId =
  | "lobby"
  | "product"
  | "engineering"
  | "meetings"
  | "elevator";

export type InteractableKind =
  | "npc"
  | "elevator"
  | "door"
  | "desk"
  | "meeting"
  | "note";

export type Interactable = {
  id: string;
  kind: InteractableKind;
  /** Floating office tag — prefer role / place (e.g. Product Lead · Floor 2). */
  label: string;
  /** Personal name for dialogue headers; floating label stays role-first. */
  name?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Opens this decision when interacted (fallback; quest talk_npc preferred) */
  decisionId?: string;
  /** Matches quest step npcId (npc_pl, npc_eng, npc_cpo, npc_sup, …) */
  npcId?: string;
  /** Scene copy id from content pack */
  sceneId?: string;
  targetFloor?: FloorId;
  /** Cast / sprite key override (e.g. char_hafsa or spr_npc_mint fallback) */
  sprite?: string;
  /** Random walk within this many tiles of spawn; omit to stay put */
  wanderRadius?: number;
  /** Filler chatter — random line when spoken to (no decision) */
  ambientLines?: string[];
};

/** Dialogue header: "Amira · Product Lead" from name + floating role tag. */
export function dialogueSpeaker(item: Pick<Interactable, "name" | "label">): string {
  if (!item.name) return item.label;
  const role = item.label.split("·")[0]?.trim() || item.label;
  return `${item.name} · ${role}`;
}

export type FloorDef = {
  id: FloorId;
  name: string;
  /** 0 = outdoor/lobby, higher = up the building */
  level: number;
  width: number;
  height: number;
  /** 0 wall/void, 1 floor, 2 carpet accent, 3 outdoor, 4 wood */
  tiles: number[][];
  spawn: { x: number; y: number };
  interactables: Interactable[];
};

const W = 24;
const H = 16;

function fill(base: number): number[][] {
  return Array.from({ length: H }, () => Array.from({ length: W }, () => base));
}

function rect(
  map: number[][],
  x: number,
  y: number,
  w: number,
  h: number,
  v: number,
) {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      if (yy >= 0 && yy < H && xx >= 0 && xx < W) map[yy][xx] = v;
    }
  }
}

function frameWalls(map: number[][]) {
  for (let x = 0; x < W; x++) {
    map[0][x] = 0;
    map[H - 1][x] = 0;
  }
  for (let y = 0; y < H; y++) {
    map[y][0] = 0;
    map[y][W - 1] = 0;
  }
}

function makeOfficeFloor(carpet = 2): number[][] {
  const map = fill(1);
  frameWalls(map);
  rect(map, 2, 2, W - 4, H - 4, carpet);
  // hallway strip
  rect(map, 1, 7, W - 2, 2, 1);
  return map;
}

/** Draw the perimeter walls of a room rect, then carve out door tiles. */
function roomOutline(
  map: number[][],
  x: number,
  y: number,
  w: number,
  h: number,
  doors: ReadonlyArray<readonly [number, number]> = [],
) {
  for (let xx = x; xx < x + w; xx++) {
    if (map[y]?.[xx] !== undefined) map[y][xx] = 0;
    if (map[y + h - 1]?.[xx] !== undefined) map[y + h - 1][xx] = 0;
  }
  for (let yy = y; yy < y + h; yy++) {
    if (map[yy]?.[x] !== undefined) map[yy][x] = 0;
    if (map[yy]?.[x + w - 1] !== undefined) map[yy][x + w - 1] = 0;
  }
  for (const [dx, dy] of doors) {
    if (map[dy]?.[dx] !== undefined) map[dy][dx] = 1;
  }
}

/** Product floor: glass-walled war room in the top-right, door onto the hallway. */
function productTiles(): number[][] {
  const map = makeOfficeFloor(2);
  // Door gap must match the two glass door sprites (x=15–16).
  roomOutline(map, 12, 0, 8, 8, [
    [15, 7],
    [16, 7],
  ]);
  rect(map, 13, 1, 6, 6, 2);
  return map;
}

/** Engineering floor: kitchen in the bottom-right with a wooden floor. */
function engineeringTiles(): number[][] {
  const map = makeOfficeFloor(1);
  // North wall sits on the hallway; leave elevator bank (x=20–21, y=7) free.
  roomOutline(map, 13, 8, 11, 8, [
    [15, 8],
    [16, 8],
  ]);
  rect(map, 14, 9, 9, 6, 4);
  return map;
}

/** Meetings floor: enclosed boardroom in the top-left, door onto the hallway. */
function meetingsTiles(): number[][] {
  const map = makeOfficeFloor(2);
  roomOutline(map, 0, 0, 12, 9, [
    [5, 8],
    [6, 8],
  ]);
  rect(map, 1, 1, 10, 7, 2);
  return map;
}

function lobbyTiles(): number[][] {
  const map = fill(1)
  frameWalls(map)
  // outdoor plaza left
  rect(map, 1, 1, 6, H - 2, 3)
  // lobby carpet
  rect(map, 8, 2, 14, 12, 2)
  // Solid wall between plaza and lobby — only the door is passable
  for (let y = 1; y < H - 1; y++) {
    map[y][7] = 0
  }
  map[8][7] = 1
  map[9][7] = 1
  // Exit doorway in the south wall (bottom middle of the lobby)
  map[H - 1][14] = 2
  map[H - 1][15] = 2
  return map
}

/** Compact cabin carved out of the standard map — walls everywhere else. */
function elevatorCabinTiles(): number[][] {
  const map = fill(0);
  // cabin interior (small room, centre of map)
  rect(map, 9, 5, 6, 6, 1);
  // control-panel column along the left wall
  rect(map, 9, 6, 1, 4, 2);
  return map;
}

export const TILE = 32;

export const floors: Record<FloorId, FloorDef> = {
  lobby: {
    id: "lobby",
    name: "Lobby & Plaza",
    level: 0,
    width: W,
    height: H,
    tiles: lobbyTiles(),
    spawn: { x: 12, y: 10 },
    interactables: [
      {
        id: "elevator_lobby",
        kind: "elevator",
        label: "Elevator",
        x: 20,
        y: 7,
        w: 2,
        h: 2,
      },
      {
        id: "door_plaza",
        kind: "door",
        label: "Outdoor plaza",
        x: 2,
        y: 7,
        w: 3,
        h: 3,
        sceneId: "flavour_plaza",
      },
      {
        id: "door_exit",
        kind: "door",
        label: "Entrance / Exit",
        x: 14,
        y: 13,
        w: 2,
        h: 3,
      },
      {
        id: "npc_reception",
        kind: "npc",
        label: "Reception",
        name: "Sam",
        x: 11,
        y: 4,
        w: 2,
        h: 2,
        sprite: "char_player_03",
        sceneId: "flavour_reception",
        wanderRadius: 1,
      },
      {
        id: "npc_lobby_chris",
        kind: "npc",
        label: "Visitor",
        name: "Chris",
        x: 10,
        y: 12,
        w: 1,
        h: 1,
        sprite: "char_player_02",
        wanderRadius: 3,
        ambientLines: [
          'Chris glances up from their phone. "Just waiting on a visitor badge. Is the coffee machine still broken?"',
          '"Interview day vibes," Chris says. "I have read the same careers page three times."',
          'Chris waves vaguely at the sofa. "If you need a place to think, this is surprisingly good for it."',
        ],
      },
      {
        id: "npc_lobby_jordan",
        kind: "npc",
        label: "Support · Plaza",
        name: "Jordan",
        x: 4,
        y: 5,
        w: 1,
        h: 1,
        npcId: "npc_sup",
        sprite: "char_hafsa",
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
    id: "product",
    name: "Floor 2 — Product",
    level: 2,
    width: W,
    height: H,
    tiles: productTiles(),
    spawn: { x: 20, y: 12 },
    interactables: [
      {
        id: "elevator_product",
        kind: "elevator",
        label: "Elevator",
        x: 20,
        y: 12,
        w: 2,
        h: 2,
      },
      {
        id: "npc_amira",
        kind: "npc",
        label: "Product Lead · Floor 2",
        name: "Amira",
        x: 6,
        y: 4,
        w: 2,
        h: 2,
        npcId: "npc_pl",
        sprite: "char_amira",
        decisionId: "dec_mon_focus",
        sceneId: "day0_focus",
        wanderRadius: 2,
      },
      {
        id: "npc_product_casey",
        kind: "npc",
        label: "PM · Floor 2",
        name: "Casey",
        x: 10,
        y: 4,
        w: 1,
        h: 1,
        sprite: "char_player_04",
        wanderRadius: 3,
        ambientLines: [
          'Casey does not look up. "Synching two decks. If Sales asks about SMS again, I am not here."',
          '"Welcome," Casey whispers. "Pro tip: never leave sticky notes overnight. They multiply."',
          'Casey taps a laptop. "I am deep in discovery notes. Or avoiding Slack. Same energy."',
        ],
      },
      {
        id: "npc_product_morgan",
        kind: "npc",
        label: "Design · Floor 2",
        name: "Morgan",
        x: 15,
        y: 3,
        w: 1,
        h: 1,
        sprite: "char_leo",
        wanderRadius: 1,
        ambientLines: [
          'Morgan points at the sticky wall. "We circled SMS v2, then crossed it out. Progress."',
          '"Coffee first, critique second," Morgan says, clutching a mug.',
          'Morgan shrugs. "If anyone needs me, I am emotionally in Figma."',
        ],
      },
      {
        id: "npc_war_samir",
        kind: "npc",
        label: "Analytics · Floor 2",
        name: "Samir",
        x: 17,
        y: 4,
        w: 1,
        h: 1,
        sprite: "char_player_05",
        wanderRadius: 1,
        ambientLines: [
          'Samir leans on a chair. "I am not in a meeting. I am ambiently adjacent to one."',
          '"The funnel chart on the board is optimistic," Samir murmurs. "Charming, even."',
          'Samir offers you a sticky pad. "Evidence > vibes. Also snacks. But mostly evidence."',
        ],
      },
      {
        id: "meeting_product",
        kind: "meeting",
        label: "War room table",
        x: 15,
        y: 3,
        w: 4,
        h: 2,
        sceneId: "flavour_war_room",
      },
      {
        id: "note_war_glass",
        kind: "note",
        label: "Sticky wall",
        x: 13,
        y: 2,
        w: 1,
        h: 1,
        sceneId: "flavour_war_note_wall",
      },
      {
        id: "note_war_plan",
        kind: "note",
        label: "Thin-slice sticky",
        x: 18,
        y: 2,
        w: 1,
        h: 1,
        sceneId: "flavour_war_note_plan",
      },
      {
        id: "note_war_funnel",
        kind: "note",
        label: "Funnel sticky",
        x: 13,
        y: 4,
        w: 1,
        h: 1,
        sceneId: "flavour_war_note_funnel",
      },
      {
        id: "desk_player",
        kind: "desk",
        label: "Your desk",
        x: 5,
        y: 11,
        w: 2,
        h: 2,
      },
    ],
  },
  engineering: {
    id: "engineering",
    name: "Floor 3 — Engineering",
    level: 3,
    width: W,
    height: H,
    tiles: engineeringTiles(),
    spawn: { x: 20, y: 3 },
    interactables: [
      {
        id: "elevator_eng",
        kind: "elevator",
        label: "Elevator",
        x: 20,
        y: 1,
        w: 2,
        h: 2,
      },
      {
        id: "npc_priya",
        kind: "npc",
        label: "Eng Lead · Floor 3",
        name: "Priya",
        x: 8,
        y: 5,
        w: 2,
        h: 2,
        npcId: "npc_eng",
        sprite: "char_priya",
        decisionId: "dec_eng_chat",
        sceneId: "eng_chat",
        wanderRadius: 2,
      },
      {
        id: "npc_eng_riley",
        kind: "npc",
        label: "Engineer · Floor 3",
        name: "Riley",
        x: 5,
        y: 10,
        w: 1,
        h: 1,
        sprite: "char_player_05",
        wanderRadius: 3,
        ambientLines: [
          'Riley stares at a terminal. "Deploying to staging. Or staring. Hard to tell from here."',
          '"If Sales promised SMS v2, I did not hear it," Riley says flatly.',
          'Riley lifts a mug. "This is my third coffee. Do not ask about the build."',
        ],
      },
      {
        id: "npc_eng_avery",
        kind: "npc",
        label: "Kitchen · Floor 3",
        name: "Avery",
        x: 18,
        y: 12,
        w: 1,
        h: 1,
        sprite: "char_player_06",
        wanderRadius: 1,
        ambientLines: [
          'Avery guards the snack bowl. "Label your oat milk. I am not joking."',
          '"Kitchen diplomacy," Avery says. "I negotiate granola like a roadmap."',
          'Avery offers a half-smile. "Take a snack before Product finishes them. Again."',
        ],
      },
      {
        id: "npc_kitchen_nadia",
        kind: "npc",
        label: "Marketing · Floor 3",
        name: "Nadia",
        x: 20,
        y: 13,
        w: 1,
        h: 1,
        sprite: "char_player_02",
        wanderRadius: 1,
        ambientLines: [
          'Nadia cradles a mug by the kitchen table. "This is a meeting. With myself. It is going well."',
          '"The coffee machine respects no one," Nadia says. "That is why we trust it."',
          'Nadia gestures at the fridge. "Whoever ate the hummus — we know. We all know."',
        ],
      },
      {
        id: "npc_kitchen_devon",
        kind: "npc",
        label: "Engineer · Floor 3",
        name: "Devon",
        x: 16,
        y: 13,
        w: 1,
        h: 1,
        sprite: "char_player_03",
        wanderRadius: 1,
        ambientLines: [
          'Devon is mid-stretch on the sofa. "Stand-up was virtual. Recovery is mandatory."',
          '"I am not hiding," Devon says. "I am load-balancing my social battery."',
          'Devon nods at the coffee machine. "Third cup. Do not tell Priya."',
        ],
      },
      {
        id: "kitchen",
        kind: "door",
        label: "Snack bowl",
        x: 18,
        y: 10,
        w: 2,
        h: 1,
        sceneId: "flavour_kitchen_snack",
      },
      {
        id: "coffee_machine",
        kind: "door",
        label: "Coffee machine",
        x: 14,
        y: 10,
        w: 1,
        h: 1,
      },
      {
        id: "note_fridge",
        kind: "note",
        label: "Fridge note",
        x: 22,
        y: 10,
        w: 1,
        h: 1,
        sceneId: "flavour_fridge_note",
      },
      {
        id: "note_kitchen_menu",
        kind: "note",
        label: "Kitchen menu sticky",
        x: 15,
        y: 9,
        w: 1,
        h: 1,
        sceneId: "flavour_kitchen_menu",
      },
    ],
  },
  meetings: {
    id: "meetings",
    name: "Floor 4 — Meetings",
    level: 4,
    width: W,
    height: H,
    tiles: meetingsTiles(),
    spawn: { x: 20, y: 3 },
    interactables: [
      {
        id: "elevator_meet",
        kind: "elevator",
        label: "Elevator",
        x: 20,
        y: 1,
        w: 2,
        h: 2,
      },
      {
        id: "npc_dylan",
        kind: "npc",
        label: "CPO · Floor 4",
        name: "Dylan",
        x: 7,
        y: 4,
        w: 1,
        h: 1,
        npcId: "npc_cpo",
        sprite: "char_dylan",
        decisionId: "dec_cpo_checkin",
        sceneId: "cpo_checkin",
        wanderRadius: 1,
      },
      {
        id: "npc_board_noor",
        kind: "npc",
        label: "Finance · Floor 4",
        name: "Noor",
        x: 3,
        y: 5,
        w: 1,
        h: 1,
        sprite: "char_hafsa",
        ambientLines: [
          'Noor taps a spreadsheet. "Every board deck is a haiku about burn rate, if you squint."',
          '"We are pre-reading the pre-read," Noor says, not unhappily.',
          'Noor lowers their voice. "If Dylan says lighthouse one more time, I owe Priya a fiver."',
        ],
      },
      {
        id: "npc_board_elliot",
        kind: "npc",
        label: "Legal · Floor 4",
        name: "Elliot",
        x: 5,
        y: 2,
        w: 1,
        h: 1,
        sprite: "char_player_05",
        ambientLines: [
          'Elliot underlines something twice. "Committed and explored are different words. I checked."',
          '"I am here to make sure the sentence is survivable," Elliot says.',
          'Elliot glances at the screen. "Last week\'s deck. Still warm."',
        ],
      },
      {
        id: "npc_board_kai",
        kind: "npc",
        label: "Strategy · Floor 4",
        name: "Kai",
        x: 9,
        y: 5,
        w: 1,
        h: 1,
        sprite: "char_player_04",
        wanderRadius: 1,
        ambientLines: [
          'Kai sips quietly at the side table. "I am here for the meeting. Also the biscuits."',
          '"Board meetings are theatre," Kai whispers. "I have excellent seats."',
          'Kai nods at the agenda stickies. "Item three is always where the real meeting starts."',
        ],
      },
      {
        id: "npc_meet_taylor",
        kind: "npc",
        label: "Ops · Floor 4",
        name: "Taylor",
        x: 16,
        y: 12,
        w: 1,
        h: 1,
        sprite: "char_player_03",
        wanderRadius: 3,
        ambientLines: [
          'Taylor scrolls a calendar. "I am early for a meeting that will start late. Classic."',
          '"Boardroom air does something to people," Taylor murmurs. "They start saying lighthouse."',
          'Taylor shrugs. "If you need a quiet corner, the sofa is surprisingly political-neutral."',
        ],
      },
      {
        id: "npc_meet_quinn",
        kind: "npc",
        label: "Sales · Floor 4",
        name: "Quinn",
        x: 18,
        y: 4,
        w: 1,
        h: 1,
        sprite: "char_jordan",
        wanderRadius: 4,
        ambientLines: [
          'Quinn grins. "Lighthouse account loves a crisp narrative. Also loves SMS. Just saying."',
          '"Between us," Quinn whispers, "Engineering is less keen on my roadmap vibes."',
          'Quinn checks Slack. "I am not pitching you. I am ambiently pitching the hallway."',
        ],
      },
      {
        id: "boardroom",
        kind: "meeting",
        label: "Board table",
        x: 2,
        y: 3,
        w: 7,
        h: 2,
        sceneId: "flavour_boardroom",
      },
      {
        id: "note_board_agenda",
        kind: "note",
        label: "Agenda stickies",
        x: 1,
        y: 1,
        w: 1,
        h: 1,
        sceneId: "flavour_board_agenda",
      },
      {
        id: "note_board_decision",
        kind: "note",
        label: "Decision sticky",
        x: 10,
        y: 2,
        w: 1,
        h: 1,
        sceneId: "flavour_board_decision",
      },
    ],
  },
  elevator: {
    id: "elevator",
    name: "Elevator",
    level: -1,
    width: W,
    height: H,
    tiles: elevatorCabinTiles(),
    spawn: { x: 12, y: 8 },
    interactables: [
      {
        id: "floor_btn_lobby",
        kind: "elevator",
        label: "G",
        x: 9,
        y: 6,
        w: 1,
        h: 1,
        targetFloor: "lobby",
      },
      {
        id: "floor_btn_product",
        kind: "elevator",
        label: "2",
        x: 9,
        y: 7,
        w: 1,
        h: 1,
        targetFloor: "product",
      },
      {
        id: "floor_btn_eng",
        kind: "elevator",
        label: "3",
        x: 9,
        y: 8,
        w: 1,
        h: 1,
        targetFloor: "engineering",
      },
      {
        id: "floor_btn_meet",
        kind: "elevator",
        label: "4",
        x: 9,
        y: 9,
        w: 1,
        h: 1,
        targetFloor: "meetings",
      },
    ],
  },
};

/** Short names shown beside cabin floor buttons. */
export const elevatorFloorNames: Record<
  Exclude<FloorId, "elevator">,
  string
> = {
  lobby: "Lobby",
  product: "Product",
  engineering: "Engineering",
  meetings: "Meetings",
};

/** Destination floors only — cabin is transit, not in the cycle. */
export const floorOrder: FloorId[] = [
  "lobby",
  "product",
  "engineering",
  "meetings",
];
