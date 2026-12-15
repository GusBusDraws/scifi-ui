// @ts-nocheck
/// <reference path="./node_modules/@types/p5/global.d.ts" />

let colors = {
  "console": {
    "bg_green": "#010703",
    "lo_green": "#0E361B",
    "md_green": "#23783F",
    "hi_green": "#4BF37C",
    "hi_white": "#C6E6CF",
    "lo_orange": "#181009",
    "md_orange": "#583f21",
    "hi_orange": "#ef903e",
  }
}

function drawBorder(
  {
    xMin,
    xMax,
    yMin,
    yMax,
    cornerRadius=undefined,
    borderWidth=2,
    borderColor=colors.console.hi_green,
    objectName="border",
  }
) {
  layer2d.noFill();
  layer2d.stroke(borderColor);
  layer2d.strokeWeight(borderWidth);
  let w = xMax - xMin;
  let h = yMax - yMin;
  layer2d.rect(xMin, yMin, w, h, cornerRadius);
  // layer2d.rect(25, 25, 0, 0, 50);
  if (frameCount == 1) {
    console.log(
      {
        "object": objectName,
        "width": w,
        "height": h,
      }
    )
  }
}

function drawBezierBorder({
  corners,
  cornerRadius=25,
  strokeColor="#fff",
  layer=layer2d,
  debug=false,
}) {
  if (!corners || corners.length < 3) {
    throw new Error("At least three corners required.");
  }

  let n = corners.length;
  let endpoints = [];
  let handles = [];

  for (let i = 0; i < n; i++) {
    // Define previous, current, and next corners, wrapping to the beginning/end of the array where necessary
    let prev = corners[(i - 1 + n) % n];
    let curr = corners[i];
    let next = corners[(i + 1) % n];

    // Vectors pointing away from the current corner
    let toPrev = [
      prev[0] - curr[0],
      prev[1] - curr[1],
    ];

    let toNext = [
      next[0] - curr[0],
      next[1] - curr[1],
    ];

    let prevLength = Math.hypot(...toPrev);
    let nextLength = Math.hypot(...toNext);

    if (prevLength === 0 || nextLength === 0) {
      throw new Error("Adjacent corners cannot be identical.");
    }

    // Normalize the vectors
    let prevDir = toPrev.map(v => v / prevLength);
    let nextDir = toNext.map(v => v / nextLength);

    // Calculate the interior angle
    let dot = Math.max(-1, Math.min(
      1,
      prevDir[0] * nextDir[0] +
      prevDir[1] * nextDir[1]
    ));

    let angle = Math.acos(dot);

    // Distance from corner to Bézier endpoints
    let tangentDistance = Math.min(
      cornerRadius / Math.tan(angle / 2),
      prevLength / 2,
      nextLength / 2,
    );

    // Bezier endpoints
    let entry = [
      curr[0] + prevDir[0] * tangentDistance,
      curr[1] + prevDir[1] * tangentDistance,
    ];

    let exit = [
      curr[0] + nextDir[0] * tangentDistance,
      curr[1] + nextDir[1] * tangentDistance,
    ];

    // Calculate the Bézier handle length
    let handleLength = (
      4 / 3 *
      Math.tan((Math.PI - angle) / 4) *
      tangentDistance
    );

    // Handles follow the incoming and outgoing edges
    let entryHandle = [
      entry[0] - prevDir[0] * handleLength,
      entry[1] - prevDir[1] * handleLength,
    ];

    let exitHandle = [
      exit[0] - nextDir[0] * handleLength,
      exit[1] - nextDir[1] * handleLength,
    ];

    endpoints.push(entry, exit);
    handles.push(entryHandle, exitHandle);
  }

  // Debug: original polygon
  if (debug) {
    layer.strokeWeight(2);
    layer.stroke("#00f");

    for (let i = 0; i < n; i++) {
      let a = corners[i];
      let b = corners[(i + 1) % n];

      layer.line(a[0], a[1], b[0], b[1]);
    }
  }

  // Debug: Bezier endpoints and handles
  if (debug) {
    layer.strokeWeight(5);
    layer.stroke("#0f0");

    for (let p of endpoints) {
      layer.point(p[0], p[1]);
    }

    layer.stroke("#f00");

    for (let p of handles) {
      layer.point(p[0], p[1]);
    }
  }

  // Draw rounded border
  layer.noFill();
  layer.strokeWeight(1);
  layer.stroke(debug ? "#fff" : strokeColor);

  for (let i = 0; i < n; i++) {
    let j = (i + 1) % n;

    let entry = endpoints[i * 2];
    let exit = endpoints[i * 2 + 1];

    let entryHandle = handles[i * 2];
    let exitHandle = handles[i * 2 + 1];

    layer.bezier(
      entry[0], entry[1],
      entryHandle[0], entryHandle[1],
      exitHandle[0], exitHandle[1],
      exit[0], exit[1],
    );

    let nextEntry = endpoints[j * 2];

    layer.line(
      exit[0], exit[1],
      nextEntry[0], nextEntry[1],
    );
  }
}

