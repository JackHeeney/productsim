# Art Bible

**Status:** Approved direction  
**Last updated:** 2026-07-24  
**North-star reference:** `assets/reference/office-pixel-north-star.png`

## Direction

Modern **HD pixel-art office sim** — Habbo / Kairosoft-adjacent warmth and readability:

- Clean corporate palette (muted blues, greys, warm wood, soft greens)
- Top-down / slight 3/4 readable rooms (not side-scroller platformer)
- Diverse business-casual characters (32×32 walk, larger talk portraits)
- Modular furniture props: desks, monitors, plants, sofas, elevators, meeting tables
- Multi-floor building fantasy (lobby → departments → rooftop later)
- Dialogue: in-frame portrait + nameplate + soft panel (as on the reference sheet)

**Not:** rubber-hose cartoons; flat coloured collision blocks as the finished look; copying protected Habbo/Kairosoft assets or logos.

## Canvas

- Logical playfield fills the browser stage; art authored at **16×16** tiles, **32×32** characters
- Integer scale where possible; `image-rendering: pixelated` on sprites
- UI chrome may be HTML over Phaser; match the pixel panel language

## Palette (from north star)

| Role | Hex (approx) | Use |
|---|---|---|
| Wall cool | `#5B6B7A` / `#3D4A57` | Exterior/interior walls |
| Carpet grey | `#9AA3AD` | Hallways |
| Carpet blue | `#6B8CAE` | Open office |
| Wood | `#C4A574` | Desks, doors |
| Plant | `#3F8F5A` | Decor |
| Glass | `#A8D4E6` | Windows |
| UI panel | `#1E293B` @ 90% | Dialogue |
| Accent teal | `#2A9D8F` | Product / CTAs |
| Accent amber | `#E9A319` | Engineering |
| Accent slate | `#64748B` | Leadership |

## Character system (target)

Idle / walk / talk / work / celebrate frames; creator for hair, skin, tops, bottoms, shoes, accessories (headphones, coffee, badge). MVP may ship reduced sets; creator is v1 stretch.

## Environments (target floors)

Reception, open office, meeting room, breakroom, server (flavour), elevator shaft, outdoor plaza / building exterior.

## Production rule

Reference sheet = **mood and checklist**, not a drop-in atlas. Source original, commissioned, or clearly licensed packs; redraw AI concepts before ship (see `asset-sourcing-and-licensing.md`).

## Interim (now)

Procedural pixel props in Phaser approximating carpet, desks, elevators, and people until final atlases land — must already *feel* like the north star, not grey rectangles.
