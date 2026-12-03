// Image registry: asset key -> file in /public/mila-knight-images.
// Intrinsic sizes are encoded in the file names (NN_WIDTHxHEIGHT.ext).

const FILES = {
  "balhareth-5-questions": "/mila-knight-images/02_431x575.webp",
  "balhareth-hip-fracture": "/mila-knight-images/03_619x784.webp",
  "balhareth-hip-or-back": "/mila-knight-images/04_431x575.webp",
  "balhareth-portrait": "/mila-knight-images/05_619x744.webp",
  "grain": "/mila-knight-images/01_200x200.png",
  "knight-photo": "/mila-knight-images/06_1467x2200.webp",
  "knight-piece": "/mila-knight-images/07_215x215.png",
  "logo-balhareth": "/mila-knight-images/08_354x87.png",
  "logo-dark": "/mila-knight-images/09_896x221.png",
  "logo-light": "/mila-knight-images/10_672x166.png",
  "logo-munifi": "/mila-knight-images/11_321x96.png",
  "logo-neuskin": "/mila-knight-images/12_367x91.png",
  "logo-qawam": "/mila-knight-images/13_278x110.png",
  "logo-saigh": "/mila-knight-images/14_150x192.png",
  "neuskin-glow": "/mila-knight-images/15_900x1125.webp",
  "neuskin-peel": "/mila-knight-images/16_900x1200.webp",
  "partners-health": "/mila-knight-images/17_1600x1318.webp",
  "pl-abukhater": "/mila-knight-images/18_296x160.png",
  "pl-alsalam": "/mila-knight-images/19_133x160.png",
  "pl-aster": "/mila-knight-images/20_314x92.png",
  "pl-balawi": "/mila-knight-images/21_318x146.png",
  "pl-balhareth": "/mila-knight-images/22_253x61.png",
  "pl-fsmc": "/mila-knight-images/23_219x160.png",
  "pl-habib": "/mila-knight-images/24_168x160.png",
  "pl-hammadi": "/mila-knight-images/25_126x160.png",
  "pl-infinity": "/mila-knight-images/26_317x137.png",
  "pl-mishari": "/mila-knight-images/27_111x160.png",
  "pl-munifi": "/mila-knight-images/28_315x91.png",
  "pl-naami": "/mila-knight-images/29_317x133.png",
  "pl-neuskin": "/mila-knight-images/30_164x160.png",
  "pl-permanentcare": "/mila-knight-images/31_175x160.png",
  "pl-qawam": "/mila-knight-images/32_266x83.png",
  "pl-remedium": "/mila-knight-images/33_311x91.png",
  "pl-saigh": "/mila-knight-images/34_125x160.png",
  "pl-smc": "/mila-knight-images/35_315x114.png",
  "qawam-groin": "/mila-knight-images/36_431x575.webp",
  "qawam-impingement": "/mila-knight-images/37_620x784.webp",
  "qawam-knee": "/mila-knight-images/38_431x575.webp",
  "qawam-simple-move": "/mila-knight-images/39_619x784.webp",
  "red-abstract": "/mila-knight-images/40_1400x2100.webp",
  "remedium-beauty-roots": "/mila-knight-images/41_431x575.webp",
  "remedium-depth": "/mila-knight-images/42_431x575.webp",
  "remedium-purity": "/mila-knight-images/43_619x784.webp",
  "remedium-splash": "/mila-knight-images/44_619x784.webp",
  "saigh-whatsapp": "/mila-knight-images/45_1000x648.webp",
  "vid-balhareth": "/mila-knight-images/46_437x784.webp",
  "vid-neuskin-1": "/mila-knight-images/47_437x784.webp",
  "vid-neuskin-2": "/mila-knight-images/48_437x784.webp",
  "vid-neuskin-3": "/mila-knight-images/49_437x784.webp",
  "vid-qawam": "/mila-knight-images/50_437x784.webp",
  "web-munifi": "/mila-knight-images/51_1547x784.webp",
  "web-neuskin": "/mila-knight-images/52_1568x735.webp",
  "web-osrt": "/mila-knight-images/53_1547x784.webp",
  "web-saigh": "/mila-knight-images/54_1547x784.webp",
  // Website screenshots already set inside a laptop frame (transparent PNG source -> WebP).
  "lap-munifi": "/laptop-mockups/munifi_1920x1080.webp",
  "lap-saigh": "/laptop-mockups/saigh_1920x1080.webp",
  "lap-balhareth": "/laptop-mockups/balhareth_1920x1080.webp",
  "lap-c-and-b": "/laptop-mockups/c-and-b_1920x1080.webp",
  "lap-neuskin": "/laptop-mockups/neuskin_1920x1080.webp",
  "lap-osrt": "/laptop-mockups/osrt_1920x1080.webp",
  "lap-permanent-care": "/laptop-mockups/permanent-care_1920x1080.webp",
  "lap-qawam": "/laptop-mockups/qawam_1920x1080.webp",
  "lap-sofa-studio": "/laptop-mockups/sofa-studio_1920x1080.webp",
  // Campaign banners used as the hero of a project page.
  "banner-c-and-b": "/banners/c-and-b_1920x1080.webp",
  "banner-papermints": "/banners/papermints_1920x1080.webp",
  "banner-sofa-studio": "/banners/sofa-studio_1920x1080.webp",
  "banner-tba": "/banners/tba_1920x1080.webp",
  "banner-permanent-care": "/banners/permanent-care_1920x1080.webp",
  "banner-abdulwahid-motors": "/banners/abdulwahid-motors_1920x1080.webp",
  "banner-alsadq": "/banners/alsadq_1920x1080.webp",
  "banner-beyond-technology": "/banners/beyond-technology_1920x1080.webp",
  "banner-dr-almunifi": "/banners/dr-almunifi_1920x1080.webp",
  "banner-dr-alsaigh": "/banners/dr-alsaigh_1920x1080.webp",
  "banner-dr-balhareth": "/banners/dr-balhareth_1920x1080.webp",
  "banner-neuskin": "/banners/neuskin_1920x1080.webp",
  "banner-qawam": "/banners/qawam_1920x1080.webp",
  "banner-remedium": "/banners/remedium_1920x1080.webp",
  "banner-versatile": "/banners/versatile_1920x1080.webp",
  "banner-osrt-almajd": "/banners/osrt-almajd_1920x1080.webp",
};