function drawText({
  lines,
  x=width/2,
  y=height/2,
  font="Roboto Mono",
  fontColor=colors.console.hi_green,
  fontSize=20,
  lineSize=25,
  centered=true,
}) {
  layer2d.textFont(font);
  layer2d.noStroke();
  layer2d.fill(fontColor);
  layer2d.textSize(fontSize);
  if (centered == true) {
    layer2d.textAlign(CENTER, CENTER);
  } else {
    layer2d.textAlign(LEFT, CENTER);
  }
  for (let i=0; i<lines.length; i++) {
    layer2d.text(lines[i], x, y + i*lineSize)
  }
}

function typeText({
  textString,
  x,
  y,
  nFramesTyping,
  nFramesStartPause,
  nFramesEndPause,
  frameOffset=0,
  font,
  fontSize,
  fontColor,
  lineSize,
  centered=false,
  nFramesCursorBlink=30,
  startCursorBlink=true,
  endCursorBlink=true,
}) {
  let cycleFrameCount = nFramesStartPause + nFramesTyping + nFramesEndPause;
  let framePosition = (frameOffset+frameCount-1) % cycleFrameCount;
  let textToType = "";
  if (framePosition < nFramesStartPause) {
    if (
      startCursorBlink == true &&
      Math.floor((frameCount-1) % (nFramesCursorBlink)) /
      (nFramesCursorBlink / 2) < 1
    ) {
      textToType = "█"
    } else {
      textToType = ""
    }
  } else if (
    framePosition < (nFramesStartPause + nFramesTyping)
  ) {
    let textIndex = Math.floor(
      (framePosition  - nFramesStartPause) /
      (nFramesTyping / (textString.length + 1))
    )
    textToType = textString.slice(0, textIndex) + "█"
  } else {
    if (
      endCursorBlink == true &&
      Math.floor((frameCount-1) % (nFramesCursorBlink)) /
      (nFramesCursorBlink / 2) < 1
    ) {
      textToType = textString + "█"
    }
    else {
      textToType = textString + " "
    }
  }

  drawText({
    "lines": [textToType],
    "x": x,
    "y": y,
    "font": font,
    "fontSize": fontSize,
    "fontColor": fontColor,
    "lineSize": lineSize,
    "centered": centered,
  })
}

function typeMultipleLines({
  textLines,
  x,
  y,
  nFrames,
  charactersPerFrame,
  nFramesStartPause=0,
  nFramesCursorBlink=30,
  frameOffset=0,
  font="Roboto Mono",
  fontColor=colors.console.hi_green,
  fontSize=20,
  lineSize=25,
  centered=false,
}) {
  for (let i=0; i<textLines.length; i++) {
    let textIndex = Math.floor(
      (frameOffset+frameCount-1) % (nFrames) /
      (nFrames / textLines.length)
    )
    let textString = textLines[i];
    let nLines = textLines.length;
    let nFramesPerLine = nFrames/nLines
    for (let j=0; j<=textIndex; j++) {
      if (j < textIndex) {
        drawText({
          "lines": [textLines[j]],
          "x": x,
          "y": y+j*lineSize,
          "font": font,
          "fontSize": fontSize,
          "fontColor": fontColor,
          "lineSize": lineSize,
          "centered": centered,
        });
      } else {
        typeText({
          "textString": textLines[j],
          "x": x,
          "y": y+j*lineSize,
          "nFramesTyping": textLines[j].length/charactersPerFrame,
          "nFramesStartPause": nFramesStartPause,
          "nFramesEndPause": nFramesPerLine - textLines[j].length/charactersPerFrame - nFramesStartPause,
          "nFramesCursorBlink": nFramesCursorBlink,
          "frameOffset": frameOffset,
          "font": font,
          "fontSize": fontSize,
          "fontColor": fontColor,
          "lineSize": lineSize,
          "centered": centered,
        });
      }
    }
  }
}

