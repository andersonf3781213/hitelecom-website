// All four product canvases retain the original transparent margins and ratio.
export const controllerImages = {
  'HD20-2000': { file: 'hd20-4021gd', width: 1280, height: 1280 },
  'HD20-4000': { file: 'hd20-4000-controller', width: 1280, height: 731 },
  HR10: { file: 'hr10-t2', width: 1280, height: 1280 },
  'HD20-1000': { file: 'hd20-1000', width: 1280, height: 2021 },
} as const;

export type ControllerImageKey = keyof typeof controllerImages;
export const controllerAssetRoot = '/assets/controllers-20261209/';

export function productSrcSet(file: string) {
  return [320, 480, 640, 960]
    .map((width) => `${controllerAssetRoot}${file}-${width}.webp ${width}w`)
    .join(', ');
}
