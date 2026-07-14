# Reactive Liquid Glass

A small, dependency-free liquid glass material for the web. This branch treats pointer position as the light source, so the highlight, chromatic rim, and opposing shadow travel together across every glass element.

By Bruce Ng.

## Branches

- `environment-light` — webpage white-content-sensitive lighting. This is the default branch.
- `cursor-light` — pointer-sensitive lighting using the same visual material.

Both branches share the reusable markup and CSS API. Only the controller and branch-facing demo copy differ.

## Use it

Copy `liquid-glass.css` and `liquid-glass.js` into your project, load both files, then mark each glass element:

```html
<link rel="stylesheet" href="liquid-glass.css">

<button class="liquid-glass liquid-glass--burgundy liquid-glass--icon"
        data-liquid-glass
        aria-label="Next">
    <span class="liquid-glass__content" aria-hidden="true">→</span>
</button>

<script src="liquid-glass.js"></script>
```

The default `.liquid-glass` is highly transparent. Add `.liquid-glass--burgundy` for a dull-red body that retains the refractive edge, highlight, and directional shadow.

## Cursor light

The controller maps a fine pointer's viewport position into each glass element. All glass controls therefore share one coherent light source while their local rim angles and shadows remain physically opposed to it.

Touch and coarse-pointer devices use a stable ambient source. Reduced-motion mode updates the optics immediately without interpolation.

## CSS variables

JavaScript drives five custom properties on every `[data-liquid-glass]` element:

- `--light-x` and `--light-y` position the caustic and rim highlight.
- `--rim-angle` rotates the spectral edge.
- `--shadow-x` and `--shadow-y` move the shadow away from the light.

The stylesheet includes reduced-motion, forced-colors, mask, and backdrop-filter fallbacks.

## Run the demo

Serve the directory with any static server, then open `index.html`. For example:

```sh
python3 -m http.server 8080
```

## License

MIT © 2026 Bruce Ng