function getRandomCharacters(nCharacters){
  let characters = "          ♠♣♥♦←↑→↓↔«»‹›◊¡¿€£¤¥¢‰¶“”„‌¦‡†§©™®¹²³¼½¾·•ªº¨×÷−√∞∩∫±¬~≈≠≡◊øØ≤≥ΔΩαβπµð∂∏∑ƒÆÇÐÑÞßßβæçðñøþÀÁÂÃÄÅÈÉÊËÌÍÎÏÒÓÔÕÖØÙÚÛÜÝàáâãäåèéêëìíîïòóôõöùúûýÿΞ",
  randomCharacters = ""
  for (let i=0; i<nCharacters; i++){
    randomValue = round(random(characters.length))
    randomCharacters += characters.slice(randomValue, randomValue+1)
  }
  return randomCharacters
}

function stringToInts(textString){
  let ints = ""
  for (let i=0; i<textString.length; i++){
    ints += String(floor(random(10)))
  }
  return ints
}

function drawClippedStripes({
  xMin,
  xMax,
  yMin,
  yMax,
  nFrames,
  frameOffset=0,
  wStripe=100,
  hStripe=25,
  colorStripe=colors.console.hi_green,
  spacing=50,
  angle=PI/6,
  hSpeed=200,
  layer=layer2d,
}) {
  let wBounds = xMax - xMin
  let hBounds = yMax - yMin
  let nStripesPerHeight = hBounds / spacing
  layer2d.noStroke();
  layer2d.fill(colorStripe)
  let yOffsetStripe = Math.floor(
    (frameOffset+frameCount-1) % (nFrames) /
    (nFrames / hSpeed)
  )
  console.log(yOffsetStripe)
  layer.push();
  layer.beginClip();
  layer.rect(xMin, yMin, wBounds, hBounds)
  layer.endClip();
  layer.rectMode(CENTER)
  let nStripes = 10;
  for (let i=0; i<nStripes; i++){
    layer.push();
    layer.translate(
      xMin + wBounds/2,
      -yOffsetStripe + yMin + hBounds/2 + i*spacing - hBounds/2,
    );
    layer.rotate(angle)
    layer.rect(0, 0, wStripe, hStripe)
    layer.pop();
  }
  layer.pop();
  layer.rectMode(CORNER)
}

function getIndexOfNLowest(arr, n) {
  let minVal = [...arr].sort((a, b) => a - b)[n];
  return arr.indexOf(minVal);
}

function containsEdge(edges, edge) {
  return edges.some(
    subArr => (
      subArr.length === edge.length
      && edge.every(val => subArr.includes(val))
    )
  );
}

function getNextLowestUnusedIndex(nodes, edges, i, startN) {
  let minIndex = getIndexOfNLowest(nodes[i].distances, startN);
  if (
    startN == nodes[i].distances.length - 2
    || !containsEdge(edges, [i, minIndex])
  ) {
    return minIndex
  }
  return getNextLowestUnusedIndex(nodes, edges, i, startN+1)
}

function make2DNetwork({
  nNodes,
  xMin,
  xMax,
  yMin,
  yMax,
  addExtraConnectionsChance=0,
  extraConnectionsStart=2,
}) {
  let nodes = [];
  let edges = [];
  let distances = {};
  for (let i=0; i<nNodes; i++) {
    let x = random(xMin, xMax);
    let y = random(yMin, yMax);
    nodes.push(
      {
        "x": x, "y": y, "distances": [], "angle": random(0, 2*PI),
        "startX": x, "startY": y,
      }
    );
  }
  for (let i=0; i<nodes.length; i++) {
    for (let j=0; j<nodes.length; j++) {
      if (i != j) {
        let distance = dist(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y)
        // The distances are pushed to the array in order, meaning that
        // nodes[0].distance[1] would be the distance of nodes[0] to nodes[1]
        nodes[i].distances.push(distance)
      } else {
        // Used to mark the index being compared, meaning that
        // nodes[0].distance[0] = -1. This can be sorted out later!
        nodes[i].distances.push(-1)
      }
    }
    // Find the next lowest min distance that's not currently an edge, starting
    // with n=1 to exclude the -1 placeholder
    let nextMinIndex = getNextLowestUnusedIndex(nodes, edges, i, 1)
    edges.push([i, nextMinIndex])
    if (random(1) < addExtraConnectionsChance) {
      nextMinIndex = getNextLowestUnusedIndex(
        nodes, edges, i, extraConnectionsStart
      );
      edges.push([i, nextMinIndex]);
    }
  }
  return [nodes, edges]
}

