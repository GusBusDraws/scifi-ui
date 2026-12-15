// Sketch
let saveAnimation = false;
let gifName = "glitch-image-wip-4.gif"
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
let bufferRandom;
let bufferStars;
let bufferGuide;
let bufferCaveHsv;
let bufferPortal;
let bufferGlitch;
let imageStarsNarrow;
let imageStarsWide;
let imageGuide;
let imageCaveHsv;
let wImageMax = w - 4*margin;
let hImageMax = wImageMax / (800/600);
let xMinImage, xMaxImage, yMinImage, yMaxImage;
let xImageCenter = 2*margin + wImageMax/2
let yImageCenter = 3*margin + hImageMax/2
let portalWidth;
let noiseScale = 0.005
let nonsense1;
let nonsense2;
let nonsense3;
let nonsense4;
// Debug tools
let debug = false;
let lateStart = fps*2.00;
let earlyEnd  = fps*9.00;

function preload() {
  imageStarsWide = loadImage("assets/nasa-roman-cave/nasa-roman-core-wide-8007-19006.png")
  imageStarsNarrow = loadImage("assets/nasa-roman-cave/nasa-roman-core-narrow-8777-12829.png")
  imageGuide = loadImage("assets/nasa-roman-cave/iceland-cave-guide.png")
  // Values in the green channel: [  0  51 102 153 204 255]
  imageCaveHsv = loadImage("assets/nasa-roman-cave/iceland-cave-hsv.png")
}

