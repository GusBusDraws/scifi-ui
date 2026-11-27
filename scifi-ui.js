// @ts-nocheck
/// <reference path="./node_modules/@types/p5/global.d.ts" />

let colors = {
  "console": {
    "bg_green": "#010703",
    "md_green": "#23783F",
    "hi_green": "#4BF37C",
    "hi_white": "#C6E6CF",
    "lo_green": "#0E361B",
  }
}

function drawBorder(
  x, y, w, h, cornerRadius, borderColor=colors.console.hi_green,
  objectName="border"
) {
  layer2d.noFill();
  layer2d.stroke(borderColor);
  layer2d.strokeWeight(2);
  layer2d.rect(x, y, w, h, cornerRadius);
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

function drawText(
  lines,
  font,
  fontSize,
  fontColor,
  x,
  y,
  lineSize,
  centered=true,
) {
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

function typeText(
  textString,
  typingDuration,
  startPauseDuration,
  endPauseDuration,
  font,
  fontSize,
  fontColor,
  x,
  y,
  lineSize,
  centered=false,
  cursorBlinkDuration=1,
  startCursorBlink=true,
  endCursorBlink=true,
) {
  let cycleFrameCount = fps * (
    startPauseDuration + typingDuration + endPauseDuration
  );
  let framePosition = (frameCount-1) % cycleFrameCount;
  let textToType = "";
  if (framePosition < fps * startPauseDuration) {
    if (
      startCursorBlink == true &&
      Math.floor((frameCount-1) % (fps * cursorBlinkDuration)) /
      (fps * cursorBlinkDuration / 2) < 1
    ) {
      textToType = "█"
    } else {
      textToType = ""
    }
  } else if (
    framePosition < fps * ( startPauseDuration + typingDuration)
  ) {
    let textIndex = Math.floor(
      (framePosition  - fps * startPauseDuration) /
      (fps * typingDuration / (textString.length + 1))
    )
    textToType = textString.slice(0, textIndex) + "█"
  } else {
    if (
      endCursorBlink == true &&
      Math.floor((frameCount-1) % (fps * cursorBlinkDuration)) /
      (fps * cursorBlinkDuration / 2) < 1
    ) {
      textToType = textString + "█"
    }
    else {
      textToType = textString + " "
    }
  }

  // let cycleFrameCount = fps * (onDuration + offDuration);
  // let framePosition = (frameCount-1) % cycleFrameCount;
  // if (framePosition < fps * onDuration) {
  //   blinkColor = onColor;

  drawText(
    lines=[textToType],
    font=font,
    fontSize=fontSize,
    fontColor=fontColor,
    x=x,
    y=y,
    lineSize=lineSize,
    centered=centered,
  )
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

function make2DNetwork(nNodes, xMin, xMax, yMin, yMax) {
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
    console.log(edges.includes([nextMinIndex, i]))
    edges.push([i, nextMinIndex])
  }
  return [nodes, edges]
}

function moveNodes(
  nodes,
  xMin,
  xMax,
  yMin,
  yMax,
  moveRange=1,
  chanceDirChange=0.1,
  dirChangeRange=PI/12,
) {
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

function getMoveDiameters(nNodes, minDiamter, maxDiameter) {
  let moveDiameters = []
  for (let i=0; i<nNodes; i++) {
    moveDiameters.push(random(minDiamter, maxDiameter))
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

function moveNodesInLoop(
  nodes,
  nSeconds,
  moveDiameters,
  moveDirections,
  xMin,
  xMax,
  yMin,
  yMax,
  clipOutOfBounds=false,
) {
  let angle = ((frameCount-1) % (fps * nSeconds)) / (fps * nSeconds) * 2*PI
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

function draw2DNetwork(
  nodes,
  edges,
  nodeDiameter,
  edgeWidth,
  nodeColor,
  edgeColor,
) {
  layer2d.noFill();
  layer2d.strokeWeight(edgeWidth);
  layer2d.stroke(edgeColor);
  for (let i=0; i<edges.length; i++) {
    layer2d.line(
      nodes[edges[i][0]].x, nodes[edges[i][0]].y,
      nodes[edges[i][1]].x, nodes[edges[i][1]].y,
    )
  }
  for (let i=0; i<nodes.length; i++) {
    layer2d.noStroke();
    layer2d.fill(nodeColor);
    layer2d.circle(nodes[i].x, nodes[i].y, nodeDiameter)
  }
}

function drawScrollingBanner(banner, y, nStates, characterColor) {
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

function drawGrid(
  xMin,
  xMax,
  yMin,
  yMax,
  nx,
  ny,
  gridColor=colors.console.lo_green,
  objectName="grid",
) {
  let xSpacing = (xMax - xMin) / (nx - 1);
  let ySpacing = (yMax - yMin) / (ny - 1);

  layer2d.stroke(gridColor);
  layer2d.noFill();

  for (let i = 0; i < nx; i++) {
    layer2d.line(
      xMin + i*xSpacing, yMin,
      xMin + i*xSpacing, yMax,
    )
  }
  for (let i = 0; i < ny; i++) {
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
  xSpacing,
  ySpacing,
) {
  let grid = make2DArray(nx, ny)
  let x = 0
  let y = floor(random(ny))
  // Make all nodes in the grid false except the random node just picked
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      grid[i][j] = false;
    }
  }
  grid[x][y] = true;
  return [grid, x, y];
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

function drawRandomWalker(
  grid,
  x,
  y,
  xMin,
  yMin,
  xSpacing,
  ySpacing,
) {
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
    // Pick random option from options array
    let step = random(possibleSteps);

    layer2d.strokeWeight(10);
    layer2d.stroke(colors.console.hi_green);
    // layer2d.fill(colors.console.hi_green);
    layer2d.beginShape();
    layer2d.vertex(xMin + x * xSpacing, yMin + y * ySpacing);
    console.log(xMin, yMin);
    console.log(xMin + x * xSpacing, yMin + y * ySpacing);
    // layer2d.circle(xMin + x * xSpacing, yMin + y * ySpacing, 50);
    x += step.dx;
    y += step.dy;
    // layer2d.circle(xMin + x * xSpacing, yMin + y * ySpacing, 50);
    layer2d.vertex(xMin + x * xSpacing, yMin + y * ySpacing);
    layer2d.endShape();
    grid[x][y] = true;
    console.log(x,y)
    return [grid, x, y];
  }
  let [newGrid, newX, newY] = setupRandomWalker(
    grid.length, grid[0].length, xSpacing, ySpacing
  )
  console.log("Stuck! Starting over.")
  console.log(newGrid, newX, newY)
  return [newGrid, newX, newY]
}

function drawWaveform(
  xMin, xMax, yMin, yMax, nWaves, nCycles, waveColor=colors.console.hi_green
) {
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

function drawVerticalProgressBar(xMin, xMax, yMin, yMax, nRects, spacing, directionSign=1) {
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

function drawSphere(
  xTranslate=0,
  yTranslate=0,
  zTranslate=0,
  xAngle=-Pi/2,
  yAngle="spin",
  zAngle=-Pi/2,
) {
  layer3d.clear()
  layer3d.push()
  // Rotate the sphere down a bit, same rotation every time
  layer3d.rotateX(xAngle);
  layer3d.translate(
    xTranslate,
    yTranslate,
    zTranslate,
  );
  layer3d.rotateZ(zAngle);
  // Rotate the sphere by an amount that increases with every frame
  if (yAngle == "spin") {
    layer3d.rotateY(
      (frameCount-1) * (-PI/2)/(fps*nSeconds)
    );
  } else {
    layer3d.rotateY(yAngle);
  }
  // Make the shape hollow/wireframe
  layer3d.noFill();
  layer3d.stroke(colors.console.hi_green);
  layer3d.strokeWeight(2);
  // Draw a sphere
  layer3d.sphere(250, 16, 8);
  layer3d.pop()
}

  ///////////////////////
 // Utility Functions //
///////////////////////

function getBlinkColor(
  onColor=colors.console.hi_green,
  offColor=colors.console.lo_green,
  onDuration=0.5,
  offDuration=0.5,
) {
  let blinkColor = offColor;
  let cycleFrameCount = fps * (onDuration + offDuration);
  let framePosition = (frameCount-1) % cycleFrameCount;
  if (framePosition < fps * onDuration) {
    blinkColor = onColor;
  }
  return blinkColor;
}
