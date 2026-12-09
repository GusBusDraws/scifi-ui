// Sketch
let saveAnimation = false
let gifName = "expand-border.gif"
let debug = false;
let resetAfterLoop = true;
let w = 600;
let h = 800;
let fps = 30;
let nSeconds = 10;
let layer2d;
// Main border
let margin = 25;
let xMin = margin;
let xMax = w-margin;
let yMin = margin;
let yMax = h-margin;
let start, end, phase;
let wBorder, hBorder, xMinBorder, xMaxBorder, yMinBorder, yMaxBorder;
let durationExpandV = 1;
// Comp 1
let xMinComp1 = 2*margin;
let xMaxComp1 = 0.75*w;
let yMinComp1 = 2*margin;
let yMaxComp1 = 175;
// Comp 2
let xMinComp2 = w/4;
let xMaxComp2 = w-2*margin;
let yMinComp2 = h/4;
let yMaxComp2 = h-2*margin;
// Network
let xMinNodes = xMinComp2 + 3*margin
let xMaxNodes = xMaxComp2 - 3*margin
let yMinNodes = yMinComp2 + 3*margin
let yMaxNodes = yMaxComp2 - 3*margin
let nodes, edges;
let nNodes = 10;
let edgeWidth = 2;
let addExtraConnectionsChance = 0.25;
let extraConnectionsStart = 5;
let edgesAreMoving = false;
let edgesAreVisible = false;
let minMoveDiameter = 20;
let maxMoveDiameter = 40;
let nodeDiameter = 10;
let movementDiameters, movementDirections;

function resetSketch() {
  if (saveAnimation){
    saveGif(gifName, nSeconds);
  }
  frameCount = 1;
  frameRate(fps);
  layer2d = createGraphics(w, h);
  [nodes, edges] = make2DNetwork(
    {
      "nNodes": nNodes,
      "xMin": xMinNodes,
      "xMax": xMaxNodes,
      "yMin": yMinNodes,
      "yMax": yMaxNodes,
      "addExtraConnectionsChance": addExtraConnectionsChance,
      "extraConnectionsStart": extraConnectionsStart,
    }
  )
  movementDirections = getMoveDirections(nNodes);
  movementDiameters = getMoveDiameters(nNodes, minMoveDiameter, maxMoveDiameter);
}

function setup() {
  createCanvas(w, h);
  resetSketch();
}

