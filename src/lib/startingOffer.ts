import { formatUSD } from "@/data/pricingData";
import { getStartingProductOffer } from "@/lib/productPricing";

export interface StartingOffer {
  price: string;
  size: string;
  finish: string;
  spec: string;
}

// Keep the advertised size and finish attached to the lowest rate in the export table.
export function startingOffer(id: string): StartingOffer | null {
  const offer = getStartingProductOffer(id);
  if (!offer) return null;
  const size = offer.size.label.replace("×", " × ") + " cm";
  const finish = offer.finish.label;
  return { price: "US" + formatUSD(offer.price), size, finish, spec: `${size} · ${finish} · FOB` };
}
