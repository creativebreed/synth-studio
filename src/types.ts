export interface GenConfig {
  width: number;
  height: number;
  seed: number;
  particleCount: number;
  steps: number;
  stepLength: number;
  noiseScale: number;
  octaves: number;
  bg: string;
  lineColor: string;
  opacity: number;
  lineWidth: number;
  blendMode: string;
}

export const DEFAULT_CONFIG: GenConfig = {
  width: 1920,
  height: 1080,
  seed: 12345,
  particleCount: 5000,
  steps: 50,
  stepLength: 2,
  noiseScale: 0.005,
  octaves: 3,
  bg: '#1a1a1a',
  lineColor: '#00ffcc',
  opacity: 0.1,
  lineWidth: 1,
  blendMode: 'screen',
};
