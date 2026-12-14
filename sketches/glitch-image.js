// Sketch
let saveAnimation = false;
let gifName = "glitch-image-wip-3.gif"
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
let imageGlitch;
let imageStarsNarrow;
let imageStarsWide;
let imageRandom;
let wImageMax = w - 4*margin;
let hImageMax = wImageMax / (800/600);
let xMinImage, xMaxImage, yMinImage, yMaxImage;
let xImageCenter = 2*margin + wImageMax/2
let yImageCenter = 3*margin + hImageMax/2
let noiseScale = 0.005
let nonsense1;
let nonsense2;
let nonsense3;
// Debug tools
let debug = false;
let lateStart = fps*2.00;
let earlyEnd  = fps*9.00;

function preload() {
  imageStarsWide = loadImage("assets/nasa-roman-cave/nasa-roman-core-wide-8007-19006.png")
  imageStarsNarrow = loadImage("assets/nasa-roman-cave/nasa-roman-core-narrow-8777-12829.png")
  imageCaveHsv = loadImage("assets/nasa-roman-cave/iceland-cave-hsv.png")
}

function resetSketch() {
  frameCount = 1;
  if (debug){
    frameCount = lateStart;
  }
  layer2d = createGraphics(w, h);
  imageRandom = createGraphics(wImageMax, hImageMax)
  imageGlitch = createGraphics(wImageMax, hImageMax);
  nonsense1 = getRandomCharacters(10);
  nonsense2 = getRandomCharacters(30);
  nonsense3 = getRandomCharacters(15);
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
  // Image
  let endDelay         = fps*0.00
  let endIntro1        = fps*0.25
  let endIntro2        = fps*0.50
  let endStatic        = fps*2.00
  let endPortalAppears = fps*4.00
  let endStars         = fps*8.50
  let endMain          = fps*9.00
  let endOutro1        = fps*9.25
  let endOutro2        = fps*9.50
  let endLoop          = fps*nSeconds // 10 s
  // Timeline
  let secondsVisible = true;
  let textIsTyping = false;
  let imageIsVisible = false;
  let staticIsVisible = false;
  let starsAreVisible = false;
  let noiseIsVisible = false;
  if (framesPassed < endDelay) {
    // Pause at the beginning
    phase = "start_delay"
  } else if (framesPassed < endIntro1) {
    // Expand the border horiz
    start = endDelay
    end = endIntro1
    wImage = (framesPassed-start)/(end-start)*(wImageMax)
    xMinImage = xImageCenter - wImage/2
    xMaxImage = xImageCenter + wImage/2
    yMinImage = yImageCenter
    yMaxImage = yImageCenter
    phase = "expand_h"
  } else if (framesPassed < endIntro2) {
    // Expand the border vertically
    phase = "expand_v"
    start = endIntro1
    end = endIntro2
    hImage = (framesPassed-start)/(end-start)*(hImageMax)
    xMinImage = xImageCenter - wImageMax/2
    xMaxImage = xImageCenter + wImageMax/2
    yMinImage = yImageCenter - hImage/2
    yMaxImage = yImageCenter + hImage/2
  } else if (framesPassed < endStatic) {
    phase = "static"
    imageIsVisible = true;
    staticIsVisible = true;
    starsAreVisible = false;
    xMinImage = xImageCenter - wImageMax/2
    xMaxImage = xImageCenter + wImageMax/2
    yMinImage = yImageCenter - hImageMax/2
    yMaxImage = yImageCenter + hImageMax/2
  } else if (framesPassed < endStars) {
    phase = "stars_visible"
    imageIsVisible = true;
    starsAreVisible = true;
    textIsTyping = true;
    staticIsVisible = false;
    xMinImage = xImageCenter - wImageMax/2
    xMaxImage = xImageCenter + wImageMax/2
    yMinImage = yImageCenter - hImageMax/2
    yMaxImage = yImageCenter + hImageMax/2
  } else if (framesPassed < endMain){
    // Hold border steady - Main loop
    //------------------------------------------------------------------------//
    phase = "outro_static"
    imageIsVisible = true;
    staticIsVisible = true;
    starsAreVisible = false;
  } else if (framesPassed < endOutro1) {
    // Stop drawing nodes separately from edges
    phase = "contract_h"
    imageIsVisible = false;
    staticIsVisible = false;
    starsAreVisible = false;
    start = endMain
    end = endOutro1
    wImage = (framesPassed-start)/(end-start)*(wImageMax)
    xMinImage = xImageCenter - wImageMax/2 + wImage/2
    xMaxImage = xImageCenter + wImageMax/2 - wImage/2
    yMinImage = yImageCenter - hImageMax/2
    yMaxImage = yImageCenter + hImageMax/2
  } else if (framesPassed < endOutro2) {
    textIsTyping = false;
    // Contract the border vert
    phase = "contract_v"
    start = endOutro1
    end = endOutro2
    hImage = (framesPassed-start)/(end-start)*(hImageMax)
    xMinImage = xImageCenter
    xMaxImage = xImageCenter
    yMinImage = yImageCenter - hImageMax/2 + hImage/2
    yMaxImage = yImageCenter + hImageMax/2 - hImage/2
  } else if (framesPassed < endLoop) {
    // Hold blank
    phase = "end_delay"
    xMinImage = xImageCenter
    xMaxImage = xImageCenter
    yMinImage = yImageCenter
    yMaxImage = yImageCenter
  }

    //////////////////////////////////////////
   // Draw according to timeline variables //
  //////////////////////////////////////////
  // Text
  //--------------------------------------------------------------------------//

  // Border
  //--------------------------------------------------------------------------//
  drawBorder({
    "xMin": xMin,
    "xMax": xMax,
    "yMin": yMin,
    "yMax": yMax,
    "margin": margin,
    "cornerRadius": margin,
    "layer": layer2d,
    "debug": debug,
  })

  // Image
  //--------------------------------------------------------------------------//
  // drawPoint({"x": xImageCenter, "y": yImageCenter})

  // Static
  if (imageIsVisible){
    imageGlitch.tint(colors.console.hi_green)
    if (staticIsVisible){
      imageRandom.loadPixels()
    } else if (starsAreVisible){
      imageGlitch.image(imageStarsWide, 0, 0, wImageMax, hImageMax)
      imageGlitch.loadPixels()
    }
    for (let i=0; i<imageRandom.pixels.length; i+=4){
      let x = (i/4) % imageRandom.width;
      let y = Math.floor((i/4) / imageRandom.width);
      if (staticIsVisible){
        // Compute the noise value.
        randomValue = random(255)
        imageRandom.pixels[i]     = randomValue
        imageRandom.pixels[i + 1] = randomValue
        imageRandom.pixels[i + 2] = randomValue
        imageRandom.pixels[i + 3] = 255
      } else if (starsAreVisible){
        // imageGlitch.pixels[i]     = 75
        // imageGlitch.pixels[i + 1] = imageGlitch.pixels[i + 1]
        // imageGlitch.pixels[i + 1] = 243
        // imageGlitch.pixels[i + 2] = 124
        imageGlitch.pixels[i + 3] = round(255/4 + random(255)/2)
        // imageGlitch.pixels[i]     = imageGlitch.pixels[i]
        // imageGlitch.pixels[i + 1] = imageGlitch.pixels[i + 1]
        // imageGlitch.pixels[i + 2] = imageGlitch.pixels[i + 2]
        // imageGlitch.pixels[i + 3] = 255
      }
    }
    if (staticIsVisible){
      imageRandom.updatePixels()
      imageGlitch.image(imageRandom, 0, 0, wImageMax, hImageMax)
    } else if (starsAreVisible){
      imageGlitch.updatePixels()
    }
    layer2d.image(imageGlitch, xMinImage, yMinImage)
  }

  drawBorder({
    "xMin": xMinImage,
    "xMax": xMaxImage,
    "yMin": yMinImage,
    "yMax": yMaxImage,
    "margin": margin,
    "cornerRadius": 0,
    "layer": layer2d,
    "debug": debug,
  })

  // Comps
  //--------------------------------------------------------------------------//
  if (secondsVisible){
    drawText({
      "lines": [
        "s: "+secondsPassed+"  f: "+framesPassed,
      ],
      "x": 2*margin,
      "y": 2*margin,
      "centered": false,
    })
  }
  drawText({
    "lines": [
      "phase: "+phase,
    ],
    "x": 0.5*w,
    "y": 2*margin,
    "centered": false,
  })

  if (imageIsVisible){
    typeMultipleLines({
      "textLines": [
        "Acquiring signal...",
        "Signal acquired.",
        "Scanning...",
        "Scanning...",
        "Anomaly detected.",
        nonsense2,
      ],
      "x": 2*margin,
      "y": 0.6*h,
      "nFrames": endMain - endIntro2,
      "charactersPerFrame": 1,
      "nFramesEndPause": 15,
      "nFramesCursorBlink": 15,
      "frameOffset": -endIntro2,
      "font":"Roboto Mono",
      "fontColor":colors.console.hi_green,
      "fontSize":20,
      "lineSize":25,
      "centered":false,
    })
  }

  image(layer2d, 0, 0)
  filter(BLUR, 5);
  image(layer2d, 0, 0);
  if (
    (resetAfterLoop && frameCount == fps * nSeconds) ||
    (debug && frameCount == earlyEnd)
  ) {
    resetSketch();
  }
}
