"""
ProductSim — original HD pixel UI chrome + icons (MVP).

Exports individual transparent PNGs, ui_chrome.png atlas, and JSON frames.
Style-guided only (not copies of third-party UI packs).
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "img" / "ui"
GUTTER = 2
CELL = 64

# Art-bible / reference-aligned UI palette
OUTLINE = (15, 23, 42, 255)
PANEL = (30, 41, 59, 230)  # soft dark ~90%
PANEL_SOLID = (30, 41, 59, 255)
PANEL_L = (51, 65, 85, 255)
PANEL_BORDER = (71, 85, 105, 255)
CREAM = (242, 241, 236, 255)
CREAM_D = (226, 224, 216, 255)
INK = (30, 41, 59, 255)
WHITE = (248, 250, 252, 255)
PRIMARY = (59, 130, 246, 255)
PRIMARY_D = (37, 99, 235, 255)
PRIMARY_L = (96, 165, 250, 255)
SECONDARY = (51, 65, 85, 255)
SECONDARY_D = (30, 41, 59, 255)
SECONDARY_L = (100, 116, 139, 255)
SUCCESS = (34, 120, 72, 255)
SUCCESS_D = (22, 90, 54, 255)
SUCCESS_L = (52, 160, 98, 255)
ALERT = (196, 92, 74, 255)
ALERT_D = (160, 64, 52, 255)
ALERT_L = (220, 120, 100, 255)
TEAL = (42, 157, 143, 255)
AMBER = (233, 163, 25, 255)
GOLD = (212, 168, 67, 255)
GOLD_D = (170, 130, 40, 255)
RED_PIN = (196, 72, 72, 255)
WOOD = (196, 165, 116, 255)
WOOD_D = (154, 123, 79, 255)
SLATE = (100, 116, 139, 255)
SLATE_L = (148, 163, 184, 255)
COFFEE = (90, 58, 40, 255)
SKIN = (232, 184, 152, 255)


class Canvas:
    def __init__(self, w: int, h: int):
        self.w, self.h = w, h
        self.img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        self.px = self.img.load()

    def p(self, x: int, y: int, c: tuple[int, int, int, int]):
        if 0 <= x < self.w and 0 <= y < self.h and c[3] > 0:
            self.px[x, y] = c

    def rect(self, x: int, y: int, w: int, h: int, c: tuple[int, int, int, int]):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.p(xx, yy, c)

    def hline(self, x: int, y: int, w: int, c: tuple[int, int, int, int]):
        self.rect(x, y, w, 1, c)

    def vline(self, x: int, y: int, h: int, c: tuple[int, int, int, int]):
        self.rect(x, y, 1, h, c)

    def outline(self, x: int, y: int, w: int, h: int, c=OUTLINE):
        self.hline(x, y, w, c)
        self.hline(x, y + h - 1, w, c)
        self.vline(x, y, h, c)
        self.vline(x + w - 1, y, h, c)

    def round_rect(self, x: int, y: int, w: int, h: int, fill, border=OUTLINE, r=2):
        """Pixel-rounded rect (2px corners), hard edges only."""
        self.rect(x + r, y, w - 2 * r, h, fill)
        self.rect(x, y + r, w, h - 2 * r, fill)
        # corner fills
        for cx, cy in ((x + 1, y + 1), (x + w - 2, y + 1), (x + 1, y + h - 2), (x + w - 2, y + h - 2)):
            self.p(cx, cy, fill)
        # border
        self.hline(x + r, y, w - 2 * r, border)
        self.hline(x + r, y + h - 1, w - 2 * r, border)
        self.vline(x, y + r, h - 2 * r, border)
        self.vline(x + w - 1, y + r, h - 2 * r, border)
        self.p(x + 1, y + 1, border)
        self.p(x + w - 2, y + 1, border)
        self.p(x + 1, y + h - 2, border)
        self.p(x + w - 2, y + h - 2, border)

    def oval(self, x: int, y: int, w: int, h: int, c):
        cx, cy = x + w / 2, y + h / 2
        rx, ry = max(w / 2, 0.5), max(h / 2, 0.5)
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                nx = (xx + 0.5 - cx) / rx
                ny = (yy + 0.5 - cy) / ry
                if nx * nx + ny * ny <= 1.0:
                    self.p(xx, yy, c)


def button(fill, fill_d, fill_l, w=72, h=24) -> Canvas:
    c = Canvas(w, h)
    c.round_rect(0, 0, w, h, fill_d, OUTLINE, 2)
    c.round_rect(1, 1, w - 2, h - 3, fill, OUTLINE, 2)
    # top highlight (raised)
    c.hline(3, 2, w - 6, fill_l)
    c.hline(4, 3, w - 8, fill_l)
    # bottom shade
    c.hline(3, h - 3, w - 6, fill_d)
    return c


def btn_primary() -> Canvas:
    return button(PRIMARY, PRIMARY_D, PRIMARY_L)


def btn_secondary() -> Canvas:
    return button(SECONDARY, SECONDARY_D, SECONDARY_L)


def btn_success() -> Canvas:
    return button(SUCCESS, SUCCESS_D, SUCCESS_L)


def btn_alert() -> Canvas:
    return button(ALERT, ALERT_D, ALERT_L)


def tab(active: bool, w=48, h=20) -> Canvas:
    c = Canvas(w, h)
    fill = PRIMARY if active else SECONDARY
    fill_d = PRIMARY_D if active else SECONDARY_D
    fill_l = PRIMARY_L if active else SECONDARY_L
    c.round_rect(0, 2, w, h - 2, fill_d, OUTLINE, 2)
    c.round_rect(1, 2, w - 2, h - 3, fill, OUTLINE, 2)
    if active:
        c.hline(3, 3, w - 6, fill_l)
        c.hline(2, h - 1, w - 4, PRIMARY_L)
    return c


def tab_active() -> Canvas:
    return tab(True)


def tab_inactive() -> Canvas:
    return tab(False)


def util_btn(kind: str) -> Canvas:
    """Small square chrome button (refresh / expand)."""
    c = Canvas(16, 16)
    c.round_rect(0, 0, 16, 16, SECONDARY, OUTLINE, 2)
    c.round_rect(1, 1, 14, 13, PANEL_L, OUTLINE, 2)
    c.hline(3, 2, 10, SLATE_L)
    if kind == "refresh":
        # circular arrow
        c.oval(4, 4, 8, 8, OUTLINE)
        c.oval(5, 5, 6, 6, PANEL_L)
        c.rect(9, 3, 3, 3, SLATE_L)
        c.p(11, 4, OUTLINE)
    else:
        # expand arrows
        c.p(4, 4, SLATE_L)
        c.p(5, 4, SLATE_L)
        c.p(4, 5, SLATE_L)
        c.p(11, 4, SLATE_L)
        c.p(10, 4, SLATE_L)
        c.p(11, 5, SLATE_L)
        c.p(4, 11, SLATE_L)
        c.p(4, 10, SLATE_L)
        c.p(5, 11, SLATE_L)
        c.p(11, 11, SLATE_L)
        c.p(10, 11, SLATE_L)
        c.p(11, 10, SLATE_L)
    return c


def util_refresh() -> Canvas:
    return util_btn("refresh")


def util_expand() -> Canvas:
    return util_btn("expand")


# --- 9-slice panel pieces (8×8 corners / edges, 8×8 fill) ---

def panel_fill() -> Canvas:
    c = Canvas(8, 8)
    c.rect(0, 0, 8, 8, PANEL_SOLID)
    return c


def panel_corner(tl=True, tr=False, bl=False, br=False) -> Canvas:
    c = Canvas(8, 8)
    c.rect(0, 0, 8, 8, PANEL_SOLID)
    if tl:
        c.p(0, 0, (0, 0, 0, 0))
        c.hline(1, 0, 7, PANEL_BORDER)
        c.vline(0, 1, 7, PANEL_BORDER)
        c.p(1, 1, PANEL_BORDER)
    if tr:
        c.p(7, 0, (0, 0, 0, 0))
        c.hline(0, 0, 7, PANEL_BORDER)
        c.vline(7, 1, 7, PANEL_BORDER)
        c.p(6, 1, PANEL_BORDER)
    if bl:
        c.p(0, 7, (0, 0, 0, 0))
        c.hline(1, 7, 7, PANEL_BORDER)
        c.vline(0, 0, 7, PANEL_BORDER)
        c.p(1, 6, PANEL_BORDER)
    if br:
        c.p(7, 7, (0, 0, 0, 0))
        c.hline(0, 7, 7, PANEL_BORDER)
        c.vline(7, 0, 7, PANEL_BORDER)
        c.p(6, 6, PANEL_BORDER)
    return c


def panel_corner_tl() -> Canvas:
    return panel_corner(tl=True)


def panel_corner_tr() -> Canvas:
    return panel_corner(tr=True)


def panel_corner_bl() -> Canvas:
    return panel_corner(bl=True)


def panel_corner_br() -> Canvas:
    return panel_corner(br=True)


def panel_edge_n() -> Canvas:
    c = Canvas(8, 8)
    c.rect(0, 0, 8, 8, PANEL_SOLID)
    c.hline(0, 0, 8, PANEL_BORDER)
    return c


def panel_edge_s() -> Canvas:
    c = Canvas(8, 8)
    c.rect(0, 0, 8, 8, PANEL_SOLID)
    c.hline(0, 7, 8, PANEL_BORDER)
    return c


def panel_edge_w() -> Canvas:
    c = Canvas(8, 8)
    c.rect(0, 0, 8, 8, PANEL_SOLID)
    c.vline(0, 0, 8, PANEL_BORDER)
    return c


def panel_edge_e() -> Canvas:
    c = Canvas(8, 8)
    c.rect(0, 0, 8, 8, PANEL_SOLID)
    c.vline(7, 0, 8, PANEL_BORDER)
    return c


def panel_dialogue() -> Canvas:
    """
    Soft dark dialogue chrome: left portrait slot + nameplate + text area.
    Text is left empty for runtime typography (art bible).
    192×72
    """
    w, h = 192, 72
    c = Canvas(w, h)
    # outer soft dark panel
    c.round_rect(0, 0, w, h, PANEL_SOLID, PANEL_BORDER, 3)
    c.hline(4, 2, w - 8, PANEL_L)
    # inner cream text well
    c.round_rect(6, 6, w - 12, h - 12, CREAM, OUTLINE, 2)
    c.round_rect(7, 7, w - 14, h - 14, CREAM, CREAM_D, 2)
    # portrait slot (left)
    c.round_rect(12, 12, 40, 48, PANEL_L, OUTLINE, 2)
    c.round_rect(14, 14, 36, 44, (226, 232, 240, 255), PANEL_BORDER, 2)
    # portrait placeholder bust (neutral silhouette — not a cast likeness)
    c.oval(22, 20, 20, 16, SKIN)
    c.rect(24, 18, 16, 6, WOOD_D)  # hair
    c.rect(26, 34, 12, 14, TEAL)  # shirt
    c.rect(24, 34, 16, 4, SLATE)
    # nameplate bar
    c.round_rect(58, 12, 72, 12, WHITE, OUTLINE, 2)
    c.hline(60, 14, 40, INK)  # name underline placeholder
    c.hline(60, 18, 28, SLATE_L)
    # text lines placeholders
    for i, lw in enumerate((96, 88, 72)):
        c.hline(58, 32 + i * 6, lw, SLATE_L)
    # continue chevron
    c.p(176, 56, SLATE)
    c.p(175, 55, SLATE)
    c.p(177, 55, SLATE)
    c.p(174, 54, SLATE)
    c.p(178, 54, SLATE)
    return c


def toast_new_task() -> Canvas:
    """New Task toast chrome — empty body for runtime copy. 128×80"""
    w, h = 128, 80
    c = Canvas(w, h)
    c.round_rect(0, 0, w, h, CREAM, OUTLINE, 2)
    c.round_rect(1, 1, w - 2, h - 2, CREAM, CREAM_D, 2)
    # header strip
    c.rect(2, 2, w - 4, 16, WHITE)
    c.hline(2, 18, w - 4, CREAM_D)
    # title bar mark + close
    c.hline(8, 8, 36, INK)
    c.hline(8, 12, 24, SLATE)
    c.round_rect(w - 18, 5, 10, 10, CREAM_D, OUTLINE, 2)
    c.p(w - 15, 8, INK)
    c.p(w - 14, 9, INK)
    c.p(w - 13, 10, INK)
    c.p(w - 13, 8, INK)
    c.p(w - 15, 10, INK)
    # body lines
    c.hline(8, 28, 100, SLATE)
    c.hline(8, 34, 88, SLATE_L)
    c.hline(8, 40, 72, SLATE_L)
    # deadline chip
    c.round_rect(8, 48, 56, 10, (254, 243, 199, 255), AMBER, 2)
    c.hline(12, 52, 40, WOOD_D)
    # action buttons (secondary / primary mini)
    c.round_rect(54, 62, 28, 12, SLATE_L, OUTLINE, 2)
    c.hline(56, 63, 24, WHITE)
    c.round_rect(86, 62, 34, 12, PRIMARY, OUTLINE, 2)
    c.hline(88, 63, 30, PRIMARY_L)
    return c


# --- Inventory icons 24×24 ---

def icon_notebook() -> Canvas:
    c = Canvas(24, 24)
    c.rect(5, 3, 14, 18, WOOD)
    c.outline(5, 3, 14, 18)
    c.rect(5, 3, 3, 18, WOOD_D)  # spine
    c.vline(8, 5, 14, CREAM_D)
    for y in (7, 10, 13, 16):
        c.hline(10, y, 7, SLATE_L)
    c.rect(15, 11, 2, 3, SLATE)  # clasp
    return c


def icon_envelope() -> Canvas:
    c = Canvas(24, 24)
    c.rect(3, 7, 18, 12, WHITE)
    c.outline(3, 7, 18, 12)
    # flap V
    for i in range(9):
        c.p(4 + i, 8 + i // 2, SLATE_L)
        c.p(20 - i, 8 + i // 2, SLATE_L)
    c.hline(3, 7, 18, OUTLINE)
    return c


def icon_mug() -> Canvas:
    c = Canvas(24, 24)
    c.rect(5, 6, 11, 14, WHITE)
    c.outline(5, 6, 11, 14)
    c.rect(6, 8, 9, 6, COFFEE)
    c.rect(6, 8, 9, 2, WOOD_D)
    # handle
    c.rect(16, 10, 4, 8, OUTLINE)
    c.rect(16, 11, 3, 6, WHITE)
    return c


def icon_badge() -> Canvas:
    c = Canvas(24, 24)
    c.rect(5, 4, 14, 17, WHITE)
    c.outline(5, 4, 14, 17)
    c.rect(5, 4, 14, 5, PRIMARY)
    c.hline(5, 4, 14, PRIMARY_L)
    # photo
    c.rect(7, 11, 6, 7, SLATE_L)
    c.oval(8, 12, 4, 3, SKIN)
    c.rect(8, 15, 4, 2, TEAL)
    # lines
    c.hline(14, 12, 4, SLATE)
    c.hline(14, 15, 3, SLATE_L)
    return c


def icon_phone() -> Canvas:
    c = Canvas(24, 24)
    c.round_rect(7, 2, 10, 20, SLATE, OUTLINE, 2)
    c.rect(8, 4, 8, 14, PANEL_SOLID)
    c.rect(9, 5, 6, 4, PRIMARY_D)
    c.rect(9, 10, 6, 2, TEAL)
    c.oval(10, 19, 4, 2, SLATE_L)  # home
    return c


def icon_folder() -> Canvas:
    c = Canvas(24, 24)
    c.rect(3, 8, 18, 12, (147, 180, 210, 255))
    c.outline(3, 8, 18, 12)
    c.rect(3, 6, 8, 4, (120, 155, 190, 255))
    c.outline(3, 6, 8, 4)
    c.rect(7, 10, 10, 8, WHITE)
    c.hline(8, 12, 8, SLATE_L)
    c.hline(8, 14, 6, SLATE_L)
    return c


# --- System icons 16×16 ---

def icon_location() -> Canvas:
    c = Canvas(16, 16)
    c.oval(3, 1, 10, 10, RED_PIN)
    c.oval(6, 4, 4, 4, OUTLINE)
    c.oval(7, 5, 2, 2, WHITE)
    # pin tip
    c.p(7, 11, RED_PIN)
    c.p(8, 11, RED_PIN)
    c.p(7, 12, RED_PIN)
    c.p(8, 12, RED_PIN)
    c.p(7, 13, OUTLINE)
    c.p(8, 13, OUTLINE)
    c.p(7, 14, OUTLINE)
    return c


def icon_calendar() -> Canvas:
    c = Canvas(16, 16)
    c.rect(2, 3, 12, 12, WHITE)
    c.outline(2, 3, 12, 12)
    c.rect(2, 3, 12, 4, RED_PIN)
    c.vline(5, 1, 3, SLATE)
    c.vline(10, 1, 3, SLATE)
    # "25"-like marks
    c.rect(5, 9, 2, 4, INK)
    c.rect(9, 9, 2, 4, INK)
    c.hline(5, 9, 3, INK)
    return c


def icon_settings() -> Canvas:
    c = Canvas(16, 16)
    c.oval(3, 3, 10, 10, SLATE)
    c.oval(5, 5, 6, 6, PANEL_L)
    c.oval(6, 6, 4, 4, SLATE_L)
    # teeth
    for x, y in ((7, 1), (7, 13), (1, 7), (13, 7), (3, 3), (11, 3), (3, 11), (11, 11)):
        c.rect(x, y, 2, 2, SLATE)
    return c


def icon_mail() -> Canvas:
    c = Canvas(16, 16)
    c.rect(1, 4, 14, 10, WHITE)
    c.outline(1, 4, 14, 10)
    for i in range(7):
        c.p(2 + i, 5 + i // 2, SLATE)
        c.p(13 - i, 5 + i // 2, SLATE)
    return c


def icon_lock() -> Canvas:
    c = Canvas(16, 16)
    c.rect(4, 7, 8, 7, SLATE)
    c.outline(4, 7, 8, 7)
    c.rect(5, 8, 6, 3, SLATE_L)
    # shackle
    c.rect(5, 3, 2, 5, SLATE_L)
    c.rect(9, 3, 2, 5, SLATE_L)
    c.hline(5, 3, 6, SLATE_L)
    c.rect(7, 10, 2, 3, AMBER)  # keyhole
    return c


def icon_trophy() -> Canvas:
    c = Canvas(16, 16)
    c.rect(5, 3, 6, 6, GOLD)
    c.outline(5, 3, 6, 6)
    c.rect(3, 4, 2, 3, GOLD_D)  # handles
    c.rect(11, 4, 2, 3, GOLD_D)
    c.rect(6, 9, 4, 2, GOLD_D)
    c.rect(5, 11, 6, 2, SLATE)
    c.rect(4, 13, 8, 2, GOLD)
    c.p(7, 5, WHITE)
    return c


def icon_cloud() -> Canvas:
    c = Canvas(16, 16)
    c.oval(2, 6, 8, 6, SLATE_L)
    c.oval(6, 4, 9, 8, WHITE)
    c.oval(4, 7, 10, 6, WHITE)
    c.outline(3, 5, 11, 8)
    # soft bottom without AA: redraw fill over outline gaps
    c.oval(5, 6, 8, 5, WHITE)
    return c


ASSETS = [
    # chrome
    ("panel_dialogue", panel_dialogue),
    ("toast_new_task", toast_new_task),
    ("btn_primary", btn_primary),
    ("btn_secondary", btn_secondary),
    ("btn_success", btn_success),
    ("btn_alert", btn_alert),
    ("tab_active", tab_active),
    ("tab_inactive", tab_inactive),
    ("util_refresh", util_refresh),
    ("util_expand", util_expand),
    # 9-slice
    ("panel_fill", panel_fill),
    ("panel_corner_tl", panel_corner_tl),
    ("panel_corner_tr", panel_corner_tr),
    ("panel_corner_bl", panel_corner_bl),
    ("panel_corner_br", panel_corner_br),
    ("panel_edge_n", panel_edge_n),
    ("panel_edge_e", panel_edge_e),
    ("panel_edge_s", panel_edge_s),
    ("panel_edge_w", panel_edge_w),
    # inventory 24×24
    ("icon_notebook", icon_notebook),
    ("icon_envelope", icon_envelope),
    ("icon_mug", icon_mug),
    ("icon_badge", icon_badge),
    ("icon_phone", icon_phone),
    ("icon_folder", icon_folder),
    # system 16×16
    ("icon_location", icon_location),
    ("icon_calendar", icon_calendar),
    ("icon_settings", icon_settings),
    ("icon_mail", icon_mail),
    ("icon_lock", icon_lock),
    ("icon_trophy", icon_trophy),
    ("icon_cloud", icon_cloud),
]


def fit_in_cell(src: Image.Image, cell: int = CELL) -> Image.Image:
    canvas = Image.new("RGBA", (cell, cell), (0, 0, 0, 0))
    # centre; if larger than cell, nearest-neighbour shrink
    img = src
    if img.width > cell - 2 or img.height > cell - 2:
        scale = min((cell - 2) / img.width, (cell - 2) / img.height)
        img = img.resize(
            (max(1, int(img.width * scale)), max(1, int(img.height * scale))),
            Image.Resampling.NEAREST,
        )
    x = (cell - img.width) // 2
    y = (cell - img.height) // 2
    canvas.alpha_composite(img, (x, y))
    return canvas


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    singles: list[tuple[str, Image.Image]] = []
    for name, builder in ASSETS:
        img = builder().img
        path = OUT / f"{name}.png"
        img.save(path, optimize=False)
        singles.append((name, img))
        print(f"  wrote {path.relative_to(ROOT)} ({img.width}×{img.height})")

    # Atlas: pack by category rows for readability
    # Row0 chrome large (dialogue+toast scaled into cells), then buttons/tabs, 9slice, icons
    cols = 8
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
        ox = (CELL - min(img.width, CELL)) // 2
        oy = (CELL - min(img.height, CELL)) // 2
        # For oversized (dialogue/toast), frame points at scaled cell content
        if img.width > CELL - 2 or img.height > CELL - 2:
            frames[name] = {
                "x": x + 1,
                "y": y + 1,
                "w": CELL - 2,
                "h": CELL - 2,
                "native": {"w": img.width, "h": img.height},
                "file": f"{name}.png",
                "note": "use single file for native resolution; atlas cell is preview-scaled",
            }
        else:
            frames[name] = {
                "x": x + ox,
                "y": y + oy,
                "w": img.width,
                "h": img.height,
                "file": f"{name}.png",
            }

    atlas_path = OUT / "ui_chrome.png"
    atlas.save(atlas_path, optimize=False)

    metadata = {
        "image": "ui_chrome.png",
        "format": "RGBA8888",
        "style": "productsim_hd_pixel_ui",
        "cell": CELL,
        "gutter": GUTTER,
        "cols": cols,
        "rows": rows,
        "count": len(singles),
        "categories": {
            "chrome": [
                "panel_dialogue",
                "toast_new_task",
                "btn_primary",
                "btn_secondary",
                "btn_success",
                "btn_alert",
                "tab_active",
                "tab_inactive",
                "util_refresh",
                "util_expand",
            ],
            "nineSlice": [
                "panel_fill",
                "panel_corner_tl",
                "panel_corner_tr",
                "panel_corner_bl",
                "panel_corner_br",
                "panel_edge_n",
                "panel_edge_e",
                "panel_edge_s",
                "panel_edge_w",
            ],
            "inventoryIcons24": [
                "icon_notebook",
                "icon_envelope",
                "icon_mug",
                "icon_badge",
                "icon_phone",
                "icon_folder",
            ],
            "systemIcons16": [
                "icon_location",
                "icon_calendar",
                "icon_settings",
                "icon_mail",
                "icon_lock",
                "icon_trophy",
                "icon_cloud",
            ],
        },
        "frames": frames,
    }
    (OUT / "ui_chrome.json").write_text(
        json.dumps(metadata, indent=2) + "\n", encoding="utf-8"
    )

    # Preview board
    preview = Image.new("RGBA", (cols * 80, rows * 80), (30, 41, 59, 255))
    draw = ImageDraw.Draw(preview)
    for index, (name, img) in enumerate(singles):
        col, row = index % cols, index // cols
        px, py = col * 80, row * 80
        scaled = fit_in_cell(img, 76).resize((76, 76), Image.Resampling.NEAREST)
        preview.alpha_composite(scaled, (px + 2, py + 2))
        draw.rectangle([px, py, px + 79, py + 79], outline=(51, 65, 85, 255))
    preview.save(OUT / "ui_chrome_preview.png", optimize=False)
    print(f"  atlas {atlas_path.relative_to(ROOT)} ({atlas_w}×{atlas_h})")
    print(f"  {len(singles)} singles + preview")


if __name__ == "__main__":
    main()
