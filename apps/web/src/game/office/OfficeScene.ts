import * as Phaser from "phaser";
import {
  TILE,
  floors,
  elevatorFloorNames,
  type FloorId,
  type Interactable,
} from "./floors";
import { ensureOfficeTextures } from "./pixelArt";
import {
  castForInteractable,
  charTex,
  facingFromVelocity,
  playCastAnim,
  queueOfficeAssetLoad,
  registerCharacterAnimations,
  type CastKey,
} from "./gameAssets";

export type OfficeBridge = {
  onPrompt: (item: Interactable | null) => void;
  onFloorChange: (floorId: FloorId, floorName: string) => void;
  onInteract: (item: Interactable) => void;
};

type NpcAgent = {
  item: Interactable;
  cast: CastKey;
  sprite: Phaser.Physics.Arcade.Sprite;
  label: Phaser.GameObjects.Text;
  mode: "idle" | "walk";
  idleUntil: number;
  targetX: number;
  targetY: number;
  homeX: number;
  homeY: number;
  wanderRadius: number;
};

function tileKeyFor(v: number, floorId: FloorId) {
  if (v === 0) {
    if (floorId === "meetings") return "tile_wall_wood";
    if (floorId === "elevator") return "tile_wall_base";
    return "tile_wall";
  }
  if (v === 3) return "tile_outdoor";
  if (v === 4) return "tile_wood";
  if (floorId === "lobby" && v === 2) return "tile_marble";
  if (floorId === "elevator") {
    if (v === 2) return "tile_carpet_blue";
    return "tile_concrete";
  }
  if (floorId === "engineering" && v === 1) return "tile_carpet";
  if (v === 2) return "tile_carpet_blue";
  if (floorId === "product") return "tile_carpet";
  return "tile_carpet";
}

function placeTile(
  scene: Phaser.Scene,
  key: string,
  x: number,
  y: number,
  depth = 0,
) {
  const img = scene.add
    .image(x * TILE, y * TILE, key)
    .setOrigin(0, 0)
    .setDepth(depth);
  const src = scene.textures.get(key).getSourceImage() as {
    width?: number;
  } | null;
  const native = src?.width ?? TILE;
  if (native !== TILE) img.setDisplaySize(TILE, TILE);
  return img;
}

