import { Globe2, ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useStoneMarket } from "@/hooks/useStoneMarket";
import { marketCountries } from "@/data/marketNames";

const markets = Object.entries(marketCountries)
  .map(([code, name]) => ({ code, name }))
  .sort((a,b) => a.name.localeCompare(b.name));

export default function StoneMarketMenu() {
  const { market, choice, select } = useStoneMarket();
  const current = markets.find(item => item.code === market)?.name ?? "Roop names";
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger className="inline-flex min-h-10 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground" aria-label={`Stone names by country, ${current}`}>
        <Globe2 size={14} aria-hidden="true" /> {current} <ChevronDown size={13} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" collisionPadding={12} className="w-56 max-h-[min(22rem,var(--radix-dropdown-menu-content-available-height))] overflow-y-auto overscroll-contain">
        <p className="px-3 py-2 text-xs text-muted-foreground">Stone names by country</p>
        <DropdownMenuRadioGroup value={choice} onValueChange={select}>
          {[{code:"auto",name:"Automatic"}, {code:"default",name:"Roop names"}, ...markets].map(item =>
            <DropdownMenuRadioItem key={item.code} value={item.code} className="min-h-11 cursor-pointer rounded-none focus:bg-foreground/10 focus:text-foreground">{item.name}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
