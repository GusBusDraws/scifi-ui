let w = 88;
let h = 31;
let fps = 30;
let nSeconds = 5;
let margin = 4;
let nodes, edges;
let layers, movementDiameters, movementDirections;
let offsetRGBDiametersArr, offsetRGBDirectionsArr;
let nNodes = 3;
let nodeDiameter = 3;
let edgeWidth = 1;
let minMoveDiameter = 3;
let maxMoveDiameter = 5;
let minOffsetRGBDiameter = 0;
let maxOffsetRGBDiameter = 1;
let xMin = w/2+3*margin;
let xMax = w-3*margin;
let yMin = 3*margin;
let yMax = h-4*margin;
let addExtraConnectionsChance = 0;
let extraConnectionsStart = 2;
let offsetRGB = false;
let move = true;
let debug = false;
let saveAnimation = false;
let animationName = "gbs-88x31-network.gif"


function resetSketch() {
  frameCount = 1;
  createCanvas(w, h);
  layer2d = createGraphics(w, h);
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
}

function setup() {
  resetSketch();
  if (saveAnimation) {
    saveGif(animationName, nSeconds);
  }
}

function draw() {
  background("#000");

  layer2d.clear();
  drawBezierBorder({
    "corners" : [
      [margin, margin],
      [w-margin, margin],
      [w-margin, h-(2*margin)],
      [w/2+margin, h-(2*margin)],
      [w/2-margin, h-(margin)],
      [margin, h-margin],
    ],
    "margin": margin,
    "cornerRadius": margin,
    "strokeColor": colors.console.md_green,
    "layer": layer2d,
    "debug": debug,
  })
  drawText(
    {
      "lines": ["Gus Bus", "Space"],
      "font": "Roboto Mono",
      "fontSize": 10,
      "fontColor": colors.console.hi_white,
      "x": 2*margin,
      "y": 3*margin-1,
      "lineSize": 9,
      "centered": false,
    }
  )
  drawText({
    "lines": ["x x x x x x x"],
    "font": "Roboto Mono",
    "fontSize": 4,
    "fontColor": colors.console.md_green,
    "x": w/2+margin,
    "y": h-margin,
    "lineSize": 5,
    "centered": false,
  })
  nodes = moveNodesInLoop(
    {
      "nodes": nodes,
      "nSeconds": nSeconds,
      "moveDiameters": movementDiameters,
      "moveDirections": movementDirections,
      "xMin": xMin,
      "xMax": xMax,
      "yMin": yMin,
      "yMax": yMax,
      "clipOutOfBounds": false,
    }
  )
  draw2DNetwork(
    {
      "nodes": nodes,
      "edges": edges,
      "nodeDiameter": nodeDiameter,
      "edgeWidth": edgeWidth,
      "nodeColor": colors.console.hi_green,
      "edgeColor": colors.console.md_green,
      "frameBuffer": layer2d,
    }
  )

  image(layer2d, 0, 0)
  filter(BLUR, 3);
  image(layer2d, 0, 0);
  // if (frameCount < fps * nSeconds) {
}
