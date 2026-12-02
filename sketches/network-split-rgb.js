let frameNum = 0;
let fps = 30;
let nSeconds = 5;
let cursorChar = "█";
let margin = 50;
let nodes, edges;
let layers, moveDiametersArr, moveDirectionsArr;
let nNodes = 30;
let nodeDiameter = 10;
let edgeWidth = 2;
let minMoveDiameter = 0;
let maxMoveDiameter = 10;
let xMin, xMax, yMin, yMax;
let addExtraConnectionsChance = 0.25;
let extraConnectionsStart = 5;

function resetSketch() {
  frameCount = 1;
  createCanvas(600, 800);
  frameRate(fps);
  xMin = margin;
  xMax = width-margin;
  yMin = margin;
  yMax = height-margin;
  [nodes, edges] = make2DNetwork(
    nNodes,
    xMin,
    xMax,
    yMin,
    yMax,
    0.5,
    10,
  )
  layers = []
  moveDiametersArr = []
  moveDirectionsArr = []
  for (let i=0; i<3; i++) {
    layers.push(createGraphics(600, 800));
    moveDirectionsArr.push(getMoveDirections(nNodes))
    moveDiametersArr.push(getMoveDiameters(nNodes, minMoveDiameter, maxMoveDiameter))
  };
  // saveGif("network-split-rgb-compact.gif", nSeconds);
}

function setup() {
  resetSketch();
}

function drawLayer(layer, moveDiameters, moveDirections) {
  layer.clear();
  drawBezierBorder({
    "margin": margin,
    "cornerRadius": margin/2,
    "layer": layer,
    "debug": true,
  })
  nodes = moveNodesInLoop(
    nodes,
    nSeconds,
    moveDiameters,
    moveDirections,
    xMin,
    xMax,
    yMin,
    yMax,
    false,
  )
  draw2DNetwork(
    nodes,
    edges,
    nodeDiameter,
    edgeWidth,
    "#fff",
    "#fff",
    layer,
  )
}

function draw() {
  background(colors.console.bg_green);

  for (let i = 0; i < 3; i ++) {
    drawLayer(layers[i], moveDiametersArr[i], moveDirectionsArr[i]);
    layers[i].loadPixels()
  }

  compiledRGB = createImage(width, height);
  compiledRGB.loadPixels();
  for (let i = 0; i < compiledRGB.pixels.length; i += 4) {
    compiledRGB.pixels[i] = layers[0].pixels[i];
    compiledRGB.pixels[i + 1] = layers[1].pixels[i + 1];
    compiledRGB.pixels[i + 2] = layers[2].pixels[i + 2];
    compiledRGB.pixels[i + 3] = 255;
  }
  compiledRGB.updatePixels();

  image(compiledRGB, 0, 0)
  filter(BLUR, 5);
  image(compiledRGB, 0, 0);
  // if (frameCount < fps * nSeconds) {
}
