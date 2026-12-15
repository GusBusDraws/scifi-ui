# Change Log

## 2026-12-15
- Add `graphics/glitch-image.gif`

## 2026-12-13
- Add `getRandomCharacters()` to insert a random string of unique ASCII characters
- Add `sketches/glitch-image.js`
- Add `lateStart` and `earlyEnd` to debug mode
- Make baseline pixel remapping in `sketches/glitch-image.js`
- Add sketch separators using [Text to ASCII Art Generator](https://patorjk.com/software/taag/#p=display&f=Sub-Zero)
- Add `stringToInts()`

## 2026-12-09
- Add `borderWidth` as parameter to `drawBorder()`
- Replace second durations in text typing functions with number of frames
- Add typed text to `sketches/expand-border.js`
- Add `drawWaveformVertical()`
- Add `drawClippedStripes()`
- Add `graphics/expand-border.gif` to README

## 2026-12-08
- Add frameOffset parameter for `moveNodesInLoop()`
- Add default values for most of the `typeText()` parameters
- Add `sketches/expand-border.js`

## 2026-12-04
- Add `sketches/gbs-88x31.js`
- Pass function parameters using object destructuring and save old versions in `scifi-ui-legacy.js`
- Update `drawBezierBorder()` to handle variable `corners`
- Rename `sketches/gbs-88x31.js` -> `sketches/gbs-88x31-network.js`

## 2026-12-02
- Add static `drawBezierBorder()`

## 2026-12-01
- Add parameters `addExtraConnectionsChance` and `extraConnectionsStart` to `make2DNetwork()`

## 2026-11-30
- Add `incrementallyDrawRandomWalker()` to draw a looped walker to look like it's growing then shrinking
- Add `typeMultipleLines()`

## 2026-11-29
- Add `drawTiles()` for drawing random tiles driven by noise

## 2026-11-28
- Update `drawRandomWalker()` to line up with `drawGrid()`
- Add `drawLoopedRandomWalker()` to loop the same random walker

## 2026-11-27
- Add `colors` object for storing color palette hex codes
- Parameterize `drawGrid()`
- Add `setupRandomWalker()` and `drawRandomWalker()`

## 2026-11-26
- Add `make2DNetwork()` and `draw2DNetwork()`
- Add `moveNodes()` to move the nodes and change the direction of movement in x and y
- Adapt `moveNodes()` to move the nodes in a radial direction
- Add `moveNodesInLoop()` to move the nodes in a circle that will put them back to their starting place after a given number of seconds
- Add variable diameters of movement and direction to `moveNodesInLoop()`

## 2026-11-24
- Add a template sketch
- Split off `drawSphere()` into animation library
- Add `getBlinkColor()`
- Add `typeText()` with different pause and cursor blink options

## 2026-11-23
- Create structure based on [creative-code-denver-flyers](https://github.com/GusBusDraws/creative-code-denver-flyers) project
- Parameterize `drawText()`
- Add `scifi-ui.js` to store library functions
- Create a graphics directory for individual sketches
- Parameterize `drawWaveform()` and add `drawVerticalProgressBar()`
- Add `graphics/creatives-club-boulder-2026-11-19.js`
- Move sketches to `sketches/` so GIFs can go in `graphics/`
