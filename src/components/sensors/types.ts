export interface SensorHeroImage {
  src: string;
  srcset?: string;
  width?: number;
  height?: number;
}

export interface SensorHeroProduct {
  title: string;
  href: string;
  alt?: string;
  image: SensorHeroImage;
}
