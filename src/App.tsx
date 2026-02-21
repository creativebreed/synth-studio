/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { GenConfig, DEFAULT_CONFIG } from './types';
import { Download, RefreshCw } from 'lucide-react';

export default function App() {
  const [config, setConfig] = useState<GenConfig>(DEFAULT_CONFIG);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [worker, setWorker] = useState<Worker | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [hasGenerated, setHasGenerated] = useState(false);

  // Initialize worker
  useEffect(() => {
    const newWorker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    
    newWorker.onmessage = (e) => {
      const { type, bitmap, progress: p } = e.data;
      
      if (type === 'PROGRESS' || type === 'DONE') {
        setProgress(p);
        
        if (bitmap && canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
            // We need to ensure the canvas size matches the bitmap
            if (canvasRef.current.width !== bitmap.width || canvasRef.current.height !== bitmap.height) {
              canvasRef.current.width = bitmap.width;
              canvasRef.current.height = bitmap.height;
            }
            ctx.drawImage(bitmap, 0, 0);
            bitmap.close(); // Important to avoid memory leaks
            setHasGenerated(true);
          }
        }
      }
      
      if (type === 'DONE') {
        setIsGenerating(false);
      }
    };

    setWorker(newWorker);

    return () => {
      newWorker.terminate();
    };
  }, []);

  const handleGenerate = useCallback(() => {
    if (!worker) return;
    
    setIsGenerating(true);
    setProgress(0);
    setHasGenerated(false); // Reset to show we are starting fresh, or keep true to show previous? 
    // Actually better to keep showing previous until new one starts appearing.
    // But let's clear the canvas if dimensions changed? 
    // The worker handles the new buffer.
    
    // Clear canvas
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.fillStyle = config.bg;
        ctx.fillRect(0, 0, config.width, config.height);
      }
    }

    worker.postMessage({ type: 'RENDER', payload: config });
  }, [worker, config]);

  // Auto-generate once worker is ready
  useEffect(() => {
    if (worker && !hasGenerated && !isGenerating) {
        // Small timeout to ensure worker is fully instantiated? Not strictly needed with onmessage set.
        // But let's just call it.
        handleGenerate();
    }
  }, [worker, handleGenerate, hasGenerated, isGenerating]);


  const handleCancel = useCallback(() => {
    if (!worker) return;
    worker.postMessage({ type: 'CANCEL' });
    setIsGenerating(false);
  }, [worker]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `art-${config.seed}-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  // Auto-generate on initial load or when critical params change (optional, maybe just manual for now)
  // Let's stick to manual generate to avoid spamming the worker while sliding sliders
  
  // Fit canvas to screen logic
  const [scale, setScale] = useState(1);
  
  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      const padding = 40;
      const availableWidth = clientWidth - padding;
      const availableHeight = clientHeight - padding;
      
      const scaleX = availableWidth / config.width;
      const scaleY = availableHeight / config.height;
      
      setScale(Math.min(scaleX, scaleY, 1)); // Don't scale up, only down
    };

    window.addEventListener('resize', updateScale);
    updateScale();
    
    return () => window.removeEventListener('resize', updateScale);
  }, [config.width, config.height]);

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      <ControlPanel 
        config={config} 
        onChange={setConfig}
        onGenerate={handleGenerate}
        onCancel={handleCancel}
        isGenerating={isGenerating}
        progress={progress}
      />
      
      <main className="flex-1 relative flex flex-col">
        {/* Toolbar */}
        <div className="h-14 border-b border-zinc-800 bg-zinc-900/50 flex items-center justify-between px-6">
          <div className="text-sm text-zinc-500 font-mono">
            {config.width} x {config.height} px
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-sm font-medium transition-colors"
              title="Download Image"
            >
              <Download size={16} />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Canvas Area */}
        <div 
          ref={containerRef}
          className="flex-1 flex items-center justify-center bg-zinc-950 overflow-hidden relative p-4"
        >
          <div 
            style={{ 
              width: config.width, 
              height: config.height,
              transform: `scale(${scale})`,
              transformOrigin: 'center',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}
            className="relative transition-transform duration-200 ease-out"
          >
             <canvas
              ref={canvasRef}
              width={config.width}
              height={config.height}
              className="block bg-zinc-900"
            />
          </div>
          
          {/* Empty State / Placeholder */}
          {!isGenerating && !hasGenerated && (
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
               <div className="text-zinc-700 flex flex-col items-center gap-4">
                 <RefreshCw size={48} className="opacity-20" />
                 <p>Generating...</p>
               </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
}

