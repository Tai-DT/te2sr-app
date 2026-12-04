import React from 'react';
import { CalculateMetadataFunction, Composition } from 'remotion';
import { Te2srScene } from './components/Te2srScene';
import { ShotCompositionProps } from './types';

const DEFAULT_PRICING = {
  playBasic: { usd: 15, vnd: 300_000 },
  playStandard: { usd: 25, vnd: 590_000 },
  playFull: { usd: 39, vnd: 990_000 },
  iosGuide: { usd: 35, vnd: 790_000 },
  iosFull: { usd: 89, vnd: 1_990_000 },
  combo: { usd: 99, vnd: 2_290_000 },
  comboPro: { usd: 115, vnd: 2_590_000 },
  mktLaunch: { usd: 45, vnd: 990_000 },
  mktGrowth: { usd: 89, vnd: 1_990_000 },
  mktAds: { usd: 149, vnd: 3_490_000 },
};

const calcMeta: CalculateMetadataFunction<ShotCompositionProps> = ({ props }) => ({
  durationInFrames: Math.max(90, props.durationFrames || 240),
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Te2srShot9x16"
        component={Te2srScene}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calcMeta}
        defaultProps={{
          variant: 'proof-vi',
          sceneIndex: 0,
          totalScenes: 4,
          durationFrames: 240,
          pricing: DEFAULT_PRICING,
        }}
      />
      <Composition
        id="Te2srShot16x9"
        component={Te2srScene}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
        calculateMetadata={calcMeta}
        defaultProps={{
          variant: 'explainer-en',
          sceneIndex: 0,
          totalScenes: 4,
          durationFrames: 240,
          pricing: DEFAULT_PRICING,
        }}
      />
    </>
  );
};
