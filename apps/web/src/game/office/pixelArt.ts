/**
 * Procedural pixel textures approximating the office-sim north star
 * (assets/reference/office-pixel-north-star.png) until final atlases ship.
 */
import * as Phaser from 'phaser'

export const PALETTE = {
  wallDark: 0x3d4a57,
  wall: 0x5b6b7a,
  wallLight: 0x7a8b9a,
  carpet: 0x9aa3ad,
  carpetDark: 0x7d8792,
  carpetBlue: 0x6b8cae,
  carpetBlueDark: 0x557391,
  wood: 0xc4a574,
  woodDark: 0x9a7b4f,
  plant: 0x3f8f5a,
  plantDark: 0x2d6b42,
  glass: 0xa8d4e6,
  glassDark: 0x6b9bb8,
  screen: 0x3b82f6,
  elev: 0x94a3b8,
  elevDark: 0x64748b,
  skin: 0xe8b898,
  hair: 0x3b2f2f,
  shirtTeal: 0x2a9d8f,
  shirtAmber: 0xe9a319,
  shirtSlate: 0x64748b,
  shirtRose: 0xdb7c8e,
  shirtMint: 0x5eb89a,
  shirtIndigo: 0x6366f1,
  shirtCoral: 0xe07a5f,
  shirtOlive: 0x8a9a5b,
  shirtPlayer: 0x3b82f6,
  pants: 0x334155,
  outline: 0x1e293b,
  outdoor: 0x6fbf73,
  outdoorDark: 0x4f9a55,
  plaza: 0xb8c0c8,
}

function px(
  g: Phaser.GameObjects.Graphics,
  color: number,
  x: number,
  y: number,
  w = 1,
  h = 1,
) {
  g.fillStyle(color, 1)
  g.fillRect(x, y, w, h)
}

export function ensureOfficeTextures(scene: Phaser.Scene, tile = 32) {
  // Prefer loaded PNG atlases; only generate missing keys.
  if (!scene.textures.exists('tile_wall') || !scene.textures.exists('tile_outdoor')) {
    buildTiles(scene, tile)
  }
  if (!scene.textures.exists('spr_player')) {
    buildCharacters(scene)
  }
  // Props: skip when production PNGs already loaded via gameAssets.ts
  buildProps(scene)
}

function buildTiles(scene: Phaser.Scene, tile: number) {
  const mk = (key: string, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    if (scene.textures.exists(key)) return
    const g = scene.make.graphics({ x: 0, y: 0 })
    draw(g)
    g.generateTexture(key, tile, tile)
    g.destroy()
  }

  mk('tile_wall', (g) => {
    px(g, PALETTE.wallDark, 0, 0, tile, tile)
    px(g, PALETTE.wall, 2, 2, tile - 4, tile - 4)
    for (let i = 0; i < tile; i += 8) px(g, PALETTE.wallLight, 2, i, tile - 4, 1)
  })

  mk('tile_carpet', (g) => {
    px(g, PALETTE.carpet, 0, 0, tile, tile)
    px(g, PALETTE.carpetDark, 0, 0, tile, 1)
    px(g, PALETTE.carpetDark, 0, 0, 1, tile)
    px(g, PALETTE.carpetDark, 14, 14, 3, 3)
  })

  mk('tile_carpet_blue', (g) => {
    px(g, PALETTE.carpetBlue, 0, 0, tile, tile)
    for (let y = 0; y < tile; y += 8) {
      for (let x = 0; x < tile; x += 8) {
        if ((x / 8 + y / 8) % 2 === 0) px(g, PALETTE.carpetBlueDark, x, y, 8, 8)
      }
    }
  })

  mk('tile_outdoor', (g) => {
    px(g, PALETTE.outdoor, 0, 0, tile, tile)
    px(g, PALETTE.outdoorDark, 4, 8, 3, 3)
    px(g, PALETTE.outdoorDark, 18, 20, 4, 2)
    px(g, PALETTE.plaza, 0, tile - 6, tile, 6)
  })
}

