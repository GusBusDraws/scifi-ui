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
let xMin, xMax, yMin, yMax;
let addExtraConnectionsChance = 0;
let extraConnectionsStart = 2;
let offsetRGB = false;
let move = true;
let debug = false;


function resetSketch() {
  frameCount = 1;
  createCanvas(w, h);
  layer2d = createGraphics(w, h);
  frameRate(fps);
  xMin = width/2;
  xMax = width-3*margin;
  yMin = 3*margin;
  yMax = height-3*margin;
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
  // saveGif("network-split-rgb-compact.gif", nSeconds);
}

function setup() {
  resetSketch();
}

function draw() {
  background(colors.console.bg_green);

  layer2d.clear();
  drawBezierBorder(
    {
      "margin": margin,
      "cornerRadius": margin,
      "strokeColor": colors.console.md_green,
      "layer": layer2d,
      "debug": debug,
    }
  )
  drawText(
    {
      "lines": ["Gus Bus", "Space"],
      "font": "Roboto Mono",
      "fontSize": 10,
      "fontColor": colors.console.hi_white,
      "x": 2*margin,
      "y": 3*margin,
      "lineSize": 9,
      "centered": false,
    }
  )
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
