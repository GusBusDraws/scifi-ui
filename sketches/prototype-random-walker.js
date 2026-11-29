let layer3d;
let layer2d;
let fps = 30;
let nSeconds = 5;
let margin = 25;
let xMinGrid, xMaxGrid, yMinGrid, yMaxGrid, nxGrid, nyGrid;
let rwGrid, rwCells;

function setup() {
  createCanvas(600, 800);
  layer3d = createGraphics(600, 800, WEBGL);
  layer2d = createGraphics(600, 800);
  frameRate(fps);
  xMinGrid = 2*margin;
  xMaxGrid = width-2*margin;
  yMinGrid = 0.2*height;
  yMaxGrid = 0.7*height;
  nxGrid = 20;
  nyGrid = 16;
  xSpacingGrid=(xMaxGrid-xMinGrid)/nxGrid;
  ySpacingGrid=(yMaxGrid-yMinGrid)/nyGrid;
  [rwGrid, rwCells] = setupLoopedRandomWalker(nx=nxGrid, ny=nyGrid);
  // saveGif("prototype-network.gif", nSeconds);
}

function draw2d() {
  xMinGrid = 2*margin;
  xMaxGrid = width-2*margin;
  yMinGrid = 0.2*height;
  yMaxGrid = 0.7*height;
  layer2d.clear();
  drawBorder(
    x=margin,
    y=margin,
    w=width-2*margin,
    h=height-2*margin,
    cornerRadius=margin,
  );
  drawText(
    lines=["Searching..."],
    font="Orbitron",
    fontSize=50,
    fontColor=colors.console.hi_white,
    x=2*margin,
    y=0.1*height,
    lineSize=25,
    centered=false,
  );
  drawTiles(
    grid=rwGrid,
    xMin=xMinGrid,
    xMax=xMaxGrid,
    yMin=yMinGrid,
    yMax=yMaxGrid,
    nx=nxGrid,
    ny=nyGrid,
    noiseScale=0.65,
    noiseThreshold=0.4,
    strokeColor=colors.console.md_green,
    onColor=colors.console.lo_green,
    offColor=colors.console.bg_green,
  );
  let rwIndex = Math.floor(
    ((frameCount - 1) % (fps * nSeconds)) /
    (fps * nSeconds / rwCells.length)
  );
  console.log("rwIndex:", rwIndex)
  drawRandomWalker(
    grid=rwGrid,
    cells=rwCells.slice(0, rwIndex+1),
    xMin=xMinGrid,
    yMin=yMinGrid,
    xSpacing=xSpacingGrid,
    ySpacing=ySpacingGrid,
  )
}

function draw3d() {
  let shape = null;
}

function draw() {
  background(colors.console.bg_green);

  draw2d();

  image(layer2d, 0, 0)
  filter(BLUR, 5);
  image(layer2d, 0, 0);
  // if (frameCount < fps * nSeconds) {
}