function moveNodes({
  nodes,
  xMin,
  xMax,
  yMin,
  yMax,
  moveRange=1,
  chanceDirChange=0.1,
  dirChangeRange=PI/12,
}) {
  for (let node of nodes) {
    if (random(1) < chanceDirChange) {
      node.angle += random(-1*dirChangeRange, dirChangeRange)
    }
    let move = random(moveRange)
    node.x += move * cos(node.angle)
    node.y += move * sin(node.angle)
    if (node.x < xMin) {
      node.x = xMin
      node.angle += PI
    } else if (node.x > xMax) {
      node.x = xMax
      node.angle += PI
    }
    if (node.y < yMin) {
      node.y = yMin
      node.angle += PI
    } else if (node.y > yMax) {
      node.y = yMax
      node.angle += PI
    }
  }
  return nodes
}

function getMoveDiameters(nNodes, minDiameter, maxDiameter) {
  let moveDiameters = []
  for (let i=0; i<nNodes; i++) {
    moveDiameters.push(random(minDiameter, maxDiameter))
  }
  return moveDiameters
}

function getMoveDirections(nNodes) {
  let moveDirections = []
  for (let i=0; i<nNodes; i++) {
    moveDirections.push(random([-1, 1]))
  }
  return moveDirections
}

function moveNodesInLoop({
  nodes,
  nFrames,
  moveDiameters,
  moveDirections,
  xMin,
  xMax,
  yMin,
  yMax,
  clipOutOfBounds=false,
  frameOffset=0,
}) {
  let angle = (
    ((frameOffset+frameCount-1) % (nFrames)) /
    (nFrames) * 2*PI
  );
  for (let i=0; i<nodes.length; i++) {
    let node = nodes[i];
    let moveDiameter = moveDiameters[i];
    let moveDirection = moveDirections[i];
    node.x = node.startX + moveDiameter * cos(node.angle + moveDirection*angle)
    node.y = node.startY + moveDiameter * sin(node.angle + moveDirection*angle)
    if (clipOutOfBounds == true) {
      if (node.x < xMin) {
        node.x = xMin
      } else if (node.x > xMax) {
        node.x = xMax
      }
      if (node.y < yMin) {
        node.y = yMin
      } else if (node.y > yMax) {
        node.y = yMax
      }
    }
  }
  return nodes
}

function draw2DNetwork({
  nodes,
  edges,
  nodeDiameter,
  edgeWidth,
  nodeColor,
  edgeColor,
  frameBuffer=layer2d,
}) {
  frameBuffer.noFill();
  frameBuffer.strokeWeight(edgeWidth);
  frameBuffer.stroke(edgeColor);
  for (let i=0; i<edges.length; i++) {
    frameBuffer.line(
      nodes[edges[i][0]].x, nodes[edges[i][0]].y,
      nodes[edges[i][1]].x, nodes[edges[i][1]].y,
    )
  }
  for (let i=0; i<nodes.length; i++) {
    frameBuffer.noStroke();
    frameBuffer.fill(nodeColor);
    frameBuffer.circle(nodes[i].x, nodes[i].y, nodeDiameter)
  }
}

function drawScrollingBanner({
  banner,
  y,
  nStates,
  characterColor,
}) {
  if (frameCount == 1){
    console.log(characterColor)
  }
  let duration = 1;  // in seconds

  layer2d.textFont("Roboto Mono");
  layer2d.noStroke();
  layer2d.fill(characterColor);
  layer2d.textSize(30);
  layer2d.textAlign(CENTER, CENTER);

  let startIndex = Math.floor(
    (frameCount-1) % (fps * duration)
    / (fps * duration / nStates)
  );
  banner = banner.slice(startIndex) + banner.slice(0, startIndex);
  layer2d.text(banner, width/2, y)
}

