# Project card motion studies

Animated thumbnails for the project cards in the Astro grid, one study per
project. Each one is built from that project's own logo, packaging and
photography, with a gesture that belongs to the product.

| Card (Sanity slug) | Study |
| --- | --- |
| `victor-retro-audio-kit` | Lunchbox, then unboxing: glint on the tin and the speaker ring breathing, then the box's patchwork tiles wave over the frame to the open gift box |
| `Emerson` | The listing, end to end: every A+ module on one angled page, scrolling across Emerson's navy key art |
| `Victor` | Crate digging: the record player's A+ modules as sleeves with a vinyl record sliding inside, flipping forward from the logo sleeve |
| `cubby` | The hero you deserve: Cubby's eyes blink in the dark and look up at the Cubby signal in the window |
| `puchicafe` | Dawn to dusk: light, medium and dark roast as morning sun, midday sun and moon, one day per loop |
| `kale-of-the-wild` | Torn paper trail: ragged paper tears from the key visual to each flavour's flat lay, leaves riding the tear |
| `linkup` | Plans that come together: the identity's shapes fly in and link up, then open a circle on the app in hand |
| `radiant-valley` | Printed in two colours: each label prints its grape plate, then its type plate into register, beside the bottle |

The scenes live in `astro/src/components/thumbnails/motion/`. `kit.ts` holds the
shared pieces, each scene is a pure function of a looping clock, and
`MotionThumb.vue` plays one on a card: it runs on hover or keyboard focus. Touch screens play one loop per visit.
Reduced motion keeps the selected still. Only SVG attributes move, so the cards keep working under the site's
hash-based CSP.

## Assets

`astro/public/projects/motion/` holds the cut assets: logos lifted off their
backgrounds, the Púchicafé bags and walls, the Radiant Valley ink plates (each
label separated into its two inks), square sleeves and module strips from the
A+ banners. `prep_assets.py` rebuilds them from the original project images on
the `cursor/bento-box` branch (`public/images/projects/`):

```sh
python3 -I design/card-motion/prep_assets.py SRC_DIR astro/public/projects/motion PREVIEW_DIR
```

The Retro Audio Kit photos are not in the repo, so that study loads them from
the Sanity CDN at card size.

## Texture and depth

`tex/` holds three seamless tiles (plaster, paper, card stock) made by
`textures.py`. `kit.ts` lays them over a study with `texture()` in an overlay
or soft-light blend, and `vignette()` adds lens falloff. Each study also has its
own depth: cast shadows on the LinkUp shapes and Retro Kit tiles, a second
listing page behind Emerson's, haze between the Púchicafé ridges, a lifting
paper edge on the Kale tears, a recessed window and glass reflections for
Cubby, bevelled tiles and a shelf for the Victor crate.

## Preview renders

```sh
node --experimental-strip-types design/card-motion/render.mjs out-dir [slug ...] --sheet --mp4
```

Needs Node 22.6+ and an FFmpeg built with librsvg. `LOCAL_ASSETS` points at
local copies of the Sanity-only images (`LOCAL_ASSETS/<slug>/<key>.webp`).