function buildCharacters(scene: Phaser.Scene) {
  const mkChar = (key: string, shirt: number) => {
    if (scene.textures.exists(key)) return
    const g = scene.make.graphics({ x: 0, y: 0 })
    const s = 32
    px(g, 0x000000, 8, 28, 16, 3)
    px(g, PALETTE.pants, 10, 22, 5, 8)
    px(g, PALETTE.pants, 17, 22, 5, 8)
    px(g, shirt, 9, 12, 14, 11)
    px(g, PALETTE.outline, 9, 12, 14, 1)
    px(g, PALETTE.skin, 11, 4, 10, 9)
    px(g, PALETTE.hair, 11, 3, 10, 3)
    px(g, PALETTE.outline, 13, 8, 2, 2)
    px(g, PALETTE.outline, 18, 8, 2, 2)
    g.generateTexture(key, s, s)
    g.destroy()
  }
  mkChar('spr_player', PALETTE.shirtPlayer)
  mkChar('spr_npc_teal', PALETTE.shirtTeal)
  mkChar('spr_npc_amber', PALETTE.shirtAmber)
  mkChar('spr_npc_slate', PALETTE.shirtSlate)
  mkChar('spr_npc_rose', PALETTE.shirtRose)
  mkChar('spr_npc_mint', PALETTE.shirtMint)
  mkChar('spr_npc_indigo', PALETTE.shirtIndigo)
  mkChar('spr_npc_coral', PALETTE.shirtCoral)
  mkChar('spr_npc_olive', PALETTE.shirtOlive)
}

function genTex(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (g: Phaser.GameObjects.Graphics) => void,
) {
  if (scene.textures.exists(key)) return
  const g = scene.make.graphics({ x: 0, y: 0 })
  draw(g)
  g.generateTexture(key, w, h)
  g.destroy()
}

