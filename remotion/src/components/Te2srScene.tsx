import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BrandMark } from './BrandMark';
import { buildScenes } from '../scenes';
import { SceneSpec, ShotCompositionProps } from '../types';

const TONE_MAP = {
  warning: { bg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(245, 158, 11, 0.48)', text: '#FCD34D' },
  primary: { bg: 'rgba(30, 107, 235, 0.24)', border: 'rgba(90, 146, 243, 0.50)', text: '#93C5FD' },
  success: { bg: 'rgba(16, 185, 129, 0.18)', border: 'rgba(52, 211, 153, 0.45)', text: '#6EE7B7' },
};

const CheckIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="11" fill="rgba(16,185,129,0.22)" stroke="#34D399" strokeWidth="1.8" />
    <path d="M7.5 12.2L10.6 15.2L16.8 9" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FunnelCard: React.FC<{ scene: SceneSpec; frame: number; fps: number; vertical: boolean; vi: boolean }> = ({
  scene,
  frame,
  fps,
  vertical,
  vi,
}) => {
  const steps =
    scene.kind === 'marketing_aso'
      ? [
          { label: vi ? '30+ Từ khoá ASO & Đối thủ' : '30+ ASO Keywords & Audit', pct: 0.94, col: '#3B82F6' },
          { label: vi ? '6 Ảnh Store & Mô tả Việt–Anh' : '6 Store Screenshots & Copy', pct: 0.88, col: '#6366F1' },
          { label: vi ? 'Video Remotion + OpenMontage' : 'Remotion + OpenMontage Video', pct: 0.96, col: '#10B981' },
          { label: vi ? 'Bản địa hoá 4 ngôn ngữ + LP' : '4-Language ASO + Landing Page', pct: 0.82, col: '#0EA5E9' },
        ]
      : [
          { label: vi ? 'Product Hunt, Reddit & Nhóm Dev' : 'Product Hunt, Reddit & Dev Groups', pct: 0.86, col: '#38BDF8' },
          { label: 'Google App & Apple Search Ads', pct: 0.92, col: '#3B82F6' },
          { label: 'Firebase / SKAdNetwork Tracking', pct: 0.89, col: '#818CF8' },
          { label: vi ? '100% Đúng Chính Sách (0 Bot)' : '100% Policy Safe (Zero Bots)', pct: 1.0, col: '#34D399' },
        ];

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 26,
        padding: vertical ? '28px 30px' : '30px 32px',
        background: 'rgba(13, 24, 58, 0.84)',
        border: '1px solid rgba(90, 146, 243, 0.34)',
        boxShadow: '0 26px 70px rgba(3, 8, 28, 0.6)',
        display: 'flex',
        flexDirection: 'column',
        gap: vertical ? 22 : 20,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 19, fontWeight: 700, letterSpacing: '0.08em', color: '#93C5FD', textTransform: 'uppercase' }}>
          TE2SR Growth Pipeline
        </span>
        <span
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: '#6EE7B7',
            padding: '6px 14px',
            borderRadius: 999,
            background: 'rgba(16,185,129,0.16)',
            border: '1px solid rgba(52,211,153,0.4)',
          }}
        >
          STORE POLICY SAFE
        </span>
      </div>
      {steps.map((st, idx) => {
        const prog = spring({
          frame: frame - (idx * 7 + 4),
          fps,
          config: { damping: 16, stiffness: 120 },
        });
        return (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: vertical ? 23 : 20, fontWeight: 600, color: '#F1F5F9' }}>
              <span>{st.label}</span>
              <span style={{ color: '#93C5FD' }}>{Math.round(st.pct * 100 * prog)}%</span>
            </div>
            <div style={{ height: 14, borderRadius: 999, background: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${st.pct * 100 * prog}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${st.col}, #93C5FD)`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Te2srScene: React.FC<ShotCompositionProps> = ({
  variant,
  sceneIndex,
  totalScenes,
  pricing,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const vertical = height > width;
  const scenes = buildScenes(variant, pricing);
  const scene = scenes[Math.min(sceneIndex, scenes.length - 1)];
  const tone = TONE_MAP[scene.tone];

  const headerEnter = spring({ frame, fps, config: { damping: 18 } });
  const titleEnter = spring({ frame: frame - 4, fps, config: { damping: 16 } });
  const cardEnter = spring({ frame: frame - 10, fps, config: { damping: 15, mass: 0.9 } });
  const sheenX = interpolate(frame, [15, 75], [-300, 1200], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const gridDrift = interpolate(frame, [0, 300], [0, 64]);

  const cardTransform = `translateY(${interpolate(cardEnter, [0, 1], [34, 0])}px) scale(${interpolate(cardEnter, [0, 1], [0.95, 1])})`;

  const renderVisual = () => {
    if (scene.kind === 'pricing_endcard' && scene.pricingCards) {
      const cols = vertical
        ? scene.pricingCards.length === 3
          ? '1fr'
          : '1fr 1fr'
        : scene.pricingCards.length === 3
          ? 'repeat(3, 1fr)'
          : 'repeat(2, 1fr)';

      return (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: vertical ? 24 : 26, alignItems: 'center' }}>
          <div style={{ display: 'grid', gridTemplateColumns: cols, gap: vertical ? 18 : 22, width: '100%' }}>
            {scene.pricingCards.map((c, idx) => {
              const pop = spring({ frame: frame - (10 + idx * 6), fps, config: { damping: 14 } });
              return (
                <div
                  key={idx}
                  style={{
                    opacity: pop,
                    transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px)`,
                    padding: vertical ? '24px 22px' : '26px 28px',
                    borderRadius: 24,
                    background: c.featured
                      ? 'linear-gradient(135deg, rgba(30,107,235,0.42), rgba(14,29,72,0.92))'
                      : 'rgba(13, 24, 58, 0.78)',
                    border: c.featured ? '2px solid #60A5FA' : '1px solid rgba(90, 146, 243, 0.34)',
                    boxShadow: c.featured ? '0 18px 46px rgba(30,107,235,0.36)' : '0 12px 32px rgba(3,8,28,0.45)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: vertical ? 22 : 22, fontWeight: 700, color: '#93C5FD' }}>{c.name}</span>
                  <span style={{ fontSize: vertical ? 31 : 34, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.15 }}>{c.price}</span>
                  <span style={{ fontSize: vertical ? 18 : 18, color: '#CBD5E1', lineHeight: 1.35 }}>{c.sub}</span>
                </div>
              );
            })}
          </div>
          {scene.ctaText && (
            <div
              style={{
                opacity: cardEnter,
                padding: vertical ? '20px 42px' : '18px 46px',
                borderRadius: 999,
                background: 'linear-gradient(135deg, #3B7FF0 0%, #1E6BEB 100%)',
                fontSize: vertical ? 28 : 28,
                fontWeight: 800,
                color: '#FFFFFF',
                boxShadow: '0 18px 44px rgba(30, 107, 235, 0.45)',
              }}
            >
              {scene.ctaText}
            </div>
          )}
        </div>
      );
    }

    if (scene.kind === 'marketing_aso' || scene.kind === 'marketing_seeding') {
      return (
        <div style={{ width: '100%', opacity: cardEnter, transform: cardTransform }}>
          <FunnelCard scene={scene} frame={frame} fps={fps} vertical={vertical} vi={variant.endsWith('-vi')} />
        </div>
      );
    }

    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 18, opacity: cardEnter, transform: cardTransform }}>
        {scene.metrics && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {scene.metrics.map((m, idx) => (
              <div
                key={idx}
                style={{
                  padding: '18px 22px',
                  borderRadius: 20,
                  background: 'rgba(13, 24, 58, 0.84)',
                  border: '1px solid rgba(90, 146, 243, 0.32)',
                }}
              >
                <div style={{ fontSize: 18, color: '#CBD5E1', fontWeight: 600, marginBottom: 4 }}>{m.label}</div>
                <div style={{ fontSize: vertical ? 28 : 27, fontWeight: 800, color: m.accent || '#FFFFFF' }}>{m.value}</div>
              </div>
            ))}
          </div>
        )}
        {scene.proofImage && (
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: vertical ? (scene.metrics ? 450 : 540) : 450,
              padding: 14,
              borderRadius: 26,
              background: 'linear-gradient(165deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03))',
              border: '1px solid rgba(255,255,255,0.2)',
              boxShadow: '0 28px 70px rgba(3,8,28,0.68)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Img
              src={staticFile(scene.proofImage)}
              alt={scene.proofAlt || scene.title}
              style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 16, background: '#07122E' }}
            />
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: sheenX,
                width: 140,
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)',
                transform: 'skewX(-18deg)',
                pointerEvents: 'none',
              }}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 84% 14%, rgba(30, 107, 235, 0.28) 0%, rgba(30, 107, 235, 0) 56%), linear-gradient(145deg, #071436 0%, #0D183B 55%, #060D24 100%)',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif',
        color: '#FFFFFF',
      }}
    >
      {/* Subtle animated 3B precision grid */}
      <div
        style={{
          position: 'absolute',
          inset: -64,
          backgroundImage:
            'linear-gradient(to right, rgba(90,146,243,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(90,146,243,0.065) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          transform: `translate(${gridDrift % 64}px, ${(gridDrift * 0.5) % 64}px)`,
        }}
      />

      {/* Top stage keeps OpenMontage bottom caption zone (y 70%-86% on 9:16, y 78%-92% on 16:9) completely unobstructed */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          padding: vertical ? '68px 54px 52px' : '44px 72px 36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            opacity: headerEnter,
            transform: `translateY(${interpolate(headerEnter, [0, 1], [-18, 0])}px)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: vertical ? '16px 24px' : '14px 26px',
            borderRadius: 20,
            background: 'rgba(10, 20, 48, 0.78)',
            border: '1px solid rgba(90, 146, 243, 0.28)',
          }}
        >
          <BrandMark size={vertical ? 44 : 42} />
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#93C5FD',
              background: 'rgba(30, 107, 235, 0.24)',
              border: '1px solid rgba(90, 146, 243, 0.38)',
              padding: '8px 18px',
              borderRadius: 999,
            }}
          >
            0{sceneIndex + 1} / 0{totalScenes}
          </div>
        </div>

        {/* Main Content Zone (kept cleanly above OpenMontage subtitle anchor) */}
        {vertical ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              paddingTop: 28,
              paddingBottom: 380, // clean dark reserve for OpenMontage 0.74 caption band
              gap: 20,
            }}
          >
            <div style={{ opacity: titleEnter, transform: `translateY(${interpolate(titleEnter, [0, 1], [20, 0])}px)` }}>
              <div
                style={{
                  display: 'inline-block',
                  padding: '8px 18px',
                  borderRadius: 999,
                  background: tone.bg,
                  border: `1px solid ${tone.border}`,
                  color: tone.text,
                  fontSize: 22,
                  fontWeight: 700,
                  marginBottom: 14,
                }}
              >
                {scene.badge}
              </div>
              <h1 style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em', marginBottom: 14 }}>
                {scene.title}
              </h1>
              <p style={{ fontSize: 27, lineHeight: 1.4, color: '#CBD5E1', marginBottom: 6 }}>{scene.subtitle}</p>
            </div>

            {renderVisual()}

            {scene.bullets && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 4 }}>
                {scene.bullets.map((b, i) => {
                  const bPop = spring({ frame: frame - (16 + i * 6), fps, config: { damping: 16 } });
                  return (
                    <div
                      key={i}
                      style={{
                        opacity: bPop,
                        transform: `translateX(${interpolate(bPop, [0, 1], [-16, 0])}px)`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        fontSize: 24,
                        fontWeight: 500,
                        color: '#E2E8F0',
                        lineHeight: 1.35,
                      }}
                    >
                      <CheckIcon />
                      <span>{b}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: scene.kind === 'pricing_endcard' ? '1fr' : '1.05fr 0.95fr',
              gap: 44,
              alignItems: 'center',
              paddingBottom: 185, // clean reserve for OpenMontage 0.82 caption band
            }}
          >
            {scene.kind === 'pricing_endcard' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center', textAlign: 'center' }}>
                <div style={{ opacity: titleEnter }}>
                  <div
                    style={{
                      display: 'inline-block',
                      padding: '8px 18px',
                      borderRadius: 999,
                      background: tone.bg,
                      border: `1px solid ${tone.border}`,
                      color: tone.text,
                      fontSize: 20,
                      fontWeight: 700,
                      marginBottom: 12,
                    }}
                  >
                    {scene.badge}
                  </div>
                  <h1 style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1, marginBottom: 10 }}>{scene.title}</h1>
                  <p style={{ fontSize: 24, color: '#CBD5E1' }}>{scene.subtitle}</p>
                </div>
                <div style={{ width: '100%', maxWidth: 1320 }}>{renderVisual()}</div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, opacity: titleEnter }}>
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      padding: '8px 18px',
                      borderRadius: 999,
                      background: tone.bg,
                      border: `1px solid ${tone.border}`,
                      color: tone.text,
                      fontSize: 20,
                      fontWeight: 700,
                    }}
                  >
                    {scene.badge}
                  </div>
                  <h1 style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{scene.title}</h1>
                  <p style={{ fontSize: 25, lineHeight: 1.4, color: '#CBD5E1' }}>{scene.subtitle}</p>
                  {scene.bullets && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 6 }}>
                      {scene.bullets.map((b, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: '#E2E8F0' }}>
                          <CheckIcon />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>{renderVisual()}</div>
              </>
            )}
          </div>
        )}

        {/* Footer strip at extreme bottom below subtitle safe band */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 14,
            borderTop: '1px solid rgba(148, 163, 184, 0.22)',
            fontSize: vertical ? 21 : 19,
            fontWeight: 700,
            color: '#93C5FD',
          }}
        >
          <span>TE2SR.COM</span>
          <span>{scene.footerNote}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