function draw() {
  background(colors.console.bg_green);
  layer2d.clear();

  let framesPassed = (frameCount-1) % (fps * nSeconds);
  let secondsPassed = Math.floor(
    framesPassed / (fps * nSeconds) * nSeconds
  )

    ////////////////////////////
   // Set Timeline Variables //
  ////////////////////////////
  // Border
  let endDelay     = fps*0.50
  let endExpandH   = fps*1.00
  let endExpandV   = fps*1.50
  let endHold      = fps*9.00
  let endContractH = fps*9.25
  let endContractV = fps*9.50
  let endLoop      = fps*nSeconds // 10 s
  // Text
  let endTextFlickerOn = endExpandV + fps*0.5
  let endTextOn  = endTextFlickerOn + fps*6.0
  let endTextFlickerOff = endTextOn + fps*0.5
  // Nodes
  let endNodesPreDelay    = endTextFlickerOn + fps*0.0
  let endNodesPopulate    = endNodesPreDelay + fps*1.0
  let endNodesOn          = endNodesPopulate + fps*4.5
  let endNodesFlickerOff        = endNodesOn + fps*0.5
  let endNodesPostDelay = endNodesFlickerOff + fps*2.5
  // Variable starting values
  let CompsAreVisible = false
  let node_i = null;
  edgesAreMoving = false;
  edgesAreVisible = false;
  // Timeline
  if (framesPassed < endDelay) {
    // Pause at the beginning
    phase = "start_delay"
    xMinBorder = w/2
    xMaxBorder = w/2
    yMinBorder = h/2
    yMaxBorder = h/2
  } else if (framesPassed < endExpandH) {
    // Expand the border horiz
    phase = "expand_border_h"
    start = endDelay
    end = endExpandH
    wBorder = (framesPassed-start)/(end-start)*(xMax-xMin)
    xMinBorder = w/2 - wBorder/2
    xMaxBorder = w/2 + wBorder/2
    yMinBorder = h/2
    yMaxBorder = h/2
  } else if (framesPassed < endExpandV) {
    // Expand the border vertically
    phase = "expand_border_v"
    start = endExpandH
    end = endExpandV
    hBorder = (framesPassed-start)/(end-start)*(yMax-yMin)
    xMinBorder = xMin
    xMaxBorder = xMax
    yMinBorder = h/2 - hBorder/2
    yMaxBorder = h/2 + hBorder/2
  } else if (framesPassed < endHold){
    // Hold border steady - Main loop
    //------------------------------------------------------------------------//
    phase = "hold_border"
    start = endExpandV
    end = endHold
    xMinBorder = xMin
    xMaxBorder = xMax
    yMinBorder = yMin
    yMaxBorder = yMax

    // Flicker text
    //------------------------------------------------------------------------//
    if (framesPassed < endTextFlickerOn){
      if (framesPassed % 2 == 0){
        CompsAreVisible = true
      }
    } else if (framesPassed < endTextOn){
      CompsAreVisible = true
    } else if (framesPassed < endTextFlickerOff){
      if (framesPassed % 2 == 0){
        CompsAreVisible = true
      }
    }

    // Flicker nodes
    //------------------------------------------------------------------------//
    if (framesPassed < endTextFlickerOn) {
      // Nodes not visible
      edgesAreMoving = false;
      edgesAreVisible = false;
      // Make sure nodes are not being drawn yet
      node_i = null;
    } else if (framesPassed < endNodesPreDelay) {
      // Nodes not visible
      edgesAreMoving = false;
      edgesAreVisible = false;
    } else if (framesPassed < endNodesPopulate) {
      // Nodes not visible
      edgesAreMoving = false;
      edgesAreVisible = false;
      // Populate nodes one by one
      let startNodesPopulate = endNodesPreDelay
      let nFramesPopulation = endNodesPopulate - startNodesPopulate
      node_i = Math.floor(
        framesPassed % nFramesPopulation /
        (nFramesPopulation / nNodes)
      )
    } else if (framesPassed < endNodesOn){
      edgesAreMoving = true;
      edgesAreVisible = true
    } else if (framesPassed < endNodesFlickerOff){
      edgesAreMoving = true;
      edgesAreVisible = true
      // Flicker nodes
      if (framesPassed % 2 == 0){
        edgesAreVisible = false;
      }
    } else {
      // Nodes not visible
      edgesAreMoving = false;
      edgesAreVisible = false
    }

  } else if (framesPassed < endContractH) {
    // Stop drawing nodes separately from edges
    node_i = null;
    // Contract the border horiz
    phase = "contract_border_h"
    start = endHold
    end = endContractH
    wBorder = (framesPassed-start)/(end-start)*(xMax-xMin)
    xMinBorder = xMin + wBorder/2
    xMaxBorder = xMax - wBorder/2
    yMinBorder = yMin
    yMaxBorder = yMax
  } else if (framesPassed < endContractV) {
    // Contract the border vert
    phase = "contract_border_v"
    start = endContractH
    end = endContractV
    hBorder = (framesPassed-start)/(end-start)*(yMax-yMin)
    xMinBorder = w/2
    xMaxBorder = w/2
    yMinBorder = yMin + hBorder/2
    yMaxBorder = yMax - hBorder/2
  } else if (framesPassed < endLoop) {
    // Hold blank
    phase = "end_delay"
    start = endContractV
    end = endLoop
    xMinBorder = w/2
    xMaxBorder = w/2
    yMinBorder = h/2
    yMaxBorder = h/2
  }

    //////////////////////////////////////////
   // Draw according to timeline variables //
  //////////////////////////////////////////
  // Text
  //--------------------------------------------------------------------------//

  // Border
  //--------------------------------------------------------------------------//
  drawBorder({
    "xMin": xMinBorder,
    "xMax": xMaxBorder,
    "yMin": yMinBorder,
    "yMax": yMaxBorder,
    "margin": margin,
    "cornerRadius": margin,
    "layer": layer2d,
    "debug": debug,
  })

  // Comps
  //--------------------------------------------------------------------------//
  if (CompsAreVisible){
    drawText({
      "lines": [
        "f: "+framesPassed,
      ],
      "x": xMin,
      "y": yMax + 20,
      "centered": false,
    })
    drawText({
      "lines": [
        "s: "+secondsPassed,
      ],
      "x": w/4 + 20,
      "y": yMax + 20,
      "centered": false,
    })

    // Comp 1
    drawBorder({
      "xMin": xMinComp1,
      "xMax": xMaxComp1,
      "yMin": yMinComp1,
      "yMax": yMaxComp1,
      "margin": margin,
      "layer": layer2d,
      "debug": debug,
    })
    drawText({
      "lines": [
        "framesPassed: "+framesPassed,
        "secondsPassed: "+secondsPassed,
        "hBorder: "+hBorder,
        "wBorder: "+wBorder,
      ],
      "x": xMinComp1 + 10,
      "y": yMinComp1 + 20,
      "centered": false,
    })

    // Comp 2
    drawBezierBorder({
      "corners" : [
        [xMinComp2, yMinComp2],
        [xMaxComp2, yMinComp2],
        [xMaxComp2, yMaxComp2-margin],
        [xMinComp2+(xMaxComp2-xMinComp2)/2+margin, yMaxComp2-(margin)],
        [xMinComp2+(xMaxComp2-xMinComp2)/2-margin, yMaxComp2],
        [xMinComp2+margin, yMaxComp2],
        [xMinComp2+margin, 0.66*yMaxComp2+margin],
        [xMinComp2, 0.66*yMaxComp2-margin],
      ],
      "margin": margin,
      "cornerRadius": margin,
      "strokeColor": colors.console.hi_green,
      "layer": layer2d,
      "debug": debug,
    })
    // drawBorder({
    //   "xMin": xMinComp2,
    //   "xMax": xMaxComp2,
    //   "yMin": yMinComp2,
    //   "yMax": yMaxComp2,
    //   "margin": margin,
    //   "layer": layer2d,
    //   "debug": debug,
    // })
    // drawBezierBorder({
    //   "corners" : [
    //     [margin, margin],
    //     [w/2-margin, (margin)],
    //     [w/2+margin, (2*margin)],
    //     [w-margin, 2*margin],
    //     [w-margin, h-(margin)],
    //     [2*margin, h-margin],
    //     [2*margin, 0.66*h+margin],
    //     [margin, 0.66*h-margin],
    //   ],
    //   "margin": margin,
    //   "cornerRadius": margin,
    //   "layer": layer2d,
    //   "debug": debug,
    // })
  }

  // Nodes
  //--------------------------------------------------------------------------//
  if (node_i !== undefined){
    for (let i=0; i<node_i; i++){
      drawPoint({
      "x": nodes[i].startX + movementDiameters[i] * cos(nodes[i].angle),
      "y": nodes[i].startY + movementDiameters[i] * sin(nodes[i].angle),
        "pointDiameter": nodeDiameter,
        "pointColor": "#fff",
      })
    }
  }
  if (edgesAreMoving){
    nodes = moveNodesInLoop({
      "nodes": nodes,
      "nFrames": (endNodesFlickerOff-endNodesPopulate),
      "moveDiameters": movementDiameters,
      "moveDirections": movementDirections,
      "xMin": xMinNodes,
      "xMax": xMaxNodes,
      "yMin": yMinNodes,
      "yMax": yMaxNodes,
      "clipOutOfBounds": false,
      "frameOffset": -(endNodesPopulate),
    })
  }
  if (edgesAreVisible){
    draw2DNetwork({
      "nodes": nodes,
      "edges": edges,
      "nodeDiameter": nodeDiameter,
      "edgeWidth": edgeWidth,
      "nodeColor": "#fff",
      "edgeColor": "#fff",
      "frameBuffer": layer2d,
    })
  }

  image(layer2d, 0, 0)
  filter(BLUR, 5);
  image(layer2d, 0, 0);
  if (resetAfterLoop && frameCount == fps * nSeconds) {
    resetSketch();
  }
}
