import type { Product } from '@/data/products';
import { absoluteUrl } from '@/lib/seo';
import { patternCode } from '@/lib/catalogue';
import { getStartingProductOffer, getSelectedProductOffer } from '@/lib/productPricing';

export const productUrl = (product: Pick<Product, "id">) => absoluteUrl(`/products/${product.id}`);

export interface ProductEnquiryDraft {
  name: string;
  path: string;
  catalogue: string;
  selectionLabel?: string;
  message: string;
  sample: boolean;
}

export interface ShareSelection {
  size: { id: string; label: string };
  finish: { id: string; label: string };
}

export function selectedProductUrl(product: Product, photoIndex = 0, selection?: ShareSelection, corners = false) {
  const url = new URL(productUrl(product));
  if (photoIndex > 0) url.searchParams.set('photo', String(photoIndex + 1));
  if (corners && product.subcategory === 'wall-cladding') url.searchParams.set('corners', '1');
  if (selection) {
    if (selection.size.id) url.searchParams.set('size', selection.size.id);
    if (selection.finish.id) url.searchParams.set('finish', selection.finish.id);
  }
  return url.href;
}

export function productShareTitle(product: Product) {
  const code = patternCode(product);
  return code ? `${product.name} · ${code}` : product.name;
}

export function productShareMessage(product: Product, photoIndex = 0, selection?: ShareSelection, corners = false) {
  const title = productShareTitle(product);
  const withCorners = corners && product.subcategory === 'wall-cladding';
  const url = selectedProductUrl(product, photoIndex, selection, withCorners);
  const label = selection?.size.label;
  const size = label?.includes('×') ? label.replace(/\s*×\s*/, ' × ') + ' cm' : label;
  const finish = selection?.finish.label;
  const offer = withCorners ? null : selection
    ? getSelectedProductOffer(product.id, selection.size.id, selection.finish.id)
    : getStartingProductOffer(product.id);
  const specification = [size || (offer && offer.size.label.replace('×', ' × ') + ' cm'), finish || offer?.finish.label].filter(Boolean).join(' · ');
  const details = [specification || product.usage.split(', ').slice(0, 2).join(' · '),
    withCorners && 'Matching corners requested'].filter(Boolean).join(' · ');
  const price = offer ? `US$${offer.price.toFixed(2)} / sq ft · FOB India` : 'Price on request';
  const message = [title, details, price, '', 'Roop Stone Impex', url].join('\n');
  return { title, details, price, url, message };
}
