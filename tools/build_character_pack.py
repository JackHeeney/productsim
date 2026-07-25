from pathlib import Path
import json

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = Path(
    r"C:\Users\jackh\.codex\generated_images"
    r"\019f96cd-ccd5-7942-920a-3ee4d4adad08"
)
OUT = ROOT / "assets" / "characters"
SPRITES = OUT / "sprites"
PORTRAITS = OUT / "portraits"

SOURCES = {
    "player_01": ("call_oIi99CHaVuFpbXQZ3pVOfiJg.png", "player", True),
    "amira": ("call_B2MbxLi4aDCDgWAfuzPwbBQv.png", "product_lead", True),
    "dylan": ("call_Eigm2a4L9Ae1EIJpqQxUuXka.png", "cpo", True),
    "priya": ("call_s9fsTlpfkFcKPVr25BG6MHvn.png", "engineer", True),
    "leo": ("call_zdY9xIyduRfxxiySfnVCi4Dv.png", "design", True),
    "jordan": ("call_BRhkaO3WiJvAA24crIVtvr5w.png", "sales", True),
    "hafsa": ("call_sHKRfH3pQetyysmMzhCOaqjl.png", "support", True),
    "player_02": ("call_XSkWgNmZZANzZICF9vNz0mNi.png", None, False),
    "player_03": ("call_3WfQIlcN3OnmXuty05YOJV6I.png", None, False),
    "player_04": ("call_Wnz7mRBM2zjIGQQgXmZhP8tw.png", None, False),
    "player_05": ("call_ks8yJeuMlZUOKNQGzN7fNK1y.png", None, False),
    "player_06": ("call_0eGmpCiqWNrUSNksU68nxyNX.png", None, False),
}

FRAME_NAMES = [
    "idle_1", "idle_2", "walk_down_1", "walk_down_2",
    "walk_left_1", "walk_left_2", "walk_right_1", "walk_right_2",
    "walk_up_1", "walk_up_2", "talk_1", "talk_2",
    "work_sit_1", "work_sit_2", "celebrate_1", "celebrate_2",
]
EMOTIONS = ["neutral", "pleased", "concerned", "firm", "tired"]


def is_key(pixel):
    r, g, b, *_ = pixel
    bright_key = r > 160 and b > 150 and g < min(r, b) * 0.68
    dark_key_fringe = r > 40 and b > 40 and g < 18 and abs(r - b) < 50
    return bright_key or dark_key_fringe


def transparent_crop(image, padding=0):
    rgba = image.convert("RGBA")
    px = rgba.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            if is_key(px[x, y]):
                px[x, y] = (0, 0, 0, 0)
    alpha = rgba.getchannel("A")
    bbox = alpha.getbbox()
    if not bbox:
        return Image.new("RGBA", (1, 1), (0, 0, 0, 0))
    left = max(0, bbox[0] - padding)
    top = max(0, bbox[1] - padding)
    right = min(rgba.width, bbox[2] + padding)
    bottom = min(rgba.height, bbox[3] + padding)
    return rgba.crop((left, top, right, bottom))


def fit_asset(image, size, bottom_align=True):
    inner = size - 2
    scale = min(inner / image.width, inner / image.height)
    resized = image.resize(
        (max(1, round(image.width * scale)), max(1, round(image.height * scale))),
        Image.Resampling.NEAREST,
    )
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x = (size - resized.width) // 2
    y = size - resized.height - 1 if bottom_align else (size - resized.height) // 2
    canvas.alpha_composite(resized, (x, y))
    return canvas


def cell_crop(image, col, row, cols, rows, y0=0, y1=None):
    y1 = image.height if y1 is None else y1
    width = image.width / cols
    height = (y1 - y0) / rows
    inset_x = max(3, int(width * 0.06))
    inset_y = max(3, int(height * 0.05))
    left = round(col * width) + inset_x
    right = round((col + 1) * width) - inset_x
    top = y0 + round(row * height) + inset_y
    bottom = y0 + round((row + 1) * height) - inset_y
    return image.crop((left, top, right, bottom))


def build_character(name, filename, role, has_portraits):
    source = Image.open(SOURCE_ROOT / filename).convert("RGBA")
    sprite_bottom = round(source.height * (0.81 if has_portraits else 1.0))
    frames = []
    for index in range(16):
        row, col = divmod(index, 4)
        cell = cell_crop(source, col, row, 4, 4, 0, sprite_bottom)
        frames.append(fit_asset(transparent_crop(cell), 32, bottom_align=True))

    gutter = 2
    sheet = Image.new("RGBA", (gutter + 4 * (32 + gutter), gutter + 4 * (32 + gutter)), (0, 0, 0, 0))
    frame_meta = {}
    for index, (frame_name, frame) in enumerate(zip(FRAME_NAMES, frames)):
        row, col = divmod(index, 4)
        x = gutter + col * (32 + gutter)
        y = gutter + row * (32 + gutter)
        sheet.alpha_composite(frame, (x, y))
        frame_meta[frame_name] = {"x": x, "y": y, "w": 32, "h": 32}
    sheet_name = f"char_{name}_32.png"
    sheet.save(SPRITES / sheet_name, optimize=False)

    portrait_files = []
    if has_portraits:
        for col, emotion in enumerate(EMOTIONS):
            cell = cell_crop(source, col, 0, 5, 1, sprite_bottom, source.height)
            portrait = fit_asset(transparent_crop(cell), 64, bottom_align=True)
            portrait_name = f"portrait_{role}_{emotion}.png"
            portrait.save(PORTRAITS / portrait_name, optimize=False)
            portrait_files.append(portrait_name)

    return {
        "image": sheet_name,
        "frameSize": 32,
        "gutter": gutter,
        "frames": frame_meta,
        "portraits": portrait_files,
    }


def main():
    SPRITES.mkdir(parents=True, exist_ok=True)
    PORTRAITS.mkdir(parents=True, exist_ok=True)
    manifest = {
        "format": "RGBA8888",
        "characters": {},
        "animations": {
            "idle": ["idle_1", "idle_2"],
            "walk_down": ["walk_down_1", "walk_down_2"],
            "walk_left": ["walk_left_1", "walk_left_2"],
            "walk_right": ["walk_right_1", "walk_right_2"],
            "walk_up": ["walk_up_1", "walk_up_2"],
            "talk": ["talk_1", "talk_2"],
            "work_sit": ["work_sit_1", "work_sit_2"],
            "celebrate": ["celebrate_1", "celebrate_2"],
        },
    }
    for name, (filename, role, has_portraits) in SOURCES.items():
        manifest["characters"][name] = build_character(name, filename, role, has_portraits)
    (OUT / "productsim_character_manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )

    preview_names = list(SOURCES)
    preview = Image.new("RGBA", (6 * 96, 2 * 96), (30, 41, 59, 255))
    for index, name in enumerate(preview_names):
        sheet = Image.open(SPRITES / f"char_{name}_32.png").convert("RGBA")
        frame = sheet.crop((2, 2, 34, 34)).resize((96, 96), Image.Resampling.NEAREST)
        preview.alpha_composite(frame, ((index % 6) * 96, (index // 6) * 96))
    preview.save(OUT / "productsim_character_cast_preview.png", optimize=False)


if __name__ == "__main__":
    main()
