let layer3d;
let layer2d;
let frameNum = 0;
let fps = 30;
let nSeconds = 9;
let cursorChar = "█";
let margin = 100;
let nodes, edges;
let nNodes = 100;
let xMin, xMax, yMin, yMax;
let moveDiameters, moveDirections;

function resetSketch() {
  createCanvas(1500, 500);
  layer2d = createGraphics(1500, 500);
  frameRate(fps);
  xMin = margin;
  xMax = width-margin;
  yMin = margin;
  yMax = height-margin;
  [nodes, edges] = make2DNetwork(
    nNodes=nNodes,
    xMin=xMin,
    xMax=xMax,
    yMin=yMin,
    yMax=yMax,
    addExtraConnectionsChance=0.5,
    extraConnectionsStart=10,
  )
  moveDiameters = getMoveDiameters(nNodes, 10, 50)
  moveDirections = getMoveDirections(nNodes)
}

function setup() {
  resetSketch();
  // saveGif("prototype-network-3.gif", nSeconds);
}

function draw2d() {
  layer2d.clear();
  nodes = moveNodesInLoop(
    nodes,
    nSeconds=nSeconds,
    moveDiameters=moveDiameters,
    moveDirections=moveDirections,
    xMin=xMin,
    xMax=xMax,
    yMin=yMin,
    yMax=yMax,
    clipOutOfBounds=false,
  )
  draw2DNetwork(
    nodes=nodes,
    edges=edges,
    nodeDiameter=10,
    edgeWidth=2,
    nodeColor=colors.console.hi_green,
    edgeColor=colors.console.md_green,
  )
}

function draw() {
  background(colors.console.bg_green);

  draw2d();

  image(layer2d, 0, 0)
  filter(BLUR, 5);
  image(layer2d, 0, 0);
  // if (frameCount < fps * nSeconds) {
}
