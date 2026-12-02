// Provstycke steg 2: promptar och kedjor. Varje bild görs ur 3D-stadens referensvy (första bilden) och föregående färdiga bild
// i samma gångriktning (andra bilden), så att ljus, dimma, snö, gatlyktor och fasader hänger ihop var 25:e meter.
// Kedjans första bild får i stället spelets befintliga platsbild som stilankare.
export const CHAINS = {
  A: ['s2_00_f', 's2_01_f', 's2_02_f', 's2_02_w', 's2_03_f', 's2_04_f', 's2_05_f', 's2_06_f', 's2_07_f', 's2_08_f', 's2_09_f', 's2_09_h'],
  B: ['s2_09_r', 's2_08_r', 's2_07_r', 's2_06_r', 's2_05_r', 's2_04_r', 's2_03_r', 's2_02_e', 's2_02_r', 's2_01_r', 's2_00_r'],
};
// Stilankare för kedjornas första bild (spelets platsbilder, mobilstorlek).
export const ANCHOR = { s2_00_f: 'torget', s2_09_r: 'stadshotellet' };

const SCENE = {
  torg: 'the wide snowy Stora Torget square in central Karlstad, Sweden, with the pale town hall, low stone buildings and bare trees',
  corner: 'the corner where Stora Torget meets Kungsgatan in central Karlstad, Sweden, with ochre 19th-century facades and modernist office blocks',
  gata: 'Kungsgatan in central Karlstad, Sweden: a straight city street of ochre and pale plaster 19th-century facades, shop windows and a few modernist office blocks, the green copper spire of the cathedral far away to the east',
  hotel: 'the grand yellow Elite Stadshotellet hotel facade on Kungsgatan in Karlstad, Sweden, with its entrance and balconies, the hotel\'s own name sign kept exactly as in the reference',
};
export function sceneOf(id) {
  const i = +id.slice(3, 5), k = id.slice(6);
  if (k === 'h') return SCENE.hotel;
  if (i < 2) return SCENE.torg;
  if (i === 2) return SCENE.corner;
  return SCENE.gata;
}
export function promptOf(id, { anchor = false } = {}) {
  const second = anchor
    ? 'The second image is an existing photograph from the same night: match its lighting, fog density, snow, colour grading and photographic quality exactly.'
    : 'The second image is the photograph taken a few steps earlier while walking in the same direction on the same street: keep the identical lighting, fog density, amount of snow, colour grading and photographic quality, and keep every building, lamp post, tree, sign and shop window that is visible in both views exactly the same, only seen from closer.';
  return `Re-render the first image as a photorealistic, razor-sharp cinematic night photograph of ${sceneOf(id)}. Keep the exact camera angle, positions, proportions and street layout of the first image; replace the low-poly game look with real materials. Remove every UI element, minimap, overlay, all people, characters, Santa figures, Christmas trees, market stalls and decorations. ${second} Deep winter night, thick low fog, thin fresh snow, sodium streetlights with soft halos, absolutely no people, no vehicles moving. Full-frame camera, 24mm, f/8, extreme fine detail, crisp edges, no blur, subtle film grain, muted teal and amber palette, Nordic mystery film, quiet and unsettling. Do not add any text that is not in the first image.`;
}
