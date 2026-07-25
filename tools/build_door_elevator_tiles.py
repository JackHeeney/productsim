from pathlib import Path
import json

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(
    r"C:\Users\jackh\.codex\generated_images"
    r"\019f96cd-ccd5-7942-920a-3ee4d4adad08"
    r"\call_0lLiuBvMOhenq1d0LlYsHma8.png"
)
OUT = ROOT / "assets" / "tiles" / "doors_elevators"
NAMES = ["wood_door", "glass_door", "elevator_closed", "elevator_open"]


def non_key_spans(image: Image.Image):
    y = image.height // 2
    active = []
    for x in range(image.width):
        r, g, b, _ = image.getpixel((x, y))
        active.append(not (r > 235 and b > 220 and g < 40))
    spans = []
    start = None
    for x, value in enumerate(active + [False]):
        if value and start is None:
            start = x
        elif not value and start is not None:
            spans.append((start, x))
            start = None
    return spans


def quantise(tile: Image.Image):
    rgb = tile.convert("RGB").quantize(colors=20, method=Image.Quantize.MEDIANCUT)
    return rgb.convert("RGBA")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    source = Image.open(SOURCE).convert("RGBA")
    spans = non_key_spans(source)
    if len(spans) != 4:
        raise RuntimeError(f"Expected four modules, found {len(spans)}: {spans}")

    tiles = []
    for name, (x0, x1) in zip(NAMES, spans):
        crop = source.crop((x0, 67, x1, 615))
        side = min(crop.size)
        left = (crop.width - side) // 2
        top = (crop.height - side) // 2
        crop = crop.crop((left, top, left + side, top + side))
        tile = quantise(crop.resize((16, 16), Image.Resampling.NEAREST))
        tile.save(OUT / f"{name}.png", optimize=False)
        tiles.append(tile)

    gutter = 2
    atlas = Image.new("RGBA", (gutter + len(tiles) * (16 + gutter), 20), (0, 0, 0, 0))
    frames = {}
    for index, (name, tile) in enumerate(zip(NAMES, tiles)):
        x = gutter + index * (16 + gutter)
        atlas.alpha_composite(tile, (x, gutter))
        frames[name] = {"x": x, "y": gutter, "w": 16, "h": 16}
    atlas.save(OUT / "productsim_doors_elevators.png", optimize=False)

    metadata = {
        "image": "productsim_doors_elevators.png",
        "format": "RGBA8888",
        "tileSize": 16,
        "gutter": 2,
        "orientation": "wall_elevation",
        "frames": frames,
    }
    (OUT / "productsim_doors_elevators.json").write_text(
        json.dumps(metadata, indent=2) + "\n", encoding="utf-8"
    )

    preview = Image.new("RGBA", (4 * 128, 128), (30, 41, 59, 255))
    for index, tile in enumerate(tiles):
        preview.alpha_composite(
            tile.resize((128, 128), Image.Resampling.NEAREST), (index * 128, 0)
        )
    preview.save(OUT / "productsim_doors_elevators_preview.png", optimize=False)


if __name__ == "__main__":
    main()
