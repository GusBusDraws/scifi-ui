let layer3d;
let layer2d;
let fps = 30;
let nSeconds = 6;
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
  // saveGif("prototype-random-walker.gif", nSeconds);
}

function draw2d() {
  let seconds = Math.floor(
    (frameCount - 1) % (fps * nSeconds) /
    (fps * nSeconds) * nSeconds
  )
  layer2d.clear();
  drawBorder(
    x=margin,
    y=margin,
    w=width-2*margin,
    h=height-2*margin,
    cornerRadius=margin,
  );
  let textEndIndex = Math.floor(
    ((frameCount - 1) % (fps * (nSeconds/2))) /
    (fps * (nSeconds/2) / (nSeconds/2 +1))
  );
  textEnd = " . . ."
  drawText(
    lines=["Calculating route" + textEnd.slice(0, 2*textEndIndex)],
    font="Orbitron",
    fontSize=40,
    fontColor=colors.console.hi_white,
    x=2*margin,
    y=0.1*height,
    lineSize=25,
    centered=false,
  );
  drawScrollingBanner(
    banner="----------------------------",
    y=0.16*height,
    bStates=1,
    chracterColor=colors.console.lo_green,
  );
  drawScrollingBanner(
    banner="   -   -   -   -   -   -   -",
    y=0.16*height,
    bStates=4,
    chracterColor=colors.console.hi_green,
  );
  drawGrid(
    xMin=xMinGrid,
    xMax=xMaxGrid,
    yMin=yMinGrid,
    yMax=yMaxGrid,
    nx=nxGrid,
    ny=nyGrid,
    strokeColor=colors.console.md_green,
  );
  incrementallyDrawRandomWalker(
    secondsPassed=seconds,
    grid=rwGrid,
    cells=rwCells,
    xMin=xMinGrid,
    yMin=yMinGrid,
    xSpacing=xSpacingGrid,
    ySpacing=ySpacingGrid,
  );
  typeMultipleLines(
    textLines=[
      "Path is not direct.",
      "",
      "Could be interesting though.",
    ],
    secondsPerLine=nSeconds/3,
    typingSpeed=20,
    duration=nSeconds,
    font="Roboto Mono",
    fontSize=20,
    fontColor=colors.console.hi_white,
    x=2*margin,
    y=0.8*height,
    lineSize=25,
    centered=false,
  );
  drawScrollingBanner(
    banner="----------------------------",
    y=0.925*height,
    bStates=1,
    chracterColor=colors.console.lo_green,
  );
  drawScrollingBanner(
    banner="   -   -   -   -   -   -   -",
    y=0.925*height,
    bStates=4,
    chracterColor=colors.console.hi_green,
  );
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
