const assetRoot = '/assets/gateways-20261210/';

export const gatewayImages = {
  H66: {
    src: `${assetRoot}h66-424.webp`,
    srcset: `${assetRoot}h66-424.webp 424w`,
    width: 424,
    height: 974,
  },
  H68: {
    src: `${assetRoot}h68-720.webp`,
    srcset: [320, 480, 640, 720]
      .map((width) => `${assetRoot}h68-${width}.webp ${width}w`)
      .join(', '),
    width: 720,
    height: 1652,
  },
} as const;

export type GatewayImageKey = keyof typeof gatewayImages;
