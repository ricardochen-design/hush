# hush

A quiet place: an experimental web interface that helps you calm down.

Most interfaces reward speed: scroll, swipe, refresh, move on. *hush* inverts that relationship. It is a small calming space where rushing never works. Nothing can be reached by clicking a link or scrolling, and every step only opens when the visitor slows down, holds still, and breathes.

## Experience

| Scene | What happens | How it advances |
| --- | --- | --- |
| **Still** | "breathe." starts blurred. Moving the cursor blurs it more. | Keep the pointer still until the text comes into focus |
| **Noise** | A swarm of everyday worries (deadlines, emails, "what if") jitters across the screen. | Press and hold; the worries drift away and a reassurance appears |
| **Dark** | The page goes dark. A spotlight follows the pointer over a field of words. | Find the three hidden words: *you are okay* |
| **Breath** | A glowing circle slowly expands and contracts. | Hold while it grows, release while it fades |
| **End** | Shows how many seconds of quiet the visitor gave themselves. | Hold to begin again |

A thin progress line along the bottom edge shows how close the visitor is to the next scene. It fills while they pay attention and drains when they rush.

## Technical notes

- **Scene system.** Each scene is a `<section>` with a `data-scene` name. `script.js` keeps a `behaviour` object with one function per scene. Every frame, the current scene's function returns the new progress value (0 to 1). When it reaches 1, the next scene is shown.
- **Pointer speed.** Pointer movement is added up each frame and smoothed (`speed += (travel - speed) * 0.15`), so a single value describes how restless the visitor is. That value drives the blur in the first scene.
- **CSS custom properties as the bridge.** JavaScript only writes variables (`--p`, `--x`, `--y`, `--blur`, `--s`); CSS decides how they look. The spotlight is a `radial-gradient` mask positioned at `--x`/`--y`, and the progress line is `scaleX(var(--p))`.
- **Hold state.** One `holding` class on `<body>` controls both the scattering noise words and the revealed question, using transitions only.
- **Breathing.** The circle follows `(1 - cos t) / 2` on an 8-second cycle. The sign of `sin t` tells whether it is growing, which is compared with whether the visitor is holding.
- **Input.** Pointer events cover mouse, pen and touch. The space bar also counts as holding.
- **Responsive.** Positions are percentages and type sizes use `clamp()`. `prefers-reduced-motion` turns off the looping animations.

## Run locally

Open `index.html` in a browser. No build step or dependencies.

## References

- Typefaces: [Fraunces](https://fonts.google.com/specimen/Fraunces) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), via Google Fonts (SIL Open Font License).
- MDN Web Docs: [CSS `mask`](https://developer.mozilla.org/en-US/docs/Web/CSS/mask), [Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events), [Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties).