function drawGrid({
  xMin,
  xMax,
  yMin,
  yMax,
  nx,
  ny,
  gridColor=colors.console.lo_green,
  objectName="grid",
}) {
  let xSpacing = (xMax - xMin) / (nx);
  let ySpacing = (yMax - yMin) / (ny);

  layer2d.stroke(gridColor);
  layer2d.noFill();

  for (let i = 0; i < nx+1; i++) {
    layer2d.line(
      xMin + i*xSpacing, yMin,
      xMin + i*xSpacing, yMax,
    )
  }
  for (let i = 0; i < ny+1; i++) {
    layer2d.line(
      xMin, yMin + i*ySpacing,
      xMax, yMin + i*ySpacing,
    )
  }
  if (frameCount == 1) {
    console.log(
      {
        "object": objectName,
        "width": xMax-xMin,
        "height": yMax-yMin,
      }
    )
  }
}

function drawTiles({
  grid,
  xMin,
  xMax,
  yMin,
  yMax,
  nx,
  ny,
  noiseScale=0.75,
  noiseThreshold=0.5,
  onColor=colors.console.lo_green,
  offColor=colors.console.bg_green,
  strokeColor=colors.console.lo_green,
  objectName="tiles",
}) {
  let xSpacing = (xMax - xMin) / (nx);
  let ySpacing = (yMax - yMin) / (ny);

  layer2d.strokeWeight(2);
  layer2d.stroke(strokeColor);

  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      let c = noise(noiseScale*i, noiseScale*j);
      if (c < noiseThreshold || grid[i][j]) {
        layer2d.fill(offColor);
      } else {
        layer2d.fill(onColor);
      }
      layer2d.rect(
        xMin + i*xSpacing, yMin + j*ySpacing,
        xSpacing, ySpacing,
      )
    }
  }
  if (frameCount == 1) {
    console.log(
      {
        "object": objectName,
        "width": xMax-xMin,
        "height": yMax-yMin,
      }
    )
  }
}

function drawPoint({
  x,
  y,
  pointDiameter=5,
  pointColor=colors.console.hi_green,
}) {
  layer2d.noStroke();
  layer2d.fill(pointColor);
  layer2d.circle(x, y, pointDiameter);
}

function make2DArray(nx, ny) {
  let arr = new Array(nx)
  for (i = 0; i < arr.length; i++) {
    arr[i] = new Array(ny);
  }
  return arr;
}

function setupRandomWalker(
  nx,
  ny,
) {
  let grid = make2DArray(nx, ny)
  let x = 0
  let y = floor(random(ny))
  let cells = [[x, y]]
  // Make all nodes in the grid false except the random node just picked
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      grid[i][j] = false;
    }
  }
  grid[x][y] = true;
  return [grid, cells];
}

function isValid(grid, i, j) {
  // Return false if coords i, j are off the grid
  let nx = grid.length
  let ny = grid[0].length
  if (i < 0 || i >= nx || j < 0 || j >= ny) {
    return false;
  }
  // The grid is true where the walker has visited, so return !grid to
  // determine whether or not location is valid
  return !grid[i][j];
}

function setupLoopedRandomWalker(
  nx,
  ny,
) {
  let [grid, cells] = setupRandomWalker(nx=nx, ny=ny);
  let isFound = false
  let nLoops = 0
  while (isFound == false && nLoops < 1000) {
    [grid, cells] = growRandomWalker(grid=grid, cells=cells)
    if (cells[cells.length - 1][0] == nx - 1) {
      isFound = true;
      break;
    }
    nLoops += 1;
  }
  return [grid, cells]
}

function growRandomWalker({
  grid,
  cells,
}) {
  let [x, y] = cells[cells.length - 1];
  let allSteps = [
    {dx:  1, dy:  0},
    {dx: -1, dy:  0},
    {dx:  0, dy:  1},
    {dx:  0, dy: -1},
  ];
  let possibleSteps = [];
  // Check possibilities
  for (let step of allSteps) {
    let newX = x + step.dx;
    let newY = y + step.dy;
    // If new coord is on the canvas and not true in grid (already visited)
    if (isValid(grid, newX, newY)) {
      // If option is valid, put it in the possibleCells array
      possibleSteps.push(step);
    }
  }

  if (possibleSteps.length > 0) {
    // Pick random step from valid steps
    let step = random(possibleSteps);
    x += step.dx;
    y += step.dy;
    grid[x][y] = true;
    cells.push([x, y]);
  } else {
    console.log("Stuck! Resetting random walker.");
    [grid, cells] = setupRandomWalker(grid.length, grid[0].length);
  }
  return [grid, cells];
}

