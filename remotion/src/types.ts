export type CurrencyPair = {
  usd: number;
  vnd: number;
};

export type LivePricing = {
  playBasic: CurrencyPair;
  playStandard: CurrencyPair;
  playFull: CurrencyPair;
  iosGuide: CurrencyPair;
  iosFull: CurrencyPair;
  combo: CurrencyPair;
  comboPro: CurrencyPair;
  mktLaunch: CurrencyPair;
  mktGrowth: CurrencyPair;
  mktAds: CurrencyPair;
};

export type VideoVariant =
  | 'proof-vi'
  | 'clock-en'
  | 'explainer-en'
  | 'marketing-vi'
  | 'marketing-en'
  | 'zalo-case-vi';

export type SceneKind =
  | 'hook_trap'
  | 'proof_devices'
  | 'proof_logs'
  | 'marketing_hook'
  | 'marketing_aso'
  | 'marketing_seeding'
  | 'pricing_endcard';

export type SceneSpec = {
  badge: string;
  tone: 'warning' | 'primary' | 'success';
  title: string;
  subtitle: string;
  kind: SceneKind;
  proofImage?: string;
  proofAlt?: string;
  bullets?: string[];
  metrics?: { label: string; value: string; accent?: string }[];
  pricingCards?: { name: string; sub: string; price: string; featured?: boolean }[];
  ctaText?: string;
  footerNote: string;
};

export type ShotCompositionProps = {
  variant: VideoVariant;
  sceneIndex: number;
  totalScenes: number;
  durationFrames: number;
  pricing: LivePricing;
};