function buildProps(scene: Phaser.Scene) {
  genTex(scene, 'prop_desk', 48, 32, (desk) => {
    px(desk, PALETTE.woodDark, 0, 14, 48, 18)
    px(desk, PALETTE.wood, 0, 10, 48, 8)
    px(desk, PALETTE.screen, 14, 0, 20, 12)
    px(desk, PALETTE.outline, 14, 0, 20, 1)
    px(desk, 0xffffff, 16, 2, 6, 3)
  })

  genTex(scene, 'prop_chair', 24, 28, (chair) => {
    px(chair, PALETTE.outline, 4, 8, 16, 14)
    px(chair, 0x475569, 5, 9, 14, 12)
    px(chair, PALETTE.outline, 8, 22, 3, 6)
    px(chair, PALETTE.outline, 13, 22, 3, 6)
  })

  genTex(scene, 'prop_plant', 26, 28, (plant) => {
    px(plant, PALETTE.woodDark, 8, 20, 10, 8)
    px(plant, PALETTE.plantDark, 4, 8, 18, 14)
    px(plant, PALETTE.plant, 6, 4, 14, 12)
    px(plant, PALETTE.plant, 10, 0, 6, 8)
  })

  genTex(scene, 'prop_elev', 40, 48, (elev) => {
    px(elev, PALETTE.elevDark, 0, 0, 40, 48)
    px(elev, PALETTE.elev, 3, 3, 34, 42)
    px(elev, PALETTE.outline, 19, 3, 2, 42)
    px(elev, 0xfbbf24, 8, 20, 4, 4)
  })

  genTex(scene, 'prop_floor_btn', 24, 24, (floorBtn) => {
    px(floorBtn, PALETTE.outline, 0, 0, 24, 24)
    px(floorBtn, PALETTE.elevDark, 2, 2, 20, 20)
    px(floorBtn, PALETTE.elev, 4, 4, 16, 16)
    px(floorBtn, 0xfbbf24, 9, 9, 6, 6)
  })

  genTex(scene, 'prop_table', 64, 28, (table) => {
    px(table, PALETTE.woodDark, 0, 8, 64, 20)
    px(table, PALETTE.wood, 0, 4, 64, 10)
  })

  genTex(scene, 'prop_sofa', 48, 24, (sofa) => {
    px(sofa, 0x4b5563, 0, 8, 48, 16)
    px(sofa, 0x6b7280, 0, 4, 48, 10)
    px(sofa, 0x4b5563, 0, 2, 8, 18)
    px(sofa, 0x4b5563, 40, 2, 8, 18)
  })

  genTex(scene, 'prop_reception', 56, 28, (reception) => {
    px(reception, PALETTE.wallLight, 0, 6, 56, 22)
    px(reception, PALETTE.wood, 0, 4, 56, 8)
    px(reception, PALETTE.screen, 18, 10, 16, 10)
  })

  genTex(scene, 'prop_counter', 64, 26, (counter) => {
    px(counter, PALETTE.woodDark, 0, 10, 64, 14)
    px(counter, 0xd6dbe1, 0, 6, 64, 8)
    px(counter, 0xb6bec7, 0, 6, 64, 2)
    px(counter, PALETTE.outline, 0, 24, 64, 2)
    px(counter, PALETTE.outline, 21, 12, 1, 12)
    px(counter, PALETTE.outline, 42, 12, 1, 12)
  })

  genTex(scene, 'prop_coffee', 20, 26, (coffee) => {
    px(coffee, PALETTE.outline, 2, 2, 16, 22)
    px(coffee, 0x475569, 4, 4, 12, 18)
    px(coffee, 0x94a3b8, 5, 5, 10, 4)
    px(coffee, 0xfbbf24, 6, 11, 3, 3)
    px(coffee, 0x1e293b, 10, 10, 5, 6)
    px(coffee, 0xffffff, 8, 19, 4, 3)
  })

  genTex(scene, 'prop_fridge', 24, 36, (fridge) => {
    px(fridge, PALETTE.outline, 2, 0, 20, 36)
    px(fridge, 0xcbd5e1, 4, 2, 16, 32)
    px(fridge, 0x94a3b8, 4, 12, 16, 2)
    px(fridge, 0x64748b, 6, 5, 2, 5)
    px(fridge, 0x64748b, 6, 16, 2, 8)
    px(fridge, 0xfde68a, 12, 18, 6, 6)
  })

  genTex(scene, 'prop_whiteboard', 52, 24, (board) => {
    px(board, PALETTE.outline, 0, 0, 52, 24)
    px(board, 0xf1f5f9, 2, 2, 48, 20)
    px(board, 0x3b82f6, 6, 6, 14, 2)
    px(board, 0xef4444, 6, 12, 22, 2)
    px(board, 0x10b981, 30, 8, 12, 2)
    px(board, 0xfde68a, 40, 14, 6, 6)
  })

  genTex(scene, 'prop_screen_board', 56, 30, (screen) => {
    px(screen, PALETTE.outline, 0, 0, 56, 26)
    px(screen, 0x0f172a, 2, 2, 52, 22)
    px(screen, 0x38bdf8, 6, 16, 6, 6)
    px(screen, 0x38bdf8, 14, 12, 6, 10)
    px(screen, 0x38bdf8, 22, 8, 6, 14)
    px(screen, 0xfbbf24, 34, 6, 16, 2)
    px(screen, PALETTE.elevDark, 24, 26, 8, 4)
  })

  genTex(scene, 'prop_sticky', 22, 18, (sticky) => {
    px(sticky, 0xfde68a, 0, 2, 8, 8)
    px(sticky, 0xfda4af, 9, 0, 8, 8)
    px(sticky, 0xa7f3d0, 5, 9, 8, 8)
    px(sticky, 0x93c5fd, 14, 9, 8, 8)
    px(sticky, PALETTE.outline, 2, 5, 4, 1)
    px(sticky, PALETTE.outline, 11, 3, 4, 1)
    px(sticky, PALETTE.outline, 7, 12, 4, 1)
    px(sticky, PALETTE.outline, 16, 12, 4, 1)
  })

  genTex(scene, 'prop_snack_bowl', 22, 14, (bowl) => {
    px(bowl, PALETTE.outline, 2, 6, 18, 8)
    px(bowl, 0x38bdf8, 3, 7, 16, 6)
    px(bowl, 0x7dd3fc, 5, 7, 12, 2)
    px(bowl, 0xfbbf24, 6, 4, 3, 3)
    px(bowl, 0xf472b6, 11, 3, 3, 3)
    px(bowl, 0xa3e635, 15, 5, 3, 3)
  })

  genTex(scene, 'prop_mug', 12, 14, (mug) => {
    px(mug, PALETTE.outline, 1, 2, 8, 11)
    px(mug, 0xf8fafc, 2, 3, 6, 9)
    px(mug, 0x78716c, 3, 5, 4, 5)
    px(mug, PALETTE.outline, 9, 5, 3, 5)
    px(mug, 0xf8fafc, 9, 6, 2, 3)
  })
}
