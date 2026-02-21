// @ts-nocheck
/* eslint-disable no-restricted-globals */

function mulberry32(a: number) {
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

function hexToRgba(hex: string, opacity: number) {
  hex = hex.replace('#', '');
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

let isCancelled = false;

self.onmessage = async (e) => {
  const { type, payload } = e.data;
  if (type === 'CANCEL') {
    isCancelled = true;
  }
  if (type === 'RENDER') {
    isCancelled = false;
    await render(payload);
  }
};

const yieldToEventLoop = () => new Promise(resolve => setTimeout(resolve, 0));

async function render(config: any) {
  const { 
    width, height, seed, particleCount, steps, stepLength, 
    noiseScale, octaves, bg, lineColor, opacity, lineWidth, blendMode 
  } = config;

  // Create offscreen canvas
  const offscreen = new OffscreenCanvas(width, height);
  const ctx = offscreen.getContext('2d', { alpha: false });
  
  // Create copy canvas for double buffering
  const copyCanvas = new OffscreenCanvas(width, height);
  const copyCtx = copyCanvas.getContext('2d', { alpha: false });

  if (!ctx || !copyCtx) return;

  // Pre-fill Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  
  // Setup Visual Configuration
  ctx.lineWidth = lineWidth;
  ctx.globalCompositeOperation = blendMode;
  ctx.strokeStyle = hexToRgba(lineColor, opacity);

  const rand = mulberry32(seed);

  let lastUpdate = performance.now();
  const updateInterval = 100; // Update rate in MS
  
  ctx.beginPath();
  let pathsInBatch = 0;
  
  for (let i = 0; i < particleCount; i++) {
    if (isCancelled) {
      break;
    }

    let x = rand() * width;
    let y = rand() * height;

    ctx.moveTo(x, y);

    for (let s = 0; s < steps; s++) {
      let angle = 0;
      let freq = noiseScale;
      let amp = 1;
      let maxAmp = 0;
      for (let o = 0; o < octaves; o++) {
        const nx = x * freq;
        const ny = y * freq;
        // Asymmetric swirly trig-based noise
        const n = Math.sin(nx + seed) * Math.cos(ny - seed) + Math.sin((nx - ny) * 0.5 + seed);
        angle += n * amp;
        maxAmp += amp;
        amp *= 0.5;
        freq *= 2.0;
      }
      // Normalize angle
      if (maxAmp > 0) {
          angle = (angle / maxAmp) * Math.PI * 2;
      }
      
      x += Math.cos(angle) * stepLength;
      y += Math.sin(angle) * stepLength;
      ctx.lineTo(x, y);
    }
    
    pathsInBatch++;

    // Stroke in constrained batches to balance heavy CPU loops & maintain offscreen canvas memory speed.
    if (pathsInBatch >= 1000 || i === particleCount - 1) {
      ctx.stroke();
      ctx.beginPath();
      pathsInBatch = 0;
      
      const now = performance.now();
      // Update UI periodically or on last frame
      if (now - lastUpdate > updateInterval || i === particleCount - 1) {
        // Double-buffer to a copy so transferring the bitmap doesn't annihilate our context accumulation cache.
        copyCtx.drawImage(offscreen, 0, 0);
        
        // Transfer control of the bitmap to the main thread
        const bitmap = copyCanvas.transferToImageBitmap();
        const progress = Math.round((i / Math.max(1, particleCount - 1)) * 100);
        
        // Send progress and bitmap
        // @ts-ignore
        self.postMessage({ type: 'PROGRESS', bitmap, progress }, [bitmap]);
        
        lastUpdate = now;
        await yieldToEventLoop(); // Allow messages back from UI (like 'CANCEL')
      }
    }
  }

  if (!isCancelled) {
     self.postMessage({ type: 'DONE', progress: 100 });
  }
}
