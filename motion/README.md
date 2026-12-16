# motion

Remotion project for the portfolio's animated project thumbnails. Each card is
one composition that renders a seamless, muted loop at the card's 16:10 ratio.
Frame 0 is the resting frame and doubles as the still poster.

```sh
cd motion
npm install
npm run studio          # preview and scrub in Remotion Studio
npm run render:victor   # out/victor-cassette.{mp4,webm} + poster.jpg (needs ffmpeg)
```

## Compositions

| id | source | notes |
| --- | --- | --- |
| `VictorCassette` | `src/victor/` | 6 s at 30 fps. Quiet labeled product shot; labels are props from the Sanity project. |

`src/victor/motion.ts` holds the timing: the play envelope, the key press
spring, the beat, and the tape run. Every periodic term repeats a whole number
of times per loop, so the last frame flows back into frame 0.

## Agent skills

Remotion's official agent skills are listed in `skills-lock.json`. The repo ignores
`.agents` and `.claude`, so run `npx remotion skills add` here after cloning, then
open Claude Code from this folder to use them.

## License

Remotion is free for individuals and companies of up to 3 people. Larger
companies need a company license: https://www.remotion.dev/docs/license
