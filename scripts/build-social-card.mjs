import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const width = 1200;
const height = 630;
let seed = 360;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x1_0000_0000;
};
const stars = Array.from({ length: 140 }, () => {
  const x = Math.round(random() * width);
  const y = Math.round(random() * height);
  const radius = (0.5 + random() * 1.5).toFixed(1);
  const opacity = (0.25 + random() * 0.7).toFixed(2);
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="#dce7ff" opacity="${opacity}"/>`;
}).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#03040a"/><stop offset="1" stop-color="#121b32"/></linearGradient><radialGradient id="glow"><stop stop-color="#334b7a" stop-opacity=".65"/><stop offset="1" stop-color="#10182a" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/><ellipse cx="850" cy="315" rx="410" ry="300" fill="url(#glow)"/>${stars}
<circle cx="850" cy="315" r="190" fill="none" stroke="#8ca3dd" stroke-opacity=".24" stroke-width="2"/><ellipse cx="850" cy="315" rx="190" ry="70" fill="none" stroke="#8ca3dd" stroke-opacity=".28" stroke-width="2" transform="rotate(-24 850 315)"/>
<path d="M650 360c90-52 190-54 290-6" fill="none" stroke="#c5d4ff" stroke-opacity=".75" stroke-width="3"/><circle cx="850" cy="315" r="5" fill="#fff"/><circle cx="650" cy="360" r="4" fill="#b8ccff"/><circle cx="940" cy="354" r="3" fill="#d9e4ff"/>
<text x="82" y="250" fill="#f5f7ff" font-family="Arial, sans-serif" font-size="72" font-weight="600">SkyScope 360</text>
<text x="86" y="315" fill="#c3cee6" font-family="Arial, sans-serif" font-size="30">Explore the sky for your location and time</text>
<path d="M86 368h124" stroke="#9fb5ef" stroke-width="4"/><text x="86" y="420" fill="#8998ba" font-family="Arial, sans-serif" font-size="20">A dark-sky approximation · No account required</text>
</svg>`;

await mkdir('public', { recursive: true });
await sharp(Buffer.from(svg)).png().toFile('public/social-card.png');
console.log(`Wrote public/social-card.png (${width}×${height}).`);
