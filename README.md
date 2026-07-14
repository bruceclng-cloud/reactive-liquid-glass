# Reactive Liquid Glass

A small, dependency-free liquid glass material for the web. This branch treats visible white and near-white webpage surfaces as environmental light sources, so the highlight, chromatic rim, and opposing shadow respond to the page itself.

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

## Environment light

The controller automatically considers the backgrounds of `main section` and `main > div` elements. Mark any additional element that should always behave as a bright source:

```html
<section data-liquid-light-surface>...</section>
```

Bright CSS colors and gradients are approximated from computed styles and weighted by visible area. Background images and video pixels are not sampled; mark their containing element explicitly when needed.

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
