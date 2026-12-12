# Victor cassette speaker • motion study

Bryan wants a fresh take on the Victor Cassette Bluetooth Speaker portfolio thumbnail. Use the individual assets here to explore your own motion direction. The MP4 is an early reference. The brief is to make a gesture specific to this product, such as the reels catching and the stripes unspooling into a musical staff. Keep the resting frame strong and legible in the portfolio grid.

Work in the current Astro checkout. Bring over only the assets you use. Preserve the project link, keyboard navigation, touch access and reduced-motion preference. Show Bryan a preview before publishing.

## Rebuilding the reference

The scene is 1280 × 800. Draw these layers in order.

1. Place amber.svg, rings-left/right, stripes-left/right, staff-left/right at full scene size. Each side is a separate SVG. The speaker covers their inner ends.
2. Place notes.svg at (155,245) and (1084,560), rotated −16.6° and 16° at 1.05×. Place note.svg at (235,154) and (1175,482), rotated 12.6° and 23.5° at 0.8×. For both use (16,58) as the local anchor. Center spark.svg at (289,90) and (1025,675) at 60 px wide, then at (73,326) and (1170,650) at 30 px wide.
3. Place shadow.svg full frame. Move it independently of the product.
4. Group the transparent speaker.png with two copies of reel.svg and one equalizer.svg. In the original 1580 × 995 image coordinates, center the 164 × 164 reels at (481,452) and (1096,452). Place the 261 × 91 equalizer at top left (657,410). The 19 bar groups are editable. Rotate each reel around its own center.
5. Apply translate(640 408) rotate(-8.31) scale(.525) translate(-790 -498) to the entire product group in SVG.

The speaker is a generated illustration. The reels and equalizer are graphic embellishments. Use the original product photography for factual detail. The SVGs approximate the original procedural drawing. The reference renderer adds fine grain and varies the curves and bar heights over time.

## Reference files

Victor-Card.mp4 is a silent six-second preview. For the original drawing and timing math see pulse.cpp. Optional Linux rebuild with Cairo and FFmpeg from this directory follows.

```sh
g++ -O3 pulse.cpp -l:libcairo.so.2 -o pulse
./pulse | ffmpeg -f rawvideo -pix_fmt bgra -s 1280x800 -r 30 -i - -c:v libx264 -pix_fmt yuv420p -crf 16 -an reference.mp4
```
