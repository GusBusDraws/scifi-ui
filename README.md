# Scifi UI

A library of [p5.js](https://p5js.org) functions for generating scifi-looking micrographics that can be combined modularly into different compositions.

## Graphics

### creative-code-2026-12-14.js

![A scifi UI showing a rotating globe, an scrolling ASCII banner, a sine wave, and a progress bar](graphics/creative-code-2026-12-14.gif)

### creatives-club-boulder-2026-11-19.js

![A scifi UI showing a sine wave, a rotating globe, and vertical progress bars](graphics/creatives-club-boulder-2026-11-19.gif)

### prototype-network.js

![A procedural network graph animated in a loop](graphics/prototype-network.gif)

### prototype-random-walker.js

![A looping random walker](graphics/prototype-random-walker.gif)

### gbs-88x31-network.js
![An 88x31 button for GusBus.Space](graphics/gbs-88x31-network.gif)

### expand-border.js
![An interface with an expanding border](graphics/expand-border.gif)

### glitch-image.js
![A tinted star field with a secondary image that fades in](graphics/glitch-image.gif)

## Create an MP4 from a GIF
```bash
in=test&&ffmpeg -i $in\.gif -movflags faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" $in\.mp4
```

## Installation for development
This project uses the p5 + VS Code setup as
[published by Stef Tervelde and Raphaël de Courville](https://sableraph.notion.site/The-perfect-p5-js-VSCode-setup-for-everyday-creative-coding-414c7eb4fb524da28d53763777d427b8),
which assumes that p5 will be installed using [Node.js](https://nodejs.org/en).

To install p5 to use with this template, first check that Node.js is installed:
```bash
node --version
```

If Node returns the version, make sure you have navigated to the project
directory and initialize a new Node package:
```bash
npm init -y
```

Then, download & install the p5 package:
```bash
npm install @types/p5
```