function resetSketch() {
  frameCount = 1;
  if (debug){
    frameCount = lateStart;
  }
  layer2d = createGraphics(w, h);
  bufferRandom = createGraphics(wImageMax, hImageMax)
  bufferStars = createGraphics(wImageMax, hImageMax);
  bufferGuide = createGraphics(wImageMax, hImageMax);
  bufferCaveHsv = createGraphics(wImageMax, hImageMax);
  bufferPortal = createGraphics(wImageMax, hImageMax);
  bufferGlitch = createGraphics(wImageMax, hImageMax);
  nonsense1 = getRandomCharacters(10);
  nonsense2 = getRandomCharacters(30);
  nonsense3 = getRandomCharacters(5);
  nonsense4 = getRandomCharacters(4);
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

  //--------------------------------------------------------------------------//
  //  ______   __     __    __     ______     __         __     __   __     ______
  // /\__  _\ /\ \   /\ "-./  \   /\  ___\   /\ \       /\ \   /\ "-.\ \   /\  ___\
  // \/_/\ \/ \ \ \  \ \ \-./\ \  \ \  __\   \ \ \____  \ \ \  \ \ \-.  \  \ \  __\
  //    \ \_\  \ \_\  \ \_\ \ \_\  \ \_____\  \ \_____\  \ \_\  \ \_\\"\_\  \ \_____\
  //     \/_/   \/_/   \/_/  \/_/   \/_____/   \/_____/   \/_/   \/_/ \/_/   \/_____/
  //
  //--------------------------------------------------------------------------//

    ////////////////////////////
   // Set Timeline Variables //
  ////////////////////////////
  // Image
  let endDelay       = fps*0.00
  let endIntro1      = fps*0.25
  let endIntro2      = fps*0.50
  let endStatic      = fps*1.00
  let endStars       = fps*2.00
  let endPortalOpens = fps*5.00
  let startPortal1   = endStars + fps*1.25
  let endPortal2     = fps*8.50
  let endStatic2     = fps*9.00
  let endOutro1      = fps*9.25
  let endOutro2      = fps*9.50
  let endLoop        = fps*nSeconds // 10 s
  // Timeline
  let secondsVisible = true;
  let textIsTyping = false;
  let imageIsVisible = false;
  let staticIsVisible = false;
  let starsAreVisible = false;
  let portalIsOpening = false;
  let portalIsActive = false;
  let portalWidth = 0;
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
    portalIsOpening = false;
    textIsTyping = true;
    staticIsVisible = false;
    xMinImage = xImageCenter - wImageMax/2
    xMaxImage = xImageCenter + wImageMax/2
    yMinImage = yImageCenter - hImageMax/2
    yMaxImage = yImageCenter + hImageMax/2
  } else if (framesPassed < endPortalOpens) {
    phase = "portal_opens"
    staticIsVisible = false;
    imageIsVisible = true;
    starsAreVisible = false;
    portalIsOpening = true;
    portalIsActive = false;
    start = endStars
    end = endPortalOpens
    if (framesPassed > startPortal1) {
      phase = "portal_1"
      portalIsActive = true;
    }
    portalWidth = (framesPassed-start)/(end-start)*(wImageMax)
    xMinImage = xImageCenter - wImageMax/2
    xMaxImage = xImageCenter + wImageMax/2
    yMinImage = yImageCenter - hImageMax/2
    yMaxImage = yImageCenter + hImageMax/2
  } else if (framesPassed < endPortal2){
    phase = "portal_2"
    staticIsVisible = false;
    imageIsVisible = true;
    starsAreVisible = false;
    portalIsOpening = false;
    portalIsActive = true;
    portalWidth = wImageMax;
  } else if (framesPassed < endStatic2){
    // Hold border steady - Main loop
    //------------------------------------------------------------------------//
    phase = "outro_static"
    imageIsVisible = true;
    staticIsVisible = true;
    starsAreVisible = false;
    portalIsOpening = false;
    portalIsActive = false;
  } else if (framesPassed < endOutro1) {
    // Stop drawing nodes separately from edges
    phase = "contract_h"
    imageIsVisible = false;
    staticIsVisible = false;
    starsAreVisible = false;
    start = endStatic2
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

  //--------------------------------------------------------------------------//
  //  __     __    __     ______     ______     ______     ______
  // /\ \   /\ "-./  \   /\  __ \   /\  ___\   /\  ___\   /\  ___\
  // \ \ \  \ \ \-./\ \  \ \  __ \  \ \ \__ \  \ \  __\   \ \___  \
  //  \ \_\  \ \_\ \ \_\  \ \_\ \_\  \ \_____\  \ \_____\  \/\_____\
  //   \/_/   \/_/  \/_/   \/_/\/_/   \/_____/   \/_____/   \/_____/
  //
  //--------------------------------------------------------------------------//

  if (imageIsVisible){
    // Random noise static
    bufferGlitch.loadPixels()
    if (staticIsVisible){
      bufferRandom.loadPixels()
    }
    if (starsAreVisible){
      bufferStars.tint(colors.console.hi_green)
      bufferStars.image(imageStarsWide, 0, 0, wImageMax, hImageMax)
      bufferStars.loadPixels()
    }
    if (portalIsOpening){
      bufferStars.tint(colors.console.hi_green)
      bufferStars.image(imageStarsWide, 0, 0, wImageMax, hImageMax)
      bufferStars.loadPixels()
      bufferGuide.image(imageGuide, 0, 0, wImageMax, hImageMax)
      bufferGuide.loadPixels()
      bufferCaveHsv.image(imageCaveHsv, 0, 0, wImageMax, hImageMax)
      bufferCaveHsv.loadPixels()
    }
    if (portalIsActive){
      bufferStars.image(imageStarsWide, 0, 0, wImageMax, hImageMax)
      bufferStars.loadPixels()
      bufferGuide.image(imageGuide, 0, 0, wImageMax, hImageMax)
      bufferGuide.loadPixels()
      bufferCaveHsv.image(imageCaveHsv, 0, 0, wImageMax, hImageMax)
      bufferCaveHsv.loadPixels()
      bufferPortal.image(imageStarsNarrow, 0, 0, wImageMax, hImageMax)
      bufferPortal.loadPixels()
    }
    for (let i=0; i<bufferGlitch.pixels.length; i+=4){
      let x = (i/4) % bufferGlitch.width;
      let y = Math.floor((i/4) / bufferGlitch.width);
      if (staticIsVisible){
        // Compute the noise value.
        randomValue = random(255)
        bufferRandom.pixels[i]     = randomValue
        bufferRandom.pixels[i + 1] = randomValue
        bufferRandom.pixels[i + 2] = randomValue
        bufferRandom.pixels[i + 3] = round(255/4 + random(255)/2)
      }
      if (starsAreVisible){
        bufferStars.pixels[i + 3] = round(255/4 + random(255)/2)
      }
      if (portalIsOpening || portalIsActive){
        let probability = random(1)
        if (
          bufferGuide.pixels[i + 1] == 255
          && portalIsOpening
          && (probability) < 1 - (Math.abs(x-bufferGlitch.width/2) / portalWidth)
        ){
          bufferStars.pixels[i]     = bufferCaveHsv.pixels[i]
          bufferStars.pixels[i + 1] = bufferCaveHsv.pixels[i + 1]
          bufferStars.pixels[i + 2] = bufferCaveHsv.pixels[i + 2]
          bufferStars.pixels[i + 3] = round(255/4 + random(255)/2)
        } else if (
          bufferGuide.pixels[i + 1] == 255
          && portalIsActive
        ){
          let noiseLevel = 255;
          let noiseScale = 0.009;
          let noiseSpeed = 0.025;
          let nx = noiseScale * x;
          let ny = noiseScale * y;
          let nt = noiseSpeed * frameCount;
          let offset = 0.2;
          let c =  noise(nx, ny, nt);
          bufferStars.pixels[i]     = c*bufferPortal.pixels[i]
          bufferStars.pixels[i + 1] = c*bufferPortal.pixels[i + 1]
          bufferStars.pixels[i + 2] = c*bufferPortal.pixels[i + 2]
          // bufferStars.pixels[i]     = noiseLevel * noise(nx, ny, nt);
          // bufferStars.pixels[i + 1] = noiseLevel * noise(nx+offset, ny+offset, nt);
          // bufferStars.pixels[i + 2] = noiseLevel * noise(nx-offset, ny-offset, nt);
          bufferStars.pixels[i + 3] = round(255/4 + random(255)/2)
        } else if (
          bufferGuide.pixels[i + 1] == 204
          && (probability) < 1 - (Math.abs(x-bufferGlitch.width/2) / portalWidth)
          && probability < 0.8
        ){
          // bufferStars.pixels[i]     = bufferCaveHsv.pixels[i]
          bufferStars.pixels[i]     = 255
          bufferStars.pixels[i + 1] = bufferCaveHsv.pixels[i + 1]
          bufferStars.pixels[i + 2] = bufferCaveHsv.pixels[i + 2]
          bufferStars.pixels[i + 3] = round(255/4 + random(255)/2)
        } else if (
          bufferGuide.pixels[i + 1] == 153
          && (probability) < 1 - (Math.abs(x-bufferGlitch.width/2) / portalWidth)
          && (probability) < 0.6
        ){
          // bufferStars.pixels[i]     = bufferCaveHsv.pixels[i]
          bufferStars.pixels[i]     = 255
          bufferStars.pixels[i + 1] = bufferCaveHsv.pixels[i + 1]
          bufferStars.pixels[i + 2] = bufferCaveHsv.pixels[i + 2]
          bufferStars.pixels[i + 3] = round(255/4 + random(255)/2)
        } else if (
          bufferGuide.pixels[i + 1] == 102
          && (probability) < 1 - (Math.abs(x-bufferGlitch.width/2) / portalWidth)
          && probability < 0.4
        ){
          // bufferStars.pixels[i]     = bufferCaveHsv.pixels[i]
          bufferStars.pixels[i]     = 255
          bufferStars.pixels[i + 1] = bufferCaveHsv.pixels[i + 1]
          bufferStars.pixels[i + 2] = bufferCaveHsv.pixels[i + 2]
          bufferStars.pixels[i + 3] = round(255/4 + random(255)/2)
        } else if (
          bufferGuide.pixels[i + 1] == 51
          && (probability) < 1 - (Math.abs(x-bufferGlitch.width/2) / portalWidth)
          && probability < 0.2
        ){
          // bufferStars.pixels[i]     = bufferCaveHsv.pixels[i]
          bufferStars.pixels[i]     = 255
          bufferStars.pixels[i + 1] = bufferCaveHsv.pixels[i + 1]
          bufferStars.pixels[i + 2] = bufferCaveHsv.pixels[i + 2]
          bufferStars.pixels[i + 3] = round(255/4 + random(255)/2)
        }
      }
    }
    if (staticIsVisible){
      bufferRandom.updatePixels()
      bufferGlitch.tint(colors.console.hi_green)
      bufferGlitch.image(bufferRandom, 0, 0, wImageMax, hImageMax)
      bufferGlitch.noTint()
    }
    if (starsAreVisible){
      bufferStars.updatePixels()
      bufferGlitch.image(bufferStars, 0, 0, wImageMax, hImageMax)
    }
    if (portalIsOpening){
      bufferStars.updatePixels()
      bufferGlitch.image(bufferStars, 0, 0, wImageMax, hImageMax)
    }
    if (portalIsActive){
      bufferStars.updatePixels()
      bufferGlitch.image(bufferStars, 0, 0, wImageMax, hImageMax)
    }
    layer2d.image(bufferGlitch, xMinImage, yMinImage)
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
        "Acquiring signal . . .",
        "",
        "Anomaly detected.",
        "",
        "WARNING",
        "High flux of exotic particles!",
        "",
        nonsense2,
        "",
        nonsense3+"Goodbye"+nonsense4,
        "",
      ],
      "x": 2*margin,
      "y": 0.6*h,
      "nFrames": endStatic2 - endIntro2,
      "charactersPerFrame": 1.5,
      "nFramesStartPause": 0,
      "nFramesCursorBlink": 15,
      "frameOffset": -endIntro2,
      "font":"Roboto Mono",
      "fontColor":colors.console.hi_green,
      "fontSize":20,
      "lineSize":25,
      "centered":false,
    })
  }

  if (debug){
    drawText({
      "lines": [
        "imageIsVisible: "+imageIsVisible,
        "staticIsVisible: "+staticIsVisible,
        "starsAreVisible: "+starsAreVisible,
        "portalIsOpening: "+portalIsOpening,
      ],
      "x": 0.25*w,
      "y": 0.85*h,
      "centered": false,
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
