let w = 600;
let h = 800;
let fps = 30;
let nSeconds = 5;
let margin = 25;
let nodes, edges;
let layers, movementDiameters, movementDirections;
let offsetRGBDiametersArr, offsetRGBDirectionsArr;
let nNodes = 50;
let nodeDiameter = 10;
let edgeWidth = 2;
let minMoveDiameter = 30;
let maxMoveDiameter = 50;
let minOffsetRGBDiameter = 0;
let maxOffsetRGBDiameter = 5;
let xMin = 3*margin;
let xMax = w-3*margin;
let yMin = 3*margin;
let yMax = h-3*margin;
let addExtraConnectionsChance = 0.25;
let extraConnectionsStart = 5;
let offsetRGB = true;
let move = true;
let debug = false;


function resetSketch() {
  frameCount = 1;
  createCanvas(w, h);
  frameRate(fps);
  [nodes, edges] = make2DNetwork(
    {
      "nNodes": nNodes,
      "xMin": xMin,
      "xMax": xMax,
      "yMin": yMin,
      "yMax": yMax,
      "addExtraConnectionsChance": addExtraConnectionsChance,
      "extraConnectionsStart": extraConnectionsStart,
    }
  )
  movementDirections = getMoveDirections(nNodes);
  movementDiameters = getMoveDiameters(nNodes, minMoveDiameter, maxMoveDiameter);
  layers = []
  offsetRGBDirectionsArr = []
  offsetRGBDiametersArr = []
  for (let i=0; i<3; i++) {
    layers.push(createGraphics(600, 800));
    offsetRGBDirectionsArr.push(getMoveDirections(nNodes))
    offsetRGBDiametersArr.push(
      getMoveDiameters(nNodes, minOffsetRGBDiameter, maxOffsetRGBDiameter)
    )
  };
  // saveGif("network-split-rgb-compact.gif", nSeconds);
}

function setup() {
  resetSketch();
}

function drawLayer({
  nodes,
  offsetDiameters,
  offsetDirections,
  layer,
  moveNodes=true,
  offsetRGBNodes=true,
}) {
  layer.clear();
  drawBezierBorder({
    "corners" : [
      [margin, margin],
      [w/2-margin, (margin)],
      [w/2+margin, (2*margin)],
      [w-margin, 2*margin],
      [w-margin, h-(margin)],
      [2*margin, h-margin],
      [2*margin, 0.66*h+margin],
      [margin, 0.66*h-margin],
    ],
    "margin": margin,
    "cornerRadius": margin,
    "layer": layer,
    "debug": debug,
  })
  // Offset color channels of the nodes
  if (offsetRGBNodes){
    nodes = moveNodesInLoop({
      "nodes": nodes,
      "nSeconds": nSeconds,
      "moveDiameters": offsetDiameters,
      "moveDirections": offsetDirections,
      "xMin": xMin,
      "xMax": xMax,
      "yMin": yMin,
      "yMax": yMax,
      "clipOutOfBounds": false,
    })
  }
  draw2DNetwork({
    "nodes": nodes,
    "edges": edges,
    "nodeDiameter": nodeDiameter,
    "edgeWidth": edgeWidth,
    "nodeColor": "#fff",
    "edgeColor": "#fff",
    "frameBuffer": layer,
  })
}

function draw() {
  background(colors.console.bg_green);

  // Move nodes together
  if (moveNodes){
    nodes = moveNodesInLoop({
      "nodes": nodes,
      "nSeconds": nSeconds,
      "moveDiameters": movementDiameters,
      "moveDirections": movementDirections,
      "xMin": xMin,
      "xMax": xMax,
      "yMin": yMin,
      "yMax": yMax,
      "clipOutOfBounds": false,
    })
  }
  for (let i=0; i<3; i++) {
    drawLayer({
      "nodes": nodes,
      "offsetDiameters": offsetRGBDiametersArr[i],
      "offsetDirections": offsetRGBDirectionsArr[i],
      "layer": layers[i],
      "offsetRGBNodes": offsetRGB,
      "moveNodes": move,
    });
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