function drawRandomWalker({
  grid,
  cells,
  xMin,
  yMin,
  xSpacing,
  ySpacing,
}) {
  let xOffset = xMin + xSpacing/2;
  let yOffset = yMin + ySpacing/2;
  drawPoint(xOffset + xSpacing*cells[0][0], yOffset + ySpacing*cells[0][1]);
  let [x, y] = cells[cells.length - 1];
  for (let i=1; i<cells.length; i++) {
    let x1 = xOffset + xSpacing*cells[i-1][0]
    let y1 = yOffset + ySpacing*cells[i-1][1]
    let x2 = xOffset + xSpacing*cells[i][0]
    let y2 = yOffset + ySpacing*cells[i][1]
    layer2d.stroke(colors.console.hi_green);
    layer2d.strokeWeight(2);
    layer2d.noFill();
    layer2d.line(x1, y1, x2, y2);
    layer2d.fill(colors.console.hi_green);
    layer2d.noStroke();
    layer2d.circle(x2, y2, 5);
  }
}

function incrementallyDrawRandomWalker({
  secondsPassed,
  grid,
  cells,
  xMin,
  yMin,
  xSpacing,
  ySpacing,
}) {
  let rwStartIndex = 0;
  let rwEndIndex = rwCells.length - 1;
  if (secondsPassed < nSeconds/2) {
    rwStartIndex = 0;
    rwEndIndex = Math.floor(
      ((frameCount - 1) % (fps * (nSeconds))) /
      (fps * (nSeconds/2) / rwCells.length)
    );
  } else {
    rwEndIndex = rwCells.length - 1;
    rwStartIndex = Math.floor(
      ((frameCount - 1) % (fps * (nSeconds))) /
      (fps * (nSeconds/2) / rwCells.length)
    ) - (rwCells.length);
  }
  drawRandomWalker(
    grid=rwGrid,
    cells=rwCells.slice(rwStartIndex, rwEndIndex+1),
    xMin=xMinGrid,
    yMin=yMinGrid,
    xSpacing=xSpacingGrid,
    ySpacing=ySpacingGrid,
  )
}

function drawWaveform({
  xMin,
  xMax,
  yMin,
  yMax,
  nWaves,
  nCycles,
  waveColor=colors.console.hi_green
}) {
  let a = (yMax - yMin) / 2;
  let w = 2*PI * nWaves / (xMax-xMin);
  let phase = 2*PI * nCycles * (frameCount - 1) / (fps * nSeconds);
  let xStep = 1;

  layer2d.push()
  layer2d.translate(xMin, yMax - a)
  layer2d.stroke(waveColor);
  for (let x = 0; x < xMax-xMin; x+=xStep) {
    layer2d.line(
      x, a*sin(w*x + phase),
      (x+xStep), a*sin(w*(x+xStep) + phase),
    )
  }
  layer2d.pop()
}

function drawWaveformVertical({
  xMin,
  xMax,
  yMin,
  yMax,
  a=null,
  nWaves,
  nCycles,
  nFrames,
  frameOffset=0,
  waveColor=colors.console.hi_green,
  waveStrokeWidth=2,
  layer=layer2d,
}) {
  if (a !== undefined){
    a = (xMax - xMin) / 2;
  }
  let h = 2*PI * nWaves / (yMax-yMin);
  let phase = 2*PI * nCycles * (frameOffset + frameCount - 1) / (nFrames);
  let yStep = 1;

  layer.push()
  layer.translate(xMax - a, yMin)
  layer.stroke(waveColor);
  layer.strokeWeight(waveStrokeWidth);
  for (let y = 0; y < yMax-yMin; y+=yStep) {
    layer.line(
      a*sin(h*y + phase), y,
      a*sin(h*(y+yStep) + phase), (y+yStep),
    )
  }
  layer.pop()
}

