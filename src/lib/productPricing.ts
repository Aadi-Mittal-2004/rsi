import { getPricingLink } from '@/data/stoneFormats';
import {
  STONE_VARIETIES, SIZE_OPTIONS, FINISH_OPTIONS, calculateFOBPerSqFt,
  SANDSTONE_VARIETIES, SANDSTONE_SIZE_OPTIONS, SANDSTONE_FINISH_OPTIONS, calculateSandstoneFOBPerSqFt,
  LIMESTONE_VARIETIES, LIMESTONE_SIZE_OPTIONS, LIMESTONE_FINISH_OPTIONS, calculateLimestoneFOBPerSqFt,
  SLATE_VARIETIES, SLATE_SIZE_OPTIONS, SLATE_FINISH_OPTIONS, calculateSlateFOBPerSqFt,
} from '@/data/pricingData';

export function getProductPricingConfig(type: string) {
  switch (type) {
    case 'quartzite': return { varieties: STONE_VARIETIES, sizes: SIZE_OPTIONS, finishes: FINISH_OPTIONS, calcFn: calculateFOBPerSqFt };
    case 'sandstone': return { varieties: SANDSTONE_VARIETIES, sizes: SANDSTONE_SIZE_OPTIONS, finishes: SANDSTONE_FINISH_OPTIONS, calcFn: calculateSandstoneFOBPerSqFt };
    case 'limestone': return { varieties: LIMESTONE_VARIETIES, sizes: LIMESTONE_SIZE_OPTIONS, finishes: LIMESTONE_FINISH_OPTIONS, calcFn: calculateLimestoneFOBPerSqFt };
    case 'slate': return { varieties: SLATE_VARIETIES, sizes: SLATE_SIZE_OPTIONS, finishes: SLATE_FINISH_OPTIONS, calcFn: calculateSlateFOBPerSqFt };
    default: return null;
  }
}

function pricingEntry(productId: string) {
  const link = getPricingLink(productId);
  if (!link) return null;

  const config = getProductPricingConfig(link.type);
  const variety = config?.varieties.find(item => item.id === link.varietyId);
  if (!config || !variety) return null;
  return { config, prices: variety.basePricesINR as Record<string, number> };
}

export function getSelectedProductOffer(productId: string, sizeId: string, finishId: string) {
  const entry = pricingEntry(productId);
  if (!entry) return null;
  const { config, prices } = entry;
  const size = config.sizes.find(item => item.id === sizeId);
  const finish = config.finishes.find(item => item.id === finishId);
  if (!size || !finish || !Number.isFinite(prices[size.id]) || prices[size.id] <= 0) return null;

  const price = config.calcFn(prices[size.id], finish.id as never);
  return Number.isFinite(price) && price > 0 ? { price, size, finish } : null;
}

/** The starting rate is for the least expensive standard tile in the natural finish. */
export function getStartingProductOffer(productId: string) {
  const entry = pricingEntry(productId);
  if (!entry) return null;

  const { config, prices } = entry;
  const size = config.sizes.reduce((best, option) => prices[option.id] < prices[best.id] ? option : best);
  return getSelectedProductOffer(productId, size.id, config.finishes[0].id);
}

export const getStartingProductPrice = (productId: string) => getStartingProductOffer(productId)?.price ?? null;
