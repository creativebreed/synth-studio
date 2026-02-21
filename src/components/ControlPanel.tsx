import React from 'react';
import { GenConfig, DEFAULT_CONFIG } from '../types';

interface ControlPanelProps {
  config: GenConfig;
  onChange: (newConfig: GenConfig) => void;
  onGenerate: () => void;
  onCancel: () => void;
  isGenerating: boolean;
  progress: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  config,
  onChange,
  onGenerate,
  onCancel,
  isGenerating,
  progress,
}) => {
  const handleChange = (key: keyof GenConfig, value: any) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className="w-80 bg-zinc-900 text-zinc-300 p-6 flex flex-col gap-6 h-full overflow-y-auto border-r border-zinc-800 shadow-xl z-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-white tracking-tight">Generative Art</h1>
        <p className="text-xs text-zinc-500 font-mono">PARTICLE SYSTEM v1.0</p>
      </div>

      <div className="space-y-4">
        {/* Dimensions */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500">Width</label>
            <input
              type="number"
              value={config.width}
              onChange={(e) => handleChange('width', Number(e.target.value))}
              className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500">Height</label>
            <input
              type="number"
              value={config.height}
              onChange={(e) => handleChange('height', Number(e.target.value))}
              className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Seed */}
        <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500">Seed</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={config.seed}
              onChange={(e) => handleChange('seed', Number(e.target.value))}
              className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm flex-1 focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={() => handleChange('seed', Math.floor(Math.random() * 100000))}
              className="bg-zinc-700 hover:bg-zinc-600 px-3 rounded text-xs"
            >
              Rand
            </button>
          </div>
        </div>

        {/* Particle Count */}
        <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500 flex justify-between">
            <span>Particles</span>
            <span className="font-mono text-zinc-400">{config.particleCount}</span>
          </label>
          <input
            type="range"
            min="100"
            max="20000"
            step="100"
            value={config.particleCount}
            onChange={(e) => handleChange('particleCount', Number(e.target.value))}
            className="accent-indigo-500"
          />
        </div>

        {/* Steps */}
        <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500 flex justify-between">
            <span>Steps</span>
            <span className="font-mono text-zinc-400">{config.steps}</span>
          </label>
          <input
            type="range"
            min="10"
            max="500"
            value={config.steps}
            onChange={(e) => handleChange('steps', Number(e.target.value))}
            className="accent-indigo-500"
          />
        </div>

        {/* Step Length */}
        <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500 flex justify-between">
            <span>Step Length</span>
            <span className="font-mono text-zinc-400">{config.stepLength}</span>
          </label>
          <input
            type="range"
            min="0.1"
            max="20"
            step="0.1"
            value={config.stepLength}
            onChange={(e) => handleChange('stepLength', Number(e.target.value))}
            className="accent-indigo-500"
          />
        </div>

        {/* Noise Scale */}
        <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500 flex justify-between">
            <span>Noise Scale</span>
            <span className="font-mono text-zinc-400">{config.noiseScale}</span>
          </label>
          <input
            type="range"
            min="0.0001"
            max="0.05"
            step="0.0001"
            value={config.noiseScale}
            onChange={(e) => handleChange('noiseScale', Number(e.target.value))}
            className="accent-indigo-500"
          />
        </div>

         {/* Octaves */}
         <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500 flex justify-between">
            <span>Octaves</span>
            <span className="font-mono text-zinc-400">{config.octaves}</span>
          </label>
          <input
            type="range"
            min="1"
            max="8"
            step="1"
            value={config.octaves}
            onChange={(e) => handleChange('octaves', Number(e.target.value))}
            className="accent-indigo-500"
          />
        </div>

        {/* Colors */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500">Background</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.bg}
                onChange={(e) => handleChange('bg', e.target.value)}
                className="h-8 w-8 bg-transparent border-none cursor-pointer"
              />
              <span className="text-xs font-mono">{config.bg}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500">Line Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.lineColor}
                onChange={(e) => handleChange('lineColor', e.target.value)}
                className="h-8 w-8 bg-transparent border-none cursor-pointer"
              />
              <span className="text-xs font-mono">{config.lineColor}</span>
            </div>
          </div>
        </div>

        {/* Opacity */}
        <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500 flex justify-between">
            <span>Opacity</span>
            <span className="font-mono text-zinc-400">{config.opacity}</span>
          </label>
          <input
            type="range"
            min="0.01"
            max="1"
            step="0.01"
            value={config.opacity}
            onChange={(e) => handleChange('opacity', Number(e.target.value))}
            className="accent-indigo-500"
          />
        </div>

        {/* Line Width */}
        <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500 flex justify-between">
            <span>Line Width</span>
            <span className="font-mono text-zinc-400">{config.lineWidth}</span>
          </label>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={config.lineWidth}
            onChange={(e) => handleChange('lineWidth', Number(e.target.value))}
            className="accent-indigo-500"
          />
        </div>

        {/* Blend Mode */}
        <div className="flex flex-col gap-1">
          <label className="text-xs uppercase tracking-wider font-semibold text-zinc-500">Blend Mode</label>
          <select
            value={config.blendMode}
            onChange={(e) => handleChange('blendMode', e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="source-over">Normal</option>
            <option value="lighter">Lighter (Add)</option>
            <option value="screen">Screen</option>
            <option value="overlay">Overlay</option>
            <option value="multiply">Multiply</option>
            <option value="difference">Difference</option>
          </select>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-zinc-800 flex flex-col gap-3">
        <button
          onClick={() => onChange(DEFAULT_CONFIG)}
          className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 py-2 rounded text-sm font-medium transition-colors border border-zinc-700"
        >
          Reset to Defaults
        </button>

        {isGenerating ? (
          <button
            onClick={onCancel}
            className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 py-3 rounded font-semibold tracking-wide transition-colors"
          >
            CANCEL
          </button>
        ) : (
          <button
            onClick={onGenerate}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded font-semibold tracking-wide transition-colors shadow-lg shadow-indigo-900/20"
          >
            GENERATE
          </button>
        )}
        
        {isGenerating && (
          <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-indigo-500 h-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
