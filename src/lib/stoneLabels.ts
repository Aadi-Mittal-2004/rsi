// Material vocabulary is separate from verified trade names. Never translate a quarry name.
const materials: Record<string,string[]> = {
  DE: ['Sandstein','Quarzit','Kalkstein','Schiefer'],
  FR: ['Grès','Quartzite','Calcaire','Ardoise'],
  IT: ['Arenaria','Quarzite','Calcare','Ardesia'],
  ES: ['Arenisca','Cuarcita','Caliza','Pizarra'],
  NL: ['Zandsteen','Kwartsiet','Kalksteen','Leisteen'],
  PL: ['Piaskowiec','Kwarcyt','Wapień','Łupek'],
  CZ: ['Pískovec','Kvarcit','Vápenec','Břidlice'],
  DK: ['Sandsten','Kvartsit','Kalksten','Skifer'],
  SE: ['Sandsten','Kvartsit','Kalksten','Skiffer'],
  NO: ['Sandstein','Kvartsitt','Kalkstein','Skifer'],
  PT: ['Arenito','Quartzito','Calcário','Ardósia'],
  FI: ['Hiekkakivi','Kvartsiitti','Kalkkikivi','Liuskekivi'],
  JP: ['砂岩','珪岩','石灰岩','粘板岩'],
  KR: ['사암','규암','석회암','점판암'],
  TW: ['砂岩','石英岩','石灰岩','板岩'],
  BG: ['Пясъчник','Кварцит','Варовик','Шисти'],
  EE: ['Liivakivi','Kvartsiit','Lubjakivi','Kiltkivi'],
  GR: ['Ψαμμίτης','Χαλαζίτης','Ασβεστόλιθος','Σχιστόλιθος'],
  HR: ['Pješčenjak','Kvarcit','Vapnenac','Škriljevac'],
  HU: ['Homokkő','Kvarcit','Mészkő','Pala'],
  LT: ['Smiltainis','Kvarcitas','Klintis','Skalūnas'],
  LV: ['Smilšakmens','Kvarcīts','Kaļķakmens','Slāneklis'],
  RO: ['Gresie','Cuarțit','Calcar','Ardezie'],
};
materials.AT = materials.DE;

const types = ['sandstone','quartzite','limestone','slate'];
export function materialLabel(category: string, market: string) {
  return materials[market]?.[types.indexOf(category)] ?? category;
}
export const materialTerms = Object.fromEntries(types.map((type, i) =>
  [type, [...new Set(Object.values(materials).map(row => row[i]))]]));

// Only highlight a short, independently useful alias, leaving all other names in details.
const highlights: Record<string, Record<string,string>> = {
  GB: { s4: 'Promenade', s14: 'Raj Blend', s15: 'Golden Fossil', l2: 'Steel Blue' },
  CA: { s4: 'Dove Sandstone', s14: 'Flint Sandstone', s15: 'Mint Fossil' },
  IE: { l5: 'Midnight Black Limestone' },
  US: { sl11: 'Rustic Gold' },
};
export function highlightedAlias(id: string, market: string, aliases: string[] = []) {
  const alias = highlights[market]?.[id];
  return alias && aliases.includes(alias) ? alias : '';
}
