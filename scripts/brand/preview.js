// Bản xem thử để soi hình học 3B (App Aperture) trước khi xuất bộ asset.
const fs = require('fs');
const L = require('./lockups');

const st = L.stacked({});
const inl = L.inline({});
const sym = L.symbol({ size: 120 });
const dark = L.stacked({ onDark: true });
const symDark = L.symbol({ onDark: true, size: 120 });

const P = 40;
const W = Math.max(st.w, inl.w) + P * 2;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="760" viewBox="0 0 ${W} 760">
<defs>${st.defs}${inl.defs}${sym.defs}${dark.defs}${symDark.defs}</defs>
<rect width="${W}" height="760" fill="#FFFFFF"/>
<g transform="translate(${P} 24) scale(0.75)">${st.svg}</g>
<g transform="translate(${P + 320} 40)">${sym.svg}</g>
<rect x="0" y="270" width="${W}" height="240" fill="#0E1636"/>
<g transform="translate(${P} 295) scale(0.7)">${dark.svg}</g>
<g transform="translate(${P + 320} 325)">${symDark.svg}</g>
<g transform="translate(${P} 540) scale(0.8)">${inl.svg}</g>
<g transform="translate(${P} 660) scale(0.32)">${inl.svg}</g>
<g transform="translate(${P + 160} 668) scale(0.22)">${inl.svg}</g>
</svg>`;
fs.writeFileSync(process.argv[2] || '/tmp/preview.svg', svg);
console.log('ok', Math.round(W));
