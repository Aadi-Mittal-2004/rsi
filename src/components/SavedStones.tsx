import { useStoneMarket } from "@/hooks/useStoneMarket";
import { displayName, enquiryName } from "@/lib/catalogue";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { products } from "@/data/products";
import { useSavedStones } from "@/hooks/useSavedStones";
import { startingOffer } from "@/lib/startingOffer";
import { patternCode } from "@/lib/catalogue";
import { cn } from "@/lib/utils";
import styles from "@/pages/Products.module.css";

export default function SavedStones({ close }: { close: () => void }) {
  const { market } = useStoneMarket();
  const { saved: ids, toggleSaved } = useSavedStones();
  const saved = products.filter(p => ids.includes(p.id));
  const message = ["Hello Roop Stone Impex, please quote for these items.", ...saved.map(p => {
    const offer = startingOffer(p.id);
    return [patternCode(p) || enquiryName(p, market), offer && `${offer.price} / sq ft · ${offer.spec}`].filter(Boolean).join(" · ");
  })].join("\n");
  return (
      <DialogContent className={cn(styles.theme, "z-[80] max-h-[90dvh] w-[92%] max-w-lg grid-rows-[auto_auto_minmax(0,1fr)_auto] gap-3 p-5 border-foreground/20 sm:rounded-none")}>
        <DialogTitle className="m-0 p-0 pr-8 text-2xl">Saved products</DialogTitle>
        <DialogDescription>{saved.length ? "Review your selection before requesting a quote on WhatsApp." : "Your list is empty. Choose Save to list under a stone to keep it here."}</DialogDescription>
        <ul className="overflow-y-auto">
          {saved.map(product => {
            const offer = startingOffer(product.id);
            return (
              <li key={product.id} className="flex items-center gap-3 border-t border-foreground/15 py-3">
                {product.image && <img className="h-14 w-16 bg-white object-contain" src={product.image} alt="" />}
                <div className="flex-1">
                  <Link onClick={close} className="text-sm hover:underline" to={`/products/${product.id}`}>{patternCode(product) || displayName(product, market)}</Link>
                  <p className="text-xs text-muted-foreground">{offer ? `${offer.price} / sq ft · ${offer.spec}` : patternCode(product) ? product.name : "Price on request"}</p>
                </div>
                <button className="grid size-10 place-items-center" aria-label={`Remove ${displayName(product, market)}`} onClick={() => toggleSaved(product.id)}><X size={16} /></button>
              </li>
            );
          })}
        </ul>
        {saved.length ? <Button asChild variant="whatsapp" className="h-12 px-2 text-xs sm:text-sm">
          <a href={`https://wa.me/917357923414?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> Request quote on WhatsApp
          </a>
        </Button> : <Button asChild><Link to="/products" onClick={close}>Browse stones</Link></Button>}
      </DialogContent>
  );
}
