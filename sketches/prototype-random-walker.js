let layer3d;
let layer2d;
let fps = 30;
let nSeconds = 9;
let margin = 25;
let xMinGrid, xMaxGrid, yMinGrid, yMaxGrid, nxGrid, nyGrid;
let rwGrid, rwX, rwY;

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
  [rwGrid, rwX, rwY] = setupRandomWalker(
    nx=nxGrid,
    ny=nyGrid,
    xSpacing=xSpacingGrid,
    ySpacing=ySpacingGrid,
  )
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
  drawGrid(
    xMin=xMinGrid,
    xMax=xMaxGrid,
    yMin=yMinGrid,
    yMax=yMaxGrid,
    nx=nxGrid,
    ny=nyGrid,
    gridColor=colors.console.lo_green,
  );
  [rwGrid, rwX, rwY] = drawRandomWalker(
    grid=rwGrid,
    x=rwX,
    y=rwY,
    xMin=xMinGrid+xSpacingGrid/2,
    yMin=yMinGrid+ySpacingGrid/2,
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
