"""
ProductSim — original HD pixel office props (MVP).

Authors modular top-down / slight-3⁄4 props on a 16×16 grid, exports:
  - individual transparent PNGs
  - props_office.png atlas + JSON frame map
  - scaled preview strip

Not derived from Habbo / Kairosoft / third-party packs; style-guided only.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "img" / "props"
GUTTER = 2
CELL = 56  # atlas cell; props bottom-centred (fits 32×48 vending)

# Cohesive ProductSim palette (art bible)
OUTLINE = (30, 41, 59, 255)
WOOD = (196, 165, 116, 255)
WOOD_D = (154, 123, 79, 255)
WOOD_L = (220, 196, 154, 255)
SLATE = (100, 116, 139, 255)
SLATE_D = (71, 85, 105, 255)
SLATE_L = (148, 163, 184, 255)
METAL = (125, 137, 150, 255)
METAL_D = (90, 100, 112, 255)
METAL_L = (168, 178, 190, 255)
GLASS = (168, 212, 230, 255)
GLASS_D = (107, 155, 184, 255)
SCREEN = (59, 130, 246, 255)
SCREEN_D = (30, 64, 175, 255)
PLANT = (63, 143, 90, 255)
PLANT_D = (45, 107, 66, 255)
PLANT_L = (94, 176, 118, 255)
POT = (180, 110, 70, 255)
POT_D = (140, 80, 50, 255)
TEAL = (42, 157, 143, 255)
AMBER = (233, 163, 25, 255)
WHITE = (241, 245, 249, 255)
PAPER = (248, 250, 252, 255)
INK = (51, 65, 85, 255)
SHADOW = (30, 41, 59, 70)  # soft ground — kept off tile edges
FABRIC = (75, 85, 99, 255)
FABRIC_L = (107, 114, 128, 255)
FABRIC_D = (55, 65, 81, 255)
WATER = (96, 165, 250, 255)
STICKY_Y = (253, 224, 71, 255)
STICKY_P = (253, 164, 175, 255)
STICKY_G = (167, 243, 208, 255)
STICKY_B = (147, 197, 253, 255)


class Canvas:
    def __init__(self, w: int, h: int):
        self.w, self.h = w, h
        self.img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        self.px = self.img.load()

    def p(self, x: int, y: int, c: tuple[int, int, int, int]):
        if 0 <= x < self.w and 0 <= y < self.h and c[3] > 0:
            if c[3] < 255:
                # alpha blend onto existing
                r0, g0, b0, a0 = self.px[x, y]
                a = c[3] / 255
                inv = 1 - a
                na = min(255, int(a0 + c[3] * (1 - a0 / 255)))
                self.px[x, y] = (
                    int(r0 * inv + c[0] * a),
                    int(g0 * inv + c[1] * a),
                    int(b0 * inv + c[2] * a),
                    na,
                )
            else:
                self.px[x, y] = c

    def rect(self, x: int, y: int, w: int, h: int, c: tuple[int, int, int, int]):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.p(xx, yy, c)

    def hline(self, x: int, y: int, w: int, c: tuple[int, int, int, int]):
        self.rect(x, y, w, 1, c)

    def vline(self, x: int, y: int, h: int, c: tuple[int, int, int, int]):
        self.rect(x, y, 1, h, c)

    def outline_rect(self, x: int, y: int, w: int, h: int, c=OUTLINE):
        self.hline(x, y, w, c)
        self.hline(x, y + h - 1, w, c)
        self.vline(x, y, h, c)
        self.vline(x + w - 1, y, h, c)

    def ovalish(self, x: int, y: int, w: int, h: int, c: tuple[int, int, int, int]):
        """Hard-edge ellipse fill (no AA)."""
        cx, cy = x + w / 2, y + h / 2
        rx, ry = max(w / 2, 0.5), max(h / 2, 0.5)
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                nx = (xx + 0.5 - cx) / rx
                ny = (yy + 0.5 - cy) / ry
                if nx * nx + ny * ny <= 1.0:
                    self.p(xx, yy, c)


def ground_blob(c: Canvas, x: int, y: int, w: int, h: int = 2):
    """Tiny contact shadow inside prop bounds (not baked into floor tiles)."""
    c.rect(x, y, w, h, SHADOW)


# ---------------------------------------------------------------------------
# Props — each returns (name, Canvas) at native size
# ---------------------------------------------------------------------------


def desk_with_monitor() -> Canvas:
    """48×32 — wood desk + monitor + keyboard."""
    c = Canvas(48, 32)
    ground_blob(c, 2, 28, 44, 3)
    # desk body (3⁄4)
    c.rect(2, 14, 44, 14, WOOD_D)
    c.rect(2, 12, 44, 6, WOOD)
    c.hline(2, 12, 44, WOOD_L)
    c.outline_rect(2, 12, 44, 16)
    # legs
    c.rect(4, 26, 3, 4, WOOD_D)
    c.rect(41, 26, 3, 4, WOOD_D)
    # monitor
    c.rect(16, 2, 16, 11, OUTLINE)
    c.rect(17, 3, 14, 9, SCREEN_D)
    c.rect(18, 4, 12, 7, SCREEN)
    c.rect(19, 5, 4, 2, GLASS)  # highlight
    c.rect(22, 12, 4, 2, SLATE_D)  # neck
    c.rect(18, 13, 12, 2, SLATE)  # base
    # keyboard + mouse
    c.rect(14, 18, 16, 4, SLATE_L)
    c.outline_rect(14, 18, 16, 4)
    c.hline(15, 19, 14, WHITE)
    c.rect(32, 19, 3, 3, SLATE)
    return c


def desk_empty() -> Canvas:
    """48×32 — clear wood desk."""
    c = Canvas(48, 32)
    ground_blob(c, 2, 28, 44, 3)
    c.rect(2, 14, 44, 14, WOOD_D)
    c.rect(2, 12, 44, 6, WOOD)
    c.hline(2, 12, 44, WOOD_L)
    c.outline_rect(2, 12, 44, 16)
    c.rect(4, 26, 3, 4, WOOD_D)
    c.rect(41, 26, 3, 4, WOOD_D)
    # subtle surface grain
    c.hline(6, 15, 10, WOOD_L)
    c.hline(28, 16, 12, WOOD_D)
    return c


def rolling_chair() -> Canvas:
    """16×32 — rolling office chair, top-down 3⁄4."""
    c = Canvas(16, 32)
    ground_blob(c, 2, 28, 12, 2)
    # five-star base hint + wheels
    c.rect(3, 25, 10, 2, SLATE_D)
    c.p(2, 26, METAL_L)
    c.p(13, 26, METAL_L)
    c.p(7, 28, METAL_L)
    c.p(4, 27, METAL)
    c.p(11, 27, METAL)
    # stem
    c.rect(7, 20, 2, 6, METAL)
    # seat (top visible)
    c.rect(3, 15, 10, 6, FABRIC)
    c.rect(3, 15, 10, 2, FABRIC_L)
    c.outline_rect(3, 15, 10, 6)
    # back
    c.rect(4, 5, 8, 11, FABRIC_D)
    c.rect(4, 5, 8, 3, FABRIC_L)
    c.outline_rect(4, 5, 8, 11)
    c.rect(5, 8, 6, 6, TEAL)
    c.hline(5, 11, 6, TEAL)
    return c


def meeting_table() -> Canvas:
    """48×32 — long conference table."""
    c = Canvas(48, 32)
    ground_blob(c, 4, 26, 40, 3)
    c.rect(4, 12, 40, 14, WOOD_D)
    c.rect(4, 10, 40, 8, WOOD)
    c.hline(4, 10, 40, WOOD_L)
    c.outline_rect(4, 10, 40, 16)
    c.rect(8, 24, 3, 4, WOOD_D)
    c.rect(37, 24, 3, 4, WOOD_D)
    # cable tray hint
    c.rect(18, 18, 12, 2, SLATE_D)
    return c


def whiteboard() -> Canvas:
    """48×32 — wall-leaning board with marks."""
    c = Canvas(48, 32)
    ground_blob(c, 6, 28, 36, 2)
    c.rect(4, 4, 40, 24, OUTLINE)
    c.rect(5, 5, 38, 22, PAPER)
    # marker tray
    c.rect(8, 26, 32, 3, SLATE)
    c.rect(10, 25, 4, 2, TEAL)
    c.rect(16, 25, 4, 2, AMBER)
    c.rect(22, 25, 3, 2, SCREEN)
    # scribbles
    c.hline(8, 9, 14, SCREEN)
    c.hline(8, 12, 20, TEAL)
    c.hline(10, 16, 10, AMBER)
    c.rect(30, 8, 8, 6, STICKY_Y)
    c.outline_rect(30, 8, 8, 6, INK)
    return c


def sofa() -> Canvas:
    """48×32 — two-seat lounge sofa."""
    c = Canvas(48, 32)
    ground_blob(c, 4, 28, 40, 3)
    # base
    c.rect(4, 16, 40, 12, FABRIC_D)
    c.rect(4, 14, 40, 8, FABRIC)
    c.hline(4, 14, 40, FABRIC_L)
    # arms
    c.rect(2, 10, 8, 16, FABRIC_D)
    c.rect(38, 10, 8, 16, FABRIC_D)
    c.rect(2, 10, 8, 4, FABRIC_L)
    c.rect(38, 10, 8, 4, FABRIC_L)
    # back cushions
    c.rect(10, 8, 14, 10, FABRIC)
    c.rect(24, 8, 14, 10, FABRIC)
    c.outline_rect(2, 8, 44, 20)
    c.vline(24, 8, 10, FABRIC_D)
    return c


def bookshelf() -> Canvas:
    """32×32 — filled bookcase."""
    c = Canvas(32, 32)
    ground_blob(c, 4, 29, 24, 2)
    c.rect(4, 2, 24, 28, WOOD_D)
    c.rect(5, 3, 22, 26, WOOD)
    c.outline_rect(4, 2, 24, 28)
    # shelves
    for y in (10, 18, 26):
        c.hline(5, y, 22, WOOD_D)
    # books
    colours = [TEAL, SCREEN, AMBER, (219, 124, 142, 255), SLATE, PLANT]
    x = 6
    for i, col in enumerate(colours):
        h = 6 if i % 2 == 0 else 5
        c.rect(x, 11 - h + 6, 3, h, col)
        x += 4
    x = 6
    for i, col in enumerate(colours[::-1]):
        c.rect(x, 19, 3, 5 + (i % 2), col)
        x += 4
    return c


def potted_plant() -> Canvas:
    """16×32 — leafy plant in terracotta pot."""
    c = Canvas(16, 32)
    ground_blob(c, 3, 29, 10, 2)
    # pot (3⁄4 cylinder)
    c.rect(4, 22, 8, 7, POT_D)
    c.rect(4, 22, 8, 3, POT)
    c.hline(4, 22, 8, WOOD_L)
    c.outline_rect(4, 22, 8, 7)
    c.rect(5, 28, 6, 1, POT_D)
    # stem
    c.rect(7, 18, 2, 5, PLANT_D)
    # leaf clusters (readable clumps, not rubber-hose)
    leaves = [
        (2, 10, 6, 6, PLANT_D),
        (8, 9, 6, 6, PLANT),
        (4, 6, 7, 6, PLANT),
        (5, 3, 5, 5, PLANT_L),
        (9, 12, 5, 5, PLANT_D),
        (3, 14, 5, 4, PLANT),
    ]
    for x, y, w, h, col in leaves:
        c.ovalish(x, y, w, h, col)
    c.p(6, 2, PLANT_L)
    c.p(10, 4, PLANT)
    return c


def coffee_machine() -> Canvas:
    """16×32 — breakroom coffee machine."""
    c = Canvas(16, 32)
    ground_blob(c, 3, 29, 10, 2)
    c.rect(3, 6, 10, 22, OUTLINE)
    c.rect(4, 7, 8, 20, METAL)
    c.rect(4, 7, 8, 4, METAL_L)
    # carafe window
    c.rect(5, 12, 6, 8, GLASS_D)
    c.rect(6, 13, 4, 5, (120, 72, 40, 255))  # coffee
    c.rect(6, 13, 4, 1, GLASS)
    # buttons
    c.p(5, 22, TEAL)
    c.p(7, 22, AMBER)
    c.p(9, 22, SLATE_L)
    # drip tray / cup
    c.rect(5, 24, 6, 2, SLATE_D)
    c.rect(6, 25, 4, 3, WHITE)
    return c


def water_cooler() -> Canvas:
    """16×32 — jug cooler."""
    c = Canvas(16, 32)
    ground_blob(c, 3, 29, 10, 2)
    # jug
    c.ovalish(3, 2, 10, 10, WATER)
    c.ovalish(4, 3, 8, 8, GLASS)
    c.rect(6, 4, 4, 2, WHITE)
    # body
    c.rect(4, 12, 8, 16, OUTLINE)
    c.rect(5, 13, 6, 14, METAL_L)
    c.rect(5, 13, 6, 3, WHITE)
    # spout + drip
    c.rect(7, 18, 2, 3, METAL)
    c.rect(6, 21, 4, 2, SLATE)
    c.p(8, 20, WATER)
    return c


def printer() -> Canvas:
    """32×32 — floor multifunction printer."""
    c = Canvas(32, 32)
    ground_blob(c, 4, 28, 24, 3)
    c.rect(4, 8, 24, 20, OUTLINE)
    c.rect(5, 9, 22, 18, METAL_D)
    c.rect(5, 9, 22, 5, METAL)
    # paper tray
    c.rect(8, 6, 16, 4, PAPER)
    c.outline_rect(8, 6, 16, 4)
    # screen / buttons
    c.rect(18, 12, 7, 5, SCREEN_D)
    c.rect(19, 13, 5, 3, TEAL)
    c.rect(7, 12, 3, 2, AMBER)
    c.rect(7, 15, 3, 2, SLATE_L)
    # output slot
    c.rect(8, 22, 16, 2, OUTLINE)
    c.rect(9, 22, 14, 1, PAPER)
    return c


def filing_cabinet() -> Canvas:
    """16×32 — two-drawer file cabinet."""
    c = Canvas(16, 32)
    ground_blob(c, 2, 29, 12, 2)
    c.rect(2, 4, 12, 26, OUTLINE)
    c.rect(3, 5, 10, 24, METAL)
    c.rect(3, 5, 10, 2, METAL_L)
    # drawers
    c.hline(3, 17, 10, OUTLINE)
    c.rect(6, 9, 4, 2, SLATE_D)  # handle
    c.rect(6, 21, 4, 2, SLATE_D)
    c.rect(4, 12, 8, 1, METAL_D)
    c.rect(4, 24, 8, 1, METAL_D)
    return c


def trash_bin() -> Canvas:
    """16×16 — round bin."""
    c = Canvas(16, 16)
    ground_blob(c, 3, 13, 10, 2)
    c.ovalish(3, 4, 10, 10, SLATE_D)
    c.ovalish(4, 5, 8, 8, SLATE)
    c.rect(4, 4, 8, 3, METAL_L)  # rim
    c.outline_rect(3, 4, 10, 10)
    c.p(6, 7, METAL_L)
    return c


def laptop() -> Canvas:
    """16×16 — open laptop."""
    c = Canvas(16, 16)
    # screen
    c.rect(2, 1, 12, 9, OUTLINE)
    c.rect(3, 2, 10, 7, SCREEN_D)
    c.rect(4, 3, 8, 5, SCREEN)
    c.rect(5, 4, 3, 2, GLASS)
    # hinge + base
    c.rect(2, 10, 12, 1, SLATE_D)
    c.rect(1, 11, 14, 4, SLATE_L)
    c.outline_rect(1, 11, 14, 4)
    c.hline(3, 12, 10, WHITE)
    return c


def desktop_pc() -> Canvas:
    """16×32 — tower PC."""
    c = Canvas(16, 32)
    ground_blob(c, 3, 29, 10, 2)
    c.rect(3, 4, 10, 26, OUTLINE)
    c.rect(4, 5, 8, 24, METAL_D)
    c.rect(4, 5, 8, 3, METAL)
    # drive bay / vents
    c.rect(5, 10, 6, 2, OUTLINE)
    c.hline(5, 14, 6, METAL)
    c.hline(5, 16, 6, METAL)
    c.hline(5, 18, 6, METAL)
    # power LED
    c.p(6, 24, TEAL)
    c.p(8, 24, SCREEN)
    return c


def vending_machine() -> Canvas:
    """32×48 — snack vending (breakroom)."""
    c = Canvas(32, 48)
    ground_blob(c, 4, 45, 24, 2)
    c.rect(4, 2, 24, 44, OUTLINE)
    c.rect(5, 3, 22, 42, METAL)
    c.rect(5, 3, 22, 4, METAL_L)
    # glass front
    c.rect(7, 8, 14, 26, OUTLINE)
    c.rect(8, 9, 12, 24, GLASS_D)
    # snacks
    snacks = [AMBER, TEAL, (219, 124, 142, 255), SCREEN, STICKY_Y, PLANT]
    i = 0
    for row in range(4):
        for col in range(3):
            c.rect(9 + col * 4, 11 + row * 5, 3, 3, snacks[i % len(snacks)])
            i += 1
    # keypad / coin
    c.rect(22, 10, 4, 10, SLATE_D)
    c.p(23, 12, TEAL)
    c.p(23, 15, AMBER)
    # dispense door
    c.rect(8, 36, 12, 5, OUTLINE)
    c.rect(9, 37, 10, 3, SLATE_D)
    return c


def elevator_cabin_marker() -> Canvas:
    """32×32 — floor marker / cabin indicator plate."""
    c = Canvas(32, 32)
    c.rect(4, 4, 24, 24, OUTLINE)
    c.rect(5, 5, 22, 22, METAL)
    c.rect(5, 5, 22, 3, METAL_L)
    # door split suggestion
    c.vline(15, 8, 16, OUTLINE)
    c.vline(16, 8, 16, SLATE_D)
    # up/down chevrons
    c.rect(12, 10, 8, 2, AMBER)
    c.rect(13, 8, 6, 2, AMBER)
    c.rect(14, 6, 4, 2, AMBER)
    c.rect(12, 22, 8, 2, TEAL)
    c.rect(13, 24, 6, 2, TEAL)
    c.rect(14, 26, 4, 2, TEAL)
    # floor LED
    c.rect(11, 14, 10, 6, OUTLINE)
    c.rect(12, 15, 8, 4, SCREEN_D)
    c.rect(14, 16, 4, 2, TEAL)
    return c


def reception_desk() -> Canvas:
    """48×32 — L-friendly reception counter."""
    c = Canvas(48, 32)
    ground_blob(c, 2, 28, 44, 3)
    c.rect(2, 12, 44, 16, SLATE_D)
    c.rect(2, 10, 44, 8, METAL_L)
    c.hline(2, 10, 44, WHITE)
    c.outline_rect(2, 10, 44, 18)
    # wood top strip / logo bar
    c.rect(4, 12, 40, 3, WOOD)
    c.rect(18, 14, 12, 8, TEAL)
    c.rect(20, 16, 8, 4, WHITE)
    # monitor
    c.rect(8, 4, 10, 7, OUTLINE)
    c.rect(9, 5, 8, 5, SCREEN)
    return c


def sticky_notes() -> Canvas:
    """16×16 — sticky pile + notebook."""
    c = Canvas(16, 16)
    # notebook
    c.rect(1, 4, 8, 11, OUTLINE)
    c.rect(2, 5, 6, 9, PAPER)
    c.vline(3, 5, 9, (191, 219, 254, 255))
    c.hline(4, 7, 3, INK)
    c.hline(4, 9, 4, INK)
    # sticky pile
    c.rect(7, 2, 7, 7, STICKY_Y)
    c.rect(8, 6, 7, 7, STICKY_P)
    c.rect(6, 8, 7, 7, STICKY_G)
    c.rect(10, 9, 6, 6, STICKY_B)
    c.hline(8, 4, 4, INK)
    c.hline(9, 8, 4, INK)
    return c


PROPS = [
    ("desk_with_monitor", desk_with_monitor),
    ("desk_empty", desk_empty),
    ("rolling_chair", rolling_chair),
    ("meeting_table", meeting_table),
    ("whiteboard", whiteboard),
    ("sofa", sofa),
    ("bookshelf", bookshelf),
    ("potted_plant", potted_plant),
    ("coffee_machine", coffee_machine),
    ("water_cooler", water_cooler),
    ("printer", printer),
    ("filing_cabinet", filing_cabinet),
    ("trash_bin", trash_bin),
    ("laptop", laptop),
    ("desktop_pc", desktop_pc),
    ("vending_machine", vending_machine),
    ("elevator_cabin_marker", elevator_cabin_marker),
    ("reception_desk", reception_desk),
    ("sticky_notes", sticky_notes),
]


def fit_in_cell(src: Image.Image, cell: int = CELL) -> Image.Image:
    """Bottom-centre prop in transparent cell for atlas packing."""
    canvas = Image.new("RGBA", (cell, cell), (0, 0, 0, 0))
    x = (cell - src.width) // 2
    y = cell - src.height - 1
    if y < 0:
        # scale down if somehow taller than cell
        scale = (cell - 2) / src.height
        src = src.resize(
            (max(1, int(src.width * scale)), cell - 2), Image.Resampling.NEAREST
        )
        x = (cell - src.width) // 2
        y = 1
    canvas.alpha_composite(src, (x, max(0, y)))
    return canvas


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    singles: list[tuple[str, Image.Image]] = []
    for name, builder in PROPS:
        img = builder().img
        path = OUT / f"{name}.png"
        img.save(path, optimize=False)
        singles.append((name, img))
        print(f"  wrote {path.relative_to(ROOT)} ({img.width}×{img.height})")

    cols = 5
    rows = (len(singles) + cols - 1) // cols
    atlas_w = GUTTER + cols * (CELL + GUTTER)
    atlas_h = GUTTER + rows * (CELL + GUTTER)
    atlas = Image.new("RGBA", (atlas_w, atlas_h), (0, 0, 0, 0))
    frames = {}
    for index, (name, img) in enumerate(singles):
        col, row = index % cols, index // cols
        x = GUTTER + col * (CELL + GUTTER)
        y = GUTTER + row * (CELL + GUTTER)
        cell = fit_in_cell(img)
        atlas.alpha_composite(cell, (x, y))
        # frame points at native asset within cell (bottom-centred)
        ox = (CELL - img.width) // 2
        oy = CELL - img.height - 1
        frames[name] = {
            "x": x + max(0, ox),
            "y": y + max(0, oy),
            "w": img.width,
            "h": img.height,
            "cell": {"x": x, "y": y, "w": CELL, "h": CELL},
            "file": f"{name}.png",
        }

    atlas_path = OUT / "props_office.png"
    atlas.save(atlas_path, optimize=False)

    metadata = {
        "image": "props_office.png",
        "format": "RGBA8888",
        "style": "productsim_hd_pixel_office",
        "perspective": "top_down_three_quarter",
        "grid": 16,
        "cell": CELL,
        "gutter": GUTTER,
        "cols": cols,
        "rows": rows,
        "count": len(singles),
        "frames": frames,
        "phaserKeys": {
            "desk_with_monitor": "prop_desk",
            "desk_empty": "prop_desk_empty",
            "rolling_chair": "prop_chair",
            "meeting_table": "prop_table",
            "whiteboard": "prop_whiteboard",
            "sofa": "prop_sofa",
            "bookshelf": "prop_bookshelf",
            "potted_plant": "prop_plant",
            "coffee_machine": "prop_coffee",
            "water_cooler": "prop_water_cooler",
            "printer": "prop_printer",
            "filing_cabinet": "prop_filing",
            "trash_bin": "prop_trash",
            "laptop": "prop_laptop",
            "desktop_pc": "prop_desktop_pc",
            "vending_machine": "prop_vending",
            "elevator_cabin_marker": "prop_elev_marker",
            "reception_desk": "prop_reception",
            "sticky_notes": "prop_sticky",
        },
    }
    (OUT / "props_office.json").write_text(
        json.dumps(metadata, indent=2) + "\n", encoding="utf-8"
    )

    # Preview on slate background
    preview = Image.new("RGBA", (cols * 96, rows * 96), (30, 41, 59, 255))
    draw = ImageDraw.Draw(preview)
    for index, (name, img) in enumerate(singles):
        col, row = index % cols, index // cols
        px, py = col * 96, row * 96
        scaled = fit_in_cell(img, 92).resize((92, 92), Image.Resampling.NEAREST)
        preview.alpha_composite(scaled, (px + 2, py + 2))
        draw.rectangle([px, py, px + 95, py + 95], outline=(51, 65, 85, 255))
    preview.save(OUT / "props_office_preview.png", optimize=False)
    print(f"  atlas {atlas_path.relative_to(ROOT)} ({atlas_w}×{atlas_h})")
    print(f"  preview props_office_preview.png")


if __name__ == "__main__":
    main()