function decorateFloor(
  scene: Phaser.Scene,
  floorId: FloorId,
  floor: (typeof floors)[FloorId],
) {
  const add = (
    tex: string,
    x: number,
    y: number,
    depth = 3,
    displayWidth?: number,
    displayHeight?: number,
  ) => {
    const img = scene.add
      .image(x * TILE, y * TILE, tex)
      .setOrigin(0, 0)
      .setDepth(depth);
    if (displayWidth && displayHeight)
      img.setDisplaySize(displayWidth, displayHeight);
    return img;
  };

  // Window strip along the north wall
  for (let x = 2; x < floor.width - 2; x++) {
    if (floor.tiles[0][x] === 0 && floor.tiles[1]?.[x] !== 0) {
      const win =
        floorId === "meetings"
          ? "tile_window_closed"
          : x % 3 === 0
            ? "tile_window_open"
            : "tile_window";
      placeTile(scene, win, x, 0, 1);
    }
  }

  if (floorId === "lobby") {
    add("prop_reception", 10, 3, 4);
    add("prop_plant", 8, 3, 4);
    add("prop_plant", 16, 3, 4);
    add("prop_sofa", 9, 11, 4);
    add("prop_plant", 3, 4, 4);
    add("prop_plant", 3, 11, 4);
    // Plaza doorway in the dividing wall (only passable tiles between lobby & plaza)
    add("prop_door_glass", 7, 8, 5, 32, 32);
    add("prop_door_glass", 7, 9, 5, 32, 32);
    // Exit doorway — bottom middle of the lobby south wall
    add("prop_door_glass", 14, 15, 5, 32, 32);
    add("prop_door_glass", 15, 15, 5, 32, 32);
    scene.add
      .text(2 * TILE, 6 * TILE + 4, "Plaza", {
        fontFamily: "IBM Plex Sans, sans-serif",
        fontSize: "10px",
        color: "#f8fafc",
        backgroundColor: "#0f172acc",
        padding: { x: 4, y: 2 },
      })
      .setDepth(8);
    scene.add
      .text(14 * TILE + 4, 13 * TILE + 4, "Exit", {
        fontFamily: "IBM Plex Sans, sans-serif",
        fontSize: "10px",
        color: "#f8fafc",
        backgroundColor: "#0f172acc",
        padding: { x: 4, y: 2 },
      })
      .setDepth(8);
  }
  if (floorId === "product") {
    add("prop_desk", 4, 3, 4);
    add("prop_chair", 5, 4, 4);
    add("prop_desk", 9, 3, 4);
    add("prop_chair", 10, 4, 4);
    add("prop_desk_empty", 4, 10, 4);
    add("prop_chair", 5, 11, 4);
    add("prop_laptop", 4.6, 10.2, 5);
    add("prop_plant", 11, 10, 4);
    add("prop_filing", 12.2, 9.5, 4);
    add("prop_bookshelf", 1.2, 3.2, 4);
    // War room — glass doors aligned with wall openings at x=15–16
    add("prop_door_glass", 15, 7, 5, 32, 32);
    add("prop_door_glass", 16, 7, 5, 32, 32);
    // Whiteboards on the north interior wall (clear of the west wall at x=12)
    add("prop_whiteboard", 14.2, 0.35, 4);
    add("prop_whiteboard", 16.5, 0.35, 4);
    add("prop_table", 13.8, 3.2, 4);
    add("prop_table", 15.6, 3.2, 4);
    add("prop_chair", 13.8, 2.7, 4);
    add("prop_chair", 15.2, 2.7, 4);
    add("prop_chair", 16.6, 2.7, 4);
    add("prop_chair", 14, 4, 4);
    add("prop_chair", 15.6, 4, 4);
    add("prop_chair", 17, 4, 4);
    add("prop_plant", 17.2, 5.2, 4);
    add("prop_mug", 15.2, 3.1, 5);
    scene.add
      .text(15 * TILE, 7 * TILE - 10, "War room", {
        fontFamily: "IBM Plex Sans, sans-serif",
        fontSize: "10px",
        color: "#f8fafc",
        backgroundColor: "#0f172acc",
        padding: { x: 4, y: 2 },
      })
      .setDepth(8);
  }
  if (floorId === "engineering") {
    add("prop_desk", 4, 3, 4);
    add("prop_desk", 9, 3, 4);
    add("prop_desk", 4, 9, 4);
    add("prop_desk", 9, 9, 4);
    add("prop_plant", 12, 4, 4);
    // Kitchen — enter through the glass door
    add("prop_door_glass", 15, 8, 5, 32, 32);
    add("prop_door_glass", 16, 8, 5, 32, 32);
    add("prop_counter", 14, 9.9, 4);
    add("prop_counter", 16, 9.9, 4);
    add("prop_counter", 18, 9.9, 4);
    add("prop_coffee", 14.15, 9.35, 5);
    add("prop_water_cooler", 15.4, 9.3, 5);
    add("prop_snack_bowl", 18.3, 9.55, 5);
    add("prop_fridge", 21.2, 9.4, 4);
    add("prop_printer", 12.2, 10.2, 4);
    add("prop_trash", 20.4, 12.8, 5);
    add("prop_table", 17.5, 12.2, 4);
    add("prop_chair", 17.6, 11.3, 4);
    add("prop_chair", 19, 13.2, 4);
    add("prop_sofa", 14.2, 12.6, 4);
    add("prop_mug", 18.2, 12.1, 5);
    add("prop_plant", 21.6, 13.2, 4);
    scene.add
      .text(15 * TILE, 8 * TILE - 10, "Kitchen", {
        fontFamily: "IBM Plex Sans, sans-serif",
        fontSize: "10px",
        color: "#f8fafc",
        backgroundColor: "#0f172acc",
        padding: { x: 4, y: 2 },
      })
      .setDepth(8);
  }
  if (floorId === "meetings") {
    // Boardroom — enter through the wood door
    add("prop_door_wood", 5, 8, 5, 32, 32);
    add("prop_door_wood", 6, 8, 5, 32, 32);
    add("prop_screen_board", 3.2, 0.35, 4);
    add("prop_screen_board", 6.5, 0.35, 4);
    add("prop_table", 2.5, 3.1, 4);
    add("prop_table", 4.5, 3.1, 4);
    add("prop_table", 6.5, 3.1, 4);
    add("prop_chair", 2.6, 2.1, 4);
    add("prop_chair", 4.2, 2.1, 4);
    add("prop_chair", 5.8, 2.1, 4);
    add("prop_chair", 7.4, 2.1, 4);
    add("prop_chair", 2.6, 4.5, 4);
    add("prop_chair", 4.2, 4.5, 4);
    add("prop_chair", 5.8, 4.5, 4);
    add("prop_chair", 7.4, 4.5, 4);
    add("prop_plant", 9.8, 1.1, 4);
    add("prop_mug", 5.2, 3, 5);
    add("prop_sofa", 1.2, 6.2, 4);
    // Open floor lounge
    add("prop_table", 14, 5, 4);
    add("prop_chair", 14.4, 4, 4);
    add("prop_chair", 15.8, 6.4, 4);
    add("prop_plant", 17, 3, 4);
    add("prop_sofa", 15, 11, 4);
    scene.add
      .text(5 * TILE, 8 * TILE - 10, "Boardroom", {
        fontFamily: "IBM Plex Sans, sans-serif",
        fontSize: "10px",
        color: "#f8fafc",
        backgroundColor: "#0f172acc",
        padding: { x: 4, y: 2 },
      })
      .setDepth(8);
  }
  if (floorId === "elevator") {
    add("prop_elev", 8, 5, 4, 40, 48);
    add("prop_elev_open", 14, 5, 4, 40, 48);
    add("prop_elev_marker", 11, 6, 5, 32, 32);
  }
  if (floorId === "lobby") {
    add("prop_water_cooler", 17.2, 4, 4);
    add("prop_trash", 18.4, 11.5, 5);
    add("prop_bookshelf", 19.2, 3.2, 4);
  }
  if (floorId === "product") {
    add("prop_sticky", 5.2, 3.4, 5);
    add("prop_desktop_pc", 9.8, 2.6, 5);
    add("prop_trash", 3.2, 12.4, 5);
  }
  if (floorId === "engineering") {
    add("prop_vending", 19.5, 9.2, 4);
    add("prop_desktop_pc", 5.2, 2.6, 5);
    add("prop_sticky", 9.5, 3.3, 5);
  }
}