/** Hero banner asset for each project slug. */
export const BANNER = {
  "c-and-b": "banner-c-and-b",
  "papermints": "banner-papermints",
  "sofa-studio": "banner-sofa-studio",
  "tba": "banner-tba",
  "permanent-care": "banner-permanent-care",
  "abdulwahid-motors": "banner-abdulwahid-motors",
  "alsadq": "banner-alsadq",
  "beyond-technology": "banner-beyond-technology",
  "dr-almunifi": "banner-dr-almunifi",
  "dr-alsaigh": "banner-dr-alsaigh",
  "dr-balhareth": "banner-dr-balhareth",
  "neuskin": "banner-neuskin",
  "qawam": "banner-qawam",
  "remedium": "banner-remedium",
  "versatile": "banner-versatile",
  "osrt-almajd": "banner-osrt-almajd",
};

/** Laptop mockup asset for each project slug (case studies and database-only projects). */
export const LAPTOP = {
  "dr-almunifi": "lap-munifi",
  "dr-alsaigh": "lap-saigh",
  "dr-balhareth": "lap-balhareth",
  "c-and-b": "lap-c-and-b",
  "neuskin": "lap-neuskin",
  "osrt-almajd": "lap-osrt",
  "permanent-care": "lap-permanent-care",
  "qawam": "lap-qawam",
  "sofa-studio": "lap-sofa-studio",
};

const DIMS = /_(\d+)x(\d+)\.\w+$/;

/** Returns { src, width, height } for an asset key, or null. */
export function asset(name) {
  const src = FILES[name];
  if (!src) return null;
  const m = DIMS.exec(src);
  return { src, width: m ? +m[1] : 800, height: m ? +m[2] : 800 };
}

/** Plain URL for an asset key (empty string if unknown), like the original W(). */
export const assetUrl = (name) => FILES[name] || "";
