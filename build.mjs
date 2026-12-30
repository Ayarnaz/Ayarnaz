// Draws the static Blueprint banner (assets/header.svg). Run: node build.mjs
// The stats card is drawn by scripts/stats.mjs (run daily by .github/workflows/profile.yml).
import fs from "node:fs";
const BG = "#0F3B91", LINE = "#9FC0FF", INK = "#EAF1FF", SOFT = "#CFE0FF", HI = "#FFD24A";
const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif", MONO = "SFMono-Regular,Consolas,'Liberation Mono',Menlo,monospace";
const W = 1200, H = 300;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hi, I'm Ayarnaz. Software engineer.">
<style>.m{font-family:${MONO};letter-spacing:.1em}.s{font-family:${SANS};font-weight:700}
.draw{stroke-dasharray:1;stroke-dashoffset:1;animation:d 1.3s cubic-bezier(.6,0,.3,1) forwards}.f{opacity:0;animation:f .6s ease-out forwards}
@keyframes d{to{stroke-dashoffset:0}}@keyframes f{to{opacity:1}}
@media (prefers-reduced-motion:reduce){.draw{animation:none;stroke-dashoffset:0}.f{animation:none;opacity:1}}</style>
<defs><pattern id="a" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${LINE}" stroke-opacity=".09"/></pattern>
<pattern id="b" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="${LINE}" stroke-opacity=".2"/></pattern></defs>
<rect width="${W}" height="${H}" rx="12" fill="${BG}"/><rect width="${W}" height="${H}" rx="12" fill="url(#a)"/><rect width="${W}" height="${H}" rx="12" fill="url(#b)"/>
<rect class="draw" pathLength="1" x="16" y="16" width="${W - 32}" height="${H - 32}" fill="none" stroke="${LINE}" stroke-width="1.5"/>
<g fill="none" stroke="${LINE}" stroke-width="1.2" stroke-dasharray="10 6 2 6" opacity=".55"><path class="f" d="M900 40V260M780 150H1150" style="animation-delay:.5s"/></g>
<circle class="f" cx="900" cy="150" r="78" fill="none" stroke="${LINE}" stroke-width="1.5" stroke-dasharray="5 6" style="animation-delay:.6s"/>
<circle class="draw" pathLength="1" cx="900" cy="150" r="46" fill="none" stroke="${INK}" stroke-width="3" style="animation-delay:.7s"/>
<text class="m f" x="900" y="156" text-anchor="middle" font-size="16" fill="${INK}" style="animation-delay:1s">&lt;/&gt;</text>
<g class="f" style="animation-delay:1.1s"><path d="M954 98H1052M954 90V106M1052 90V106" stroke="${HI}" stroke-width="2.5" fill="none"/><text class="m" x="1003" y="84" text-anchor="middle" font-size="12" fill="${HI}">FULL STACK</text></g>
<text class="m f" x="58" y="78" font-size="14" fill="${SOFT}" style="animation-delay:.3s">AYARNAZ · SOFTWARE ENGINEER · KANDY, LK</text>
<text class="s f" x="54" y="160" font-size="66" fill="${INK}" textLength="330" lengthAdjust="spacingAndGlyphs" style="animation-delay:.4s">Hi, I'm</text>
<rect class="f" x="400" y="104" width="320" height="72" fill="${HI}" style="animation-delay:.7s"/>
<text class="s f" x="412" y="160" font-size="66" fill="${BG}" textLength="296" lengthAdjust="spacingAndGlyphs" style="animation-delay:.7s">Ayarnaz</text>
<text class="f" x="58" y="222" font-family="${SANS}" font-size="21" fill="${SOFT}" style="animation-delay:.9s">I build full-stack web systems and cross-platform apps,</text>
<text class="f" x="58" y="252" font-family="${SANS}" font-size="21" fill="${SOFT}" style="animation-delay:.9s">from secure Java backends to React and Flutter front ends.</text>
</svg>\n`;
fs.writeFileSync("assets/header.svg", svg);
console.log("wrote assets/header.svg");