function drawFlower() {
  let a = 80;
  let w = PI/24;
  let xStep = 1;
  let xMax = 170;
  let nCycles = 3;
  let phase = 2*PI * nCycles * (frameCount - 1) / (fps * nSeconds);

  layer2d.push()
  layer2d.translate(50, 490)
  layer2d.stroke(colors.console.hi_green);
  for (let x = 0; x < xMax; x+=xStep) {
    layer2d.line(
      x, 0,
      x, a*sin(w*x + phase),
    )
  }
  layer2d.pop()
}

function drawProgressBar() {
  let nRects = 10;
  let xStart = 400;
  let xEnd = 535;
  let yStart = 666;
  let yEnd = 735;
  let spacing = 5;
  let rectWidth = (
    (xEnd - xStart) - (nRects-1)*spacing
  ) / nRects;
  let rectHeight = yEnd - yStart;
  for (let i = 0; i < nRects; i++) {
    if ((frameCount-1) % (fps * nSeconds) < (i + 1)*(fps * nSeconds / (nRects + 1)) ) {
      layer2d.stroke(colors.console.lo_green);
      layer2d.noFill();
    } else {
      layer2d.stroke(colors.console.hi_green);
      layer2d.fill(colors.console.md_green);
    }
    layer2d.rect(
      xStart + i*(rectWidth + spacing), yStart,
      rectWidth, rectHeight
    );
  }
}

function drawVerticalProgressBar({
  xMin,
  xMax,
  yMin,
  yMax,
  nRects,
  spacing,
  directionSign=1,
}) {
  let reverseOffset = 0;
  if (directionSign == -1) {
    reverseOffset = -1*(yMax - yMin)
  }
  let rectHeight = (
    (yMax - yMin) - (nRects-1)*spacing
  ) / nRects;
  let rectWidth = xMax - xMin;
  for (let i = 0; i < nRects; i++) {
    if ((frameCount-1) % (fps * nSeconds) < (i + 1)*(fps * nSeconds / (nRects + 1)) ) {
      layer2d.stroke(colors.console.lo_green);
      layer2d.noFill();
    } else {
      layer2d.stroke(colors.console.hi_green);
      layer2d.fill(colors.console.md_green);
    }
    layer2d.rect(
      xMin, yMin + i*directionSign*(rectHeight + spacing) - reverseOffset,
      rectWidth, rectHeight
    );
  }
}

  //////////////////
 // 3D Functions //
//////////////////

function drawSphere({
  xTranslate=0,
  yTranslate=0,
  zTranslate=0,
  xAngle=-Pi/2,
  yAngle="spin",
  zAngle=-Pi/2,
  layer=layer3d,
} = {}) {
  layer.clear()
  layer.push()
  // Rotate the sphere down a bit, same rotation every time
  layer.rotateX(xAngle);
  layer.translate(
    xTranslate,
    yTranslate,
    zTranslate,
  );
  layer.rotateZ(zAngle);
  // Rotate the sphere by an amount that increases with every frame
  if (yAngle == "spin") {
    layer.rotateY(
      (frameCount-1) * (-PI/2)/(fps*nSeconds)
    );
  } else {
    layer.rotateY(yAngle);
  }
  // Make the shape hollow/wireframe
  layer.noFill();
  layer.stroke(colors.console.hi_green);
  layer.strokeWeight(2);
  // Draw a sphere
  layer.sphere(250, 16, 8);
  layer.pop()
}

  ///////////////////////
 // Utility Functions //
///////////////////////

function getBlinkColor({
  onColor=colors.console.hi_green,
  offColor=colors.console.lo_green,
  onDuration=0.5,
  offDuration=0.5,
} = {}) {
  let blinkColor = offColor;
  let cycleFrameCount = fps * (onDuration + offDuration);
  let framePosition = (frameCount-1) % cycleFrameCount;
  if (framePosition < fps * onDuration) {
    blinkColor = onColor;
  }
  return blinkColor;
}

function keyPressed() {
  // Set spacebar to toggle play/pause of drawing loop
  if (key === ' ') {
    if (isLooping()) {
      noLoop();
      console.log('STOPPED. Press SPACE to resume.')
    } else {
      loop();
      console.log('RESUMED. Press SPACE to stop.')
    }
  }
  if (key === 's') {
    save("sketch.png");
    console.log('Frame saved as image.')
  }
  if (key === 'r') {
    resetSketch();
  }
}
