export type ViewMode = 'standard' | '3d';

let cached: boolean | undefined;

/** 減少動態、記憶體太小或沒有硬體加速的裝置，留在一般版 */
export function supports3D(): boolean {
  if (cached !== undefined) return cached;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || (memory !== undefined && memory < 3)) {
    return (cached = false);
  }
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    cached = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