export class OfficeScene extends Phaser.Scene {
  private bridge!: OfficeBridge;
  private floorId: FloorId = "lobby";
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerCast: CastKey = "player_01";
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private interactKey!: Phaser.Input.Keyboard.Key;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private nearby: Interactable | null = null;
  private interactables: Interactable[] = [];
  private npcAgents: NpcAgent[] = [];
  private walkable: { x: number; y: number }[] = [];

  constructor() {
    super({ key: "OfficeScene" });
  }

  init(data: { bridge: OfficeBridge; startFloor?: FloorId }) {
    this.bridge = data.bridge;
    this.floorId = data.startFloor ?? "lobby";
  }

  preload() {
    // Scene restart reuses the texture cache — skip re-fetch.
    if (!this.textures.exists("tile_carpet")) {
      queueOfficeAssetLoad(this);
    }
  }

  create() {
    ensureOfficeTextures(this, TILE);
    registerCharacterAnimations(this);

    const floor = floors[this.floorId];
    this.interactables = floor.interactables;
    this.npcAgents = [];
    this.walkable = [];

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        if (floor.tiles[y][x] !== 0) this.walkable.push({ x, y });
      }
    }

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        const v = floor.tiles[y][x];
        placeTile(this, tileKeyFor(v, this.floorId), x, y, 0);
      }
    }

    decorateFloor(this, this.floorId, floor);

    this.walls = this.physics.add.staticGroup();
    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        if (floor.tiles[y][x] === 0) {
          const block = this.add.rectangle(
            x * TILE + TILE / 2,
            y * TILE + TILE / 2,
            TILE,
            TILE,
            0x000000,
            0,
          );
          this.physics.add.existing(block, true);
          this.walls.add(block);
        }
      }
    }

    for (const item of floor.interactables) {
      if (item.kind === "elevator" && item.targetFloor) {
        this.add
          .image(item.x * TILE + 4, item.y * TILE + 4, "prop_floor_btn")
          .setOrigin(0, 0)
          .setDepth(5);
        const destName =
          item.targetFloor !== "elevator"
            ? elevatorFloorNames[item.targetFloor]
            : "";
        this.add
          .text(
            item.x * TILE + 28,
            item.y * TILE + 6,
            `Floor ${item.label} · ${destName}`,
            {
              fontFamily: "IBM Plex Sans, sans-serif",
              fontSize: "11px",
              color: "#f8fafc",
              backgroundColor: "#1e293bcc",
              padding: { x: 4, y: 2 },
            },
          )
          .setDepth(8);
        continue;
      } else if (item.kind === "elevator") {
        const elev = this.add
          .image(item.x * TILE, item.y * TILE - 8, "prop_elev")
          .setOrigin(0, 0)
          .setDepth(5);
        elev.setDisplaySize(40, 48);
      } else if (item.kind === "npc") {
        this.spawnNpc(item);
        continue;
      } else if (item.kind === "note") {
        this.add
          .image(
            item.x * TILE + TILE / 2,
            item.y * TILE + TILE / 2,
            "prop_sticky",
          )
          .setDepth(5);
        continue;
      } else if (item.kind === "meeting" || item.kind === "door") {
        // Soft hotspot only — room plaques are drawn with the furniture.
        this.add
          .rectangle(
            item.x * TILE + (item.w * TILE) / 2,
            item.y * TILE + (item.h * TILE) / 2,
            item.w * TILE - 4,
            item.h * TILE - 4,
            0x38bdf8,
            0.06,
          )
          .setDepth(2);
        continue;
      } else if (item.kind === "desk") {
        this.add
          .rectangle(
            item.x * TILE + (item.w * TILE) / 2,
            item.y * TILE + (item.h * TILE) / 2,
            item.w * TILE - 4,
            item.h * TILE - 4,
            0x38bdf8,
            0.08,
          )
          .setDepth(2);
      }

      const labelText = item.label.split("·")[0].trim();
      const labelY =
        item.kind === "desk" ? item.y * TILE - 18 : item.y * TILE + 4;
      this.add
        .text(item.x * TILE, labelY, labelText, {
          fontFamily: "IBM Plex Sans, sans-serif",
          fontSize: "11px",
          color: "#f8fafc",
          backgroundColor: "#1e293bcc",
          padding: { x: 4, y: 2 },
        })
        .setDepth(8);
    }

    const playerTex = charTex(this.playerCast);
    const playerKey = this.textures.exists(playerTex)
      ? playerTex
      : "spr_player";
    this.player = this.physics.add
      .sprite(floor.spawn.x * TILE, floor.spawn.y * TILE, playerKey)
      .setCollideWorldBounds(true)
      .setDepth(10);
    this.player.body!.setSize(18, 14);
    this.player.body!.setOffset(7, 16);
    playCastAnim(this.player, this.playerCast, "idle");

    this.physics.world.setBounds(0, 0, floor.width * TILE, floor.height * TILE);
    this.cameras.main.setBounds(0, 0, floor.width * TILE, floor.height * TILE);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setBackgroundColor("#1e293b");
    const viewW = this.scale.width;
    const viewH = this.scale.height;
    const worldW = floor.width * TILE;
    const worldH = floor.height * TILE;
    const fitZoom = Math.max(viewW / worldW, viewH / worldH);
    this.cameras.main.setZoom(Math.min(Math.max(fitZoom, 1), 1.6));
    this.physics.add.collider(this.player, this.walls);

    this.add
      .text(12, 10, floor.name, {
        fontFamily: "IBM Plex Sans, sans-serif",
        fontSize: "13px",
        color: "#e2e8f0",
        backgroundColor: "#0f172acc",
        padding: { x: 8, y: 4 },
      })
      .setScrollFactor(0)
      .setDepth(20);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    }) as typeof this.wasd;
    this.interactKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.E,
    );
    this.interactKey.on("down", () => this.tryInteract());

    this.bridge.onFloorChange(this.floorId, floor.name);
    this.bridge.onPrompt(null);
  }

  private spawnNpc(item: Interactable) {
    const cast = castForInteractable(item);
    const tex = charTex(cast);
    const key = this.textures.exists(tex)
      ? tex
      : (item.sprite ?? "spr_npc_teal");
    const homeX = item.x * TILE + 8;
    const homeY = item.y * TILE;
    const sprite = this.physics.add
      .sprite(homeX, homeY, key)
      .setCollideWorldBounds(true)
      .setDepth(6)
      .setImmovable(true);
    sprite.body!.setSize(18, 14);
    sprite.body!.setOffset(7, 16);
    this.physics.add.collider(sprite, this.walls);
    playCastAnim(sprite, cast, "idle");

    const label = this.add
      .text(homeX, homeY - 12, item.label.split("·")[0].trim(), {
        fontFamily: "IBM Plex Sans, sans-serif",
        fontSize: "11px",
        color: "#f8fafc",
        backgroundColor: "#1e293bcc",
        padding: { x: 4, y: 2 },
      })
      .setDepth(8);

    const radius = item.wanderRadius ?? 0;
    this.npcAgents.push({
      item,
      cast,
      sprite,
      label,
      mode: "idle",
      idleUntil: this.time.now + Phaser.Math.Between(800, 2800),
      targetX: homeX,
      targetY: homeY,
      homeX,
      homeY,
      wanderRadius: radius,
    });
  }

  private pickWanderTarget(agent: NpcAgent): { x: number; y: number } | null {
    if (agent.wanderRadius <= 0 || this.walkable.length === 0) return null;
    const homeTileX = Math.floor(agent.homeX / TILE);
    const homeTileY = Math.floor(agent.homeY / TILE);
    const candidates = this.walkable.filter((t) => {
      const dx = t.x - homeTileX;
      const dy = t.y - homeTileY;
      return dx * dx + dy * dy <= agent.wanderRadius * agent.wanderRadius;
    });
    if (candidates.length === 0) return null;
    const pick = Phaser.Utils.Array.GetRandom(candidates);
    return { x: pick.x * TILE + 8, y: pick.y * TILE };
  }

  private updateNpcs() {
    const now = this.time.now;
    const speed = 55;

    for (const agent of this.npcAgents) {
      if (agent.wanderRadius <= 0) {
        agent.sprite.setVelocity(0, 0);
        playCastAnim(agent.sprite, agent.cast, "idle");
        agent.label.setPosition(agent.sprite.x, agent.sprite.y - 12);
        continue;
      }

      if (agent.mode === "idle") {
        agent.sprite.setVelocity(0, 0);
        playCastAnim(agent.sprite, agent.cast, "idle");
        if (now >= agent.idleUntil) {
          const target = this.pickWanderTarget(agent);
          if (target) {
            agent.targetX = target.x;
            agent.targetY = target.y;
            agent.mode = "walk";
          } else {
            agent.idleUntil = now + Phaser.Math.Between(1200, 3200);
          }
        }
      } else {
        const dx = agent.targetX - agent.sprite.x;
        const dy = agent.targetY - agent.sprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 4) {
          agent.sprite.setVelocity(0, 0);
          agent.mode = "idle";
          agent.idleUntil = now + Phaser.Math.Between(1400, 4200);
          playCastAnim(agent.sprite, agent.cast, "idle");
        } else {
          agent.sprite.setVelocity((dx / dist) * speed, (dy / dist) * speed);
          playCastAnim(agent.sprite, agent.cast, facingFromVelocity(dx, dy));
        }
      }

      agent.label.setPosition(agent.sprite.x, agent.sprite.y - 12);
    }
  }

  private interactableCenter(item: Interactable): { x: number; y: number } {
    const agent = this.npcAgents.find((a) => a.item.id === item.id);
    if (agent) {
      return { x: agent.sprite.x + 16, y: agent.sprite.y + 16 };
    }
    return {
      x: (item.x + item.w / 2) * TILE,
      y: (item.y + item.h / 2) * TILE,
    };
  }

  private tryInteract() {
    if (!this.nearby) return;
    if (this.nearby.kind === "elevator") {
      const dest = this.nearby.targetFloor ?? "elevator";
      this.scene.restart({ bridge: this.bridge, startFloor: dest });
      return;
    }
    this.bridge.onInteract(this.nearby);
  }

  update() {
    if (!this.player?.body) return;
    const speed = 150;
    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown || this.wasd.left.isDown) vx = -1;
    else if (this.cursors.right.isDown || this.wasd.right.isDown) vx = 1;
    if (this.cursors.up.isDown || this.wasd.up.isDown) vy = -1;
    else if (this.cursors.down.isDown || this.wasd.down.isDown) vy = 1;
    this.player.setVelocity(vx * speed, vy * speed);
    playCastAnim(this.player, this.playerCast, facingFromVelocity(vx, vy));

    this.updateNpcs();

    const px = this.player.x + 16;
    const py = this.player.y + 16;
    let found: Interactable | null = null;
    let best = TILE * 1.8;
    for (const item of this.interactables) {
      const { x: cx, y: cy } = this.interactableCenter(item);
      const d = Phaser.Math.Distance.Between(px, py, cx, cy);
      if (d < best) {
        best = d;
        found = item;
      }
    }
    if (found?.id !== this.nearby?.id) {
      this.nearby = found;
      this.bridge.onPrompt(found);
    }
  }
}

export function createOfficeGame(
  parent: HTMLElement,
  bridge: OfficeBridge,
  startFloor: FloorId = "lobby",
  size?: { w: number; h: number },
) {
  const width = Math.max(size?.w ?? parent.clientWidth, 640);
  const height = Math.max(size?.h ?? parent.clientHeight, 360);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width,
    height,
    backgroundColor: "#1e293b",
    physics: {
      default: "arcade",
      arcade: { debug: false },
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width,
      height,
    },
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
    },
  });
  game.scene.add("OfficeScene", OfficeScene, true, { bridge, startFloor });
  return game;
}
