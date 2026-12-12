import { highlightedAlias, materialLabel, materialTerms } from './stoneLabels';
import type { Product } from '@/data/products';
import type { Application } from '@/data/seoPages';
import { getStoneFormats } from '@/data/stoneFormats';
import { marketNames } from '@/data/marketNames';

export const categories = [
  { id: 'sandstone', name: 'Sandstone' },
  { id: 'quartzite', name: 'Quartzite' },
  { id: 'limestone', name: 'Limestone' },
  { id: 'slate', name: 'Slate' },
  { id: 'mosaic', name: 'Stone Patterns' },
];
export const patternGroups = [
  {id:'wall-cladding',name:'Wall panels'},
  {id:'corner-pieces',name:'Corner pieces'},
  {id:'pebbles',name:'Pebbles'},
];

// Visual families help compare the catalogue photographs. Materials are
// specified separately, never inferred from the colour of a panel.
const colourGroups: Record<string,string> = {
  'Grey & silver':'q2 q3 q4 q10 q12 s4 s12 l2 l6 sl10 m1 m2 m5 m10 m11 m14 m16 m18 m20 m21 m22 m26 m28 m29 m31 m32 m33 m34 m37',
  'Beige & white':'q8 s6 s7 s8 s10 s17 l1 l8 sl2 m3 m4 m8 m13 m15 m17 m23 m24 m27 m29 m32 m38',
  'Gold & brown':'q6 q7 q11 s1 s2 s3 s7 s15 s16 s18 l1 l3 l4 l7 sl1 sl2 sl3 sl5 sl9 sl11 m6 m7 m9 m12 m15 m17 m19 m38',
  'Red & pink':'q7 s2 s5 s9 s11 s17 sl0 sl7 sl8 m19 m35 m38',
  'Green & blue':'q4 q9 s10 s14 l2 l6 sl6 sl10',
  'Black & charcoal':'q12 s12 l5 sl3 sl4 m1 m6 m12 m16 m18 m25 m30 m36',
  'Multicolour':'q10 q11 q12 s2 s15 s17 s18 sl2 sl3 sl5 sl6 sl8 sl9 sl10 sl11 m6 m7 m10 m12 m14 m25 m34 m38'
};
export const colours = Object.keys(colourGroups);
const idsByColour = Object.fromEntries(colours.map(colour => [colour, new Set(colourGroups[colour].split(' '))]));
export const colourFor = (product: Product) => colours.filter(colour => idsByColour[colour].has(product.id));

// Both Vite's source file and the production asset retain the supplier's design code.
export function patternCode(product: Product): string {
  if (product.category !== 'mosaic') return '';
  return product.image.match(/(?:^|\/)(rsi-(?:cl|cn|pb)-\d+)(?=[.-])/i)?.[1].toUpperCase() ?? '';
}

const normal = (value: string) => value.toLowerCase().normalize('NFD').replace(/gray/g, 'grey').replace(/color/g, 'colour').replace(/[^\p{L}\p{N}]/gu, '');

export function namesFor(product: Product): Partial<(typeof marketNames)[string]> {
  return marketNames[patternCode(product).toLowerCase() || product.id] ?? {};
}

export function displayName(product: Product, market: string) {
  const entry = namesFor(product);
  return entry.markets?.[market] ?? entry.defaultName ?? product.name;
}

export function stoneLabel(product: Product, market: string) {
  const alias = highlightedAlias(product.id, market, namesFor(product).marketAliases?.[market]);
  const material = materialLabel(product.category, market);
  const label = displayName(product, market).toLowerCase().includes(material.toLowerCase()) ? product.category : material;
  return alias ? label + ' · ' + alias : label;
}

export function enquiryName(product: Product, market: string) {
  const local = displayName(product, market);
  return local === product.name ? product.name : `${local} (${product.name})`;
}

export function matchedTerm(product: Product, query: string) {
  const term = normal(query);
  if (!term) return;
  const entry = namesFor(product);
  return [entry.defaultName, ...(entry.aliases ?? [])].find(name => name && normal(name) === term);
}

export function searchRank(product: Product, query: string, market: string) {
  const term = normal(query);
  const entry = namesFor(product);
  const heading = normal(displayName(product, market));
  const local = (entry.marketAliases?.[market] ?? []).map(normal);
  if (heading === term) return 0;
  if (local.includes(term)) return 1;
  if (matchedTerm(product, query)) return 2;
  if (heading.includes(term)) return 3;
  return local.some(alias => alias.includes(term)) ? 4 : 5;
}

export function matchesSearch(product: Product, query: string) {
  const term = query.trim();
  const code = patternCode(product);
  const design = term.match(/^(?:rsi[\s-]*)?(cl|cn|pb)[\s-]*(\d+)$/i);
  if (design) return code === 'RSI-' + design[1].toUpperCase() + '-' + design[2].padStart(3, '0');
  if (/^[a-z]+\d+$/i.test(term)) return product.id === term.toLowerCase() || !!matchedTerm(product, term);

  const group = patternGroups.find(item => item.id === product.subcategory);
  const names = namesFor(product);
  if (matchedTerm(product, term)) return true;
  const text = [names.defaultName,
    product.name, code, product.id, product.category, ...(materialTerms[product.category] ?? []),
    ...(names.aliases ?? []), ...(names.formats ?? []),
    ...(product.category === 'mosaic' ? ['stone patterns', product.subcategory, group?.name] : []),
    product.usage, ...product.properties, ...colourFor(product),
  ].map(value => normal(value ?? '')).join(' ');
  return term.split(/\s+/).every(word => text.includes(normal(word)));
}

// A generic tile format alone does not qualify a stone for every application.
// These are starting points for an enquiry, never test results or certifications.
const usageTerms: Record<string, RegExp> = {
  'patio-paving': /patio|paving|paviors|terrace/i,
  driveway: /driveway/i,
  'wall-cladding': /wall|cladding|facade/i,
  flooring: /floor/i,
  'pool-surround': /pool/i,
  'garden-path': /path|garden paving/i,
  roofing: /roof/i,
  countertop: /countertop|worktop/i,
  fireplace: /fireplace|hearth|feature wall|wall cladding/i,
  facade: /facade|exterior cladding/i,
  landscape: /landscap|garden|retaining wall/i,
  bathroom: /bathroom|shower/i,
  'commercial-flooring': /commercial|heavy traffic|lobbies/i,
};

export function matchesUse(product: Product, use: Application) {
  if (product.category === 'mosaic') {
    return product.subcategory === 'pebbles'
      ? ['landscape', 'garden-path'].includes(use.slug)
      : use.slug === 'wall-cladding';
  }
  if (!use.categories.includes(product.category)) return false;
  if (!getStoneFormats(product.id, product.category).some(f => use.relatedFormats.includes(f.id))) return false;
  return use.slug === 'step-treads-copings' || Boolean(usageTerms[use.slug]?.test(product.usage));
}
