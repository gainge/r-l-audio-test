# Audio L/R Channel Tester

A static page for figuring out which earbud is left and which is right. Tap a
side and a voice says "left" or "right" in that earbud only — the spoken word is
the label, the hard pan tells you the physical side.

## Use
Put your headphones on and tap **Left** or **Right**.

## How it works

- Spoken clips are pre-generated from macOS's built-in `say` voice and stored
  base64-encoded in `audio-data.js`. They're inlined (rather than fetched) because
  Chrome blocks `fetch`/XHR — and `type="module"` scripts — on `file://`.
- The clips are mono. The browser routes each through a `StereoPannerNode` panned
  fully left (`-1`) or right (`+1`), so panning is exact and doesn't depend on how
  the source files were recorded.
- The `AudioContext` is created on first tap to satisfy browser autoplay policies.

## Regenerating the voice clips

Requires macOS (`say` + `afconvert` are built in):

```sh
./generate-clips.sh
```

Pass a different voice by editing the `say` call (e.g. `say -v Daniel`).
See `say -v '?'` for installed voices.
