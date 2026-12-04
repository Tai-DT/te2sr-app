'use client';

import React, { useId } from 'react';

export type IllustrationType =
  | 'Testing'
  | 'Publishing'
  | 'Promotion'
  | 'Analyzer'
  | 'Enterprise'
  | 'WebTesting'
  | 'WebDesign'
  | 'AppDevelopment'
  | 'AppSEO'
  | 'WebSEO'
  | 'PageManagement';

/**
 * Lightweight inline-SVG illustrations for service cards & pricing tiers.
 * Uses TE2SR 3B brand palette (#0A1F4E, #1E6BEB, #5A92F3, #0E1636) with unique gradient IDs.
 */
export const ServiceIllustration: React.FC<{ type: IllustrationType; className?: string }> = ({
  type,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const common = {
    viewBox: '0 0 320 160',
    className: `w-full h-auto ${className}`,
    xmlns: 'http://www.w3.org/2000/svg',
  } as const;

  if (type === 'Testing') {
    const gid = `tg-${uid}`;
    return (
      <svg {...common} role="img" aria-label="App testing illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#EEF4FE" />
            <stop offset="1" stopColor="#DCE8FD" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <rect x="118" y="26" width="84" height="112" rx="14" fill="#FFFFFF" stroke="#1E6BEB" strokeWidth="2" />
        <rect x="130" y="42" width="60" height="8" rx="4" fill="#B9D1FB" />
        <rect x="130" y="58" width="44" height="8" rx="4" fill="#DCE8FD" />
        <circle cx="160" cy="98" r="20" fill="#1E6BEB" />
        <path d="M151 98l6 6 12-13" stroke="#FFFFFF" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="66" cy="60" r="16" fill="#FFFFFF" stroke="#047857" strokeWidth="2" />
        <path d="M59 60l4.5 4.5 9-9.5" stroke="#047857" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="256" cy="104" r="16" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
        <path d="M256 97v9M256 110.5v.5" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'Publishing') {
    const gid = `pg-${uid}`;
    return (
      <svg {...common} role="img" aria-label="Store publishing illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#EEF4FE" />
            <stop offset="1" stopColor="#DCE8FD" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <path d="M160 30c14 12 22 30 22 52 0 14-8 24-22 30-14-6-22-16-22-30 0-22 8-40 22-52z" fill="#1E6BEB" />
        <circle cx="160" cy="78" r="9" fill="#FFFFFF" />
        <path d="M143 118l-10 16 20-6M177 118l10 16-20-6" fill="#5A92F3" />
        <g stroke="#1E6BEB" strokeWidth="2" opacity="0.5">
          <path d="M96 44l6-6M224 44l-6-6M104 96l-8 2M216 96l8 2" strokeLinecap="round" />
        </g>
        <rect x="44" y="120" width="52" height="24" rx="6" fill="#FFFFFF" stroke="#1E6BEB" strokeWidth="1.5" />
        <text x="70" y="136" fontSize="11" fontWeight="800" fill="#1557C7" textAnchor="middle">iOS</text>
        <rect x="224" y="120" width="52" height="24" rx="6" fill="#FFFFFF" stroke="#047857" strokeWidth="1.5" />
        <text x="250" y="136" fontSize="10" fontWeight="800" fill="#047857" textAnchor="middle">Play</text>
      </svg>
    );
  }

  if (type === 'Promotion') {
    const gid = `prg-${uid}`;
    return (
      <svg {...common} role="img" aria-label="App Store optimization illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFBEB" />
            <stop offset="1" stopColor="#FEF3C7" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        {[70, 112, 154, 196, 238].map((x, i) => (
          <path
            key={x}
            transform={`translate(${x},${i === 2 ? 44 : 58}) scale(${i === 2 ? 1.15 : 0.9})`}
            d="M14 0l4.3 8.7 9.7 1.4-7 6.8 1.7 9.6L14 22l-8.6 4.5L7 16.9 0 10.1l9.7-1.4z"
            fill="#D97706"
          />
        ))}
        <rect x="70" y="104" width="180" height="10" rx="5" fill="#D97706" opacity="0.25" />
        <rect x="70" y="104" width="150" height="10" rx="5" fill="#D97706" />
        <path d="M64 128l30-14 26 10 30-20 26 12 30-16" stroke="#1E6BEB" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (type === 'Enterprise') {
    const gid = `eg-${uid}`;
    return (
      <svg {...common} role="img" aria-label="Enterprise illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F1F5F9" />
            <stop offset="1" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <rect x="96" y="46" width="128" height="88" rx="10" fill="#FFFFFF" stroke="#0E1636" strokeWidth="2" />
        {[112, 140, 168, 196].map((x) =>
          [66, 90].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="14" height="14" rx="3" fill="#CBD5E1" />),
        )}
        <rect x="148" y="118" width="24" height="16" rx="3" fill="#1E6BEB" />
        <circle cx="160" cy="32" r="10" fill="#1E6BEB" />
        <path d="M156 32l3 3 6-6" stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (type === 'WebDesign') {
    const gid = `wd-${uid}`;
    return (
      <svg {...common} role="img" aria-label="Website design illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ECFDF5" />
            <stop offset="1" stopColor="#D1FAE5" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <rect x="62" y="26" width="196" height="108" rx="12" fill="#FFFFFF" stroke="#047857" strokeWidth="2" />
        <path d="M62 44h196" stroke="#047857" strokeWidth="2" />
        <circle cx="76" cy="35" r="3.5" fill="#B91C1C" />
        <circle cx="88" cy="35" r="3.5" fill="#D97706" />
        <circle cx="100" cy="35" r="3.5" fill="#047857" />
        <rect x="74" y="56" width="60" height="42" rx="6" fill="#047857" opacity="0.16" />
        <rect x="142" y="56" width="104" height="9" rx="4.5" fill="#A7F3D0" />
        <rect x="142" y="71" width="80" height="9" rx="4.5" fill="#D1FAE5" />
        <rect x="142" y="88" width="46" height="12" rx="6" fill="#047857" />
        <rect x="74" y="108" width="172" height="8" rx="4" fill="#ECFDF5" />
        <path d="M214 104l22 9-9 3.5-3.5 9z" fill="#0E1636" />
      </svg>
    );
  }

  if (type === 'WebTesting') {
    const gid = `wt-${uid}`;
    return (
      <svg {...common} role="img" aria-label="Website testing illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFBEB" />
            <stop offset="1" stopColor="#FDE68A" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <rect x="46" y="24" width="168" height="112" rx="12" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" />
        <path d="M46 42h168" stroke="#B45309" strokeWidth="2" />
        <circle cx="60" cy="33" r="3.5" fill="#B91C1C" />
        <circle cx="72" cy="33" r="3.5" fill="#D97706" />
        <circle cx="84" cy="33" r="3.5" fill="#047857" />
        <circle cx="66" cy="60" r="7" fill="#047857" />
        <path d="M62.5 60l2.5 2.5 4.5-5" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="80" y="56" width="112" height="8" rx="4" fill="#FDE68A" />
        <circle cx="66" cy="84" r="7" fill="#047857" />
        <path d="M62.5 84l2.5 2.5 4.5-5" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="80" y="80" width="88" height="8" rx="4" fill="#FDE68A" />
        <circle cx="66" cy="108" r="7" fill="#B91C1C" />
        <path d="M63.5 105.5l5 5M68.5 105.5l-5 5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <rect x="80" y="104" width="70" height="8" rx="4" fill="#FECACA" />
        <circle cx="238" cy="74" r="30" fill="#FFFFFF" stroke="#B45309" strokeWidth="4" />
        <path d="M259 96l16 16" stroke="#B45309" strokeWidth="6" strokeLinecap="round" />
        <path d="M238 60v18" stroke="#B91C1C" strokeWidth="5" strokeLinecap="round" />
        <circle cx="238" cy="88" r="3" fill="#B91C1C" />
      </svg>
    );
  }

  if (type === 'AppDevelopment') {
    const gid = `ad-${uid}`;
    return (
      <svg {...common} role="img" aria-label="Mobile app development illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#EEF4FE" />
            <stop offset="1" stopColor="#DCE8FD" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <rect x="126" y="22" width="68" height="116" rx="14" fill="#FFFFFF" stroke="#0A1F4E" strokeWidth="2" />
        <rect x="150" y="29" width="20" height="4" rx="2" fill="#B9D1FB" />
        <rect x="136" y="44" width="48" height="26" rx="6" fill="#1E6BEB" opacity="0.14" />
        <rect x="136" y="76" width="30" height="7" rx="3.5" fill="#DCE8FD" />
        <rect x="136" y="88" width="48" height="7" rx="3.5" fill="#EEF4FE" />
        <rect x="136" y="104" width="48" height="16" rx="8" fill="#1E6BEB" />
        <path d="M96 58l-18 22 18 22" stroke="#1E6BEB" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M224 58l18 22-18 22" stroke="#0A1F4E" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (type === 'AppSEO') {
    const gid = `asx-${uid}`;
    return (
      <svg {...common} role="img" aria-label="App Store optimization illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFBEB" />
            <stop offset="1" stopColor="#FEF3C7" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <rect x="52" y="34" width="150" height="26" rx="8" fill="#D97706" />
        <text x="64" y="52" fontFamily="Arial" fontSize="14" fontWeight="bold" fill="#FFFFFF">1</text>
        <rect x="80" y="41" width="80" height="12" rx="6" fill="#FFFFFF" opacity="0.85" />
        <rect x="52" y="68" width="150" height="24" rx="8" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.5" />
        <text x="64" y="85" fontFamily="Arial" fontSize="13" fontWeight="bold" fill="#B45309">2</text>
        <rect x="80" y="74" width="62" height="11" rx="5.5" fill="#FDE68A" />
        <rect x="52" y="100" width="150" height="24" rx="8" fill="#FFFFFF" stroke="#FCD34D" strokeWidth="1.5" />
        <text x="64" y="117" fontFamily="Arial" fontSize="13" fontWeight="bold" fill="#92400E">3</text>
        <rect x="80" y="106" width="48" height="11" rx="5.5" fill="#FEF3C7" />
        <path d="M232 112l0-46" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
        <path d="M218 80l14-16 14 16" stroke="#D97706" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="232" cy="126" r="5" fill="#D97706" />
      </svg>
    );
  }

  if (type === 'WebSEO') {
    const gid = `wsx-${uid}`;
    return (
      <svg {...common} role="img" aria-label="Website SEO illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#EEF4FE" />
            <stop offset="1" stopColor="#DCE8FD" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <rect x="60" y="28" width="200" height="28" rx="14" fill="#FFFFFF" stroke="#1557C7" strokeWidth="2" />
        <circle cx="80" cy="42" r="7" fill="none" stroke="#1557C7" strokeWidth="2.5" />
        <line x1="85" y1="47" x2="91" y2="53" stroke="#1557C7" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="100" y="37" width="96" height="10" rx="5" fill="#B9D1FB" />
        <rect x="60" y="68" width="200" height="30" rx="8" fill="#FFFFFF" stroke="#1557C7" strokeWidth="2" />
        <rect x="72" y="76" width="92" height="8" rx="4" fill="#1557C7" />
        <rect x="72" y="88" width="140" height="6" rx="3" fill="#DCE8FD" />
        <rect x="60" y="106" width="200" height="14" rx="6" fill="#FFFFFF" opacity="0.7" />
        <rect x="60" y="126" width="160" height="14" rx="6" fill="#FFFFFF" opacity="0.5" />
        <circle cx="256" cy="83" r="17" fill="#1E6BEB" />
        <text x="256" y="89" textAnchor="middle" fontFamily="Arial" fontSize="15" fontWeight="bold" fill="#FFFFFF">#1</text>
      </svg>
    );
  }

  if (type === 'PageManagement') {
    const gid = `pmx-${uid}`;
    return (
      <svg {...common} role="img" aria-label="Social page management illustration">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#EEF4FE" />
            <stop offset="1" stopColor="#DCE8FD" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
        <rect x="70" y="26" width="180" height="108" rx="12" fill="#FFFFFF" stroke="#0A1F4E" strokeWidth="2" />
        <circle cx="92" cy="48" r="11" fill="#1E6BEB" opacity="0.25" />
        <rect x="110" y="42" width="66" height="8" rx="4" fill="#B9D1FB" />
        <rect x="110" y="54" width="42" height="6" rx="3" fill="#DCE8FD" />
        <rect x="86" y="70" width="148" height="34" rx="8" fill="#1E6BEB" opacity="0.12" />
        <path d="M96 120c-6-5-11-8-11-13a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 5-5 8-11 13z" fill="#1E6BEB" />
        <path d="M132 108h26a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-14l-7 6v-6h-5a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="#5A92F3" opacity="0.85" />
        <path d="M196 110l18 8-18 8v-5h-12v-6h12z" fill="#0A1F4E" opacity="0.7" />
      </svg>
    );
  }

  const gid = `ag-${uid}`;
  return (
    <svg {...common} role="img" aria-label="AI design analyzer illustration">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EEF4FE" />
          <stop offset="1" stopColor="#DCE8FD" />
        </linearGradient>
      </defs>
      <rect width="320" height="160" rx="16" fill={`url(#${gid})`} />
      <rect x="92" y="30" width="136" height="100" rx="12" fill="#FFFFFF" stroke="#0A1F4E" strokeWidth="2" />
      <rect x="106" y="44" width="108" height="10" rx="5" fill="#B9D1FB" />
      <rect x="106" y="62" width="70" height="10" rx="5" fill="#DCE8FD" />
      <rect x="106" y="86" width="48" height="30" rx="6" fill="#1E6BEB" opacity="0.15" />
      <rect x="162" y="86" width="52" height="30" rx="6" fill="#1E6BEB" opacity="0.25" />
      <circle cx="214" cy="118" r="24" fill="#FFFFFF" stroke="#1E6BEB" strokeWidth="3" />
      <line x1="231" y1="135" x2="246" y2="150" stroke="#0A1F4E" strokeWidth="5" strokeLinecap="round" />
      <path d="M206 118l5 5 11-12" stroke="#1E6BEB" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
