// Sketch
let saveAnimation = false;
let gifName = "expand-border.gif"
let debug = false;
let resetAfterLoop = !saveAnimation;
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
let yMaxComp1 = 2*margin+115;
// Comp 2
let xMinComp2 = 2*margin;
let xMaxComp2 = w-2*margin;
let yMinComp2 = yMaxComp1 + margin;
let yMaxComp2 = h-2*margin;
// Network
let xMinNodes = xMinComp2 + 4*margin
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
  frameCount = 1;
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
  frameRate(fps);
  createCanvas(w, h);
  resetSketch();
  if (saveAnimation){
    saveGif(gifName, nSeconds);
  }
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
  // Comps
  let endCompsFlickerOn  = endExpandV + fps*0.5
  let endTyping   = endCompsFlickerOn + fps*3.5
  let endCompsOn          = endTyping + fps*3.0
  let endCompsFlickerOff = endCompsOn + fps*0.5
  // Nodes
  let endNodesPreDelay    = endCompsFlickerOn + fps*0.0
  let endNodesPopulate    = endNodesPreDelay + fps*1.0
  let endNodesOn          = endNodesPopulate + fps*5.0
  let endNodesFlickerOff        = endNodesOn + fps*0.5
  let endNodesPostDelay = endNodesFlickerOff + fps*2.5
  // Variable starting values
  let compsAreVisible = false
  let textIsTyping = false;
  let textIsBlinking = false;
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
    if (framesPassed < endCompsFlickerOn){
      textIsBlinking = false
      textIsTyping = false
      if (framesPassed % 2 == 0){
        compsAreVisible = true
      }
    } else if (framesPassed < endTyping){
      compsAreVisible = true
      // Start typing text in Comp 1
      textIsTyping = true
    } else if (framesPassed < endCompsOn){
      textIsBlinking = true
      compsAreVisible = true
      // Stop typing text in Comp 1
      textIsTyping = false
    } else if (framesPassed < endCompsFlickerOff){
      textIsBlinking = false
      compsAreVisible = true
      if (framesPassed % 2 == 0){
        compsAreVisible = false
      }
    } else {
      compsAreVisible = false
    }

    // Flicker nodes
    //------------------------------------------------------------------------//
    if (framesPassed < endCompsFlickerOn) {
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
  if (compsAreVisible){
    drawText({
      "lines": [
        "f: "+framesPassed,
      ],
      "x": xMinComp2 + (xMaxComp2-xMinComp2)/2 + 2.00*margin,
      "y": yMaxComp2 - 0.25*margin,
      "centered": false,
    })
    drawText({
      "lines": [
        "s: "+secondsPassed,
      ],
      "x": xMinComp2 + (xMaxComp2-xMinComp2)/2 + 6*margin,
      "y": yMaxComp2 - 0.25*margin,
      "centered": false,
    })

    // Comp 1
    drawBorder({
      "xMin": xMinComp1,
      "xMax": xMaxComp1,
      "yMin": yMinComp1,
      "yMax": yMaxComp1,
      "margin": margin,
      "borderWidth": 1,
      "layer": layer2d,
      "debug": debug,
    })
    if (textIsTyping){
      typeMultipleLines({
        "textLines": [
          "Collecting data...",
          "Analyzing structure...",
        ],
        "x": xMinComp1 + 10,
        "y": yMinComp1 + 20,
        "charactersPerFrame": 1,
        "nFrames": endTyping - endCompsFlickerOn,
        "nFramesEndPause": 30,
        "frameOffset": -(endCompsFlickerOn),
        "font": "Roboto Mono",
        "fontSize": 20,
        "fontColor": colors.console.md_green,
        "lineSize": 25,
        "centered": false,
      });
    }

    if (textIsBlinking){
      let blinkColor = getBlinkColor({
        "onColor": colors.console.md_orange,
        "offColor": colors.console.hi_orange,
        "onDuration": 0.5,
        "offDuration": 0.5,
      })
      drawText({
        "lines": [
          "NEUTRALIZATION",
          "RECOMMENDED",
        ],
        "x": xMinComp1 + (xMaxComp1 - xMinComp1)/2,
        "y": xMinComp1 + (yMaxComp1 - yMinComp1)/2 - 15,
        "fontColor": blinkColor,
        "fontSize": 30,
        "lineSize": 35,
      });
      drawClippedStripes({
        "xMin": xMaxComp1+margin,
        "xMax": w-2*margin,
        "yMin": yMinComp1,
        "yMax": yMaxComp1,
        "nFrames": endCompsFlickerOff-endTyping,
        "frameOffset": 0,
        "wStripe": 100,
        "hStripe": 25,
        "colorStripe": colors.console.hi_orange,
        "spacing": 50,
        "angle": PI/6,
        "hSpeed": 200,
        "layer": layer2d,
      })
    }

    // Comp 2
    drawBezierBorder({
      "corners" : [
        [xMinComp2, yMinComp2],
        [xMaxComp2, yMinComp2],
        [xMaxComp2, yMaxComp2-margin],
        [xMinComp2+(xMaxComp2-xMinComp2)/2+margin, yMaxComp2-(margin)],
        [xMinComp2+(xMaxComp2-xMinComp2)/2-margin, yMaxComp2],
        [xMinComp2+2*margin, yMaxComp2],
        [xMinComp2+2*margin, yMinComp2+0.33*yMaxComp2],
        [xMinComp2+margin, yMinComp2+0.33*yMaxComp2],
        [xMinComp2, yMinComp2+0.33*yMaxComp2],
      ],
      "margin": margin,
      "cornerRadius": margin,
      "strokeColor": colors.console.hi_green,
      "layer": layer2d,
      "debug": debug,
    })
    drawWaveformVertical({
      "xMin":xMinComp2,
      "xMax":xMinComp2+1.5*margin,
      "yMin":yMinComp2+0.33*yMaxComp2+0.5*margin,
      "yMax":yMaxComp2-0.0*margin,
      "nWaves": 2,
      "nCycles": 1,
      "nFrames": endCompsFlickerOff - endExpandV,
      "frameOffset": endExpandV,
      "waveColor": colors.console.md_green,
    })
  }

  // Nodes
  //--------------------------------------------------------------------------//
  if (node_i !== undefined){
    for (let i=0; i<node_i; i++){
      drawPoint({
      "x": nodes[i].startX + movementDiameters[i] * cos(nodes[i].angle),
      "y": nodes[i].startY + movementDiameters[i] * sin(nodes[i].angle),
        "pointDiameter": nodeDiameter,
        "pointColor": colors.console.hi_orange,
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
      "nodeColor": colors.console.hi_orange,
      "edgeColor": colors.console.md_orange,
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
