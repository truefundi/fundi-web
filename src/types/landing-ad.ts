export interface LandingAd {
  id: string;
  productId: number | null;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  status: 'Coming soon' | 'Live';
  callToAction: string;
  targetUrl: string;
  isActive: boolean;
}

export type LandingAdInput = Omit<LandingAd, 'id' | 'productId'>;
