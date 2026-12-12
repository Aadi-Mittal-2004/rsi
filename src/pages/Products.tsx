import { useStoneMarket } from "@/hooks/useStoneMarket";
import StoneMarketMenu from "@/components/StoneMarketMenu";
import { displayName, stoneLabel, matchedTerm } from "@/lib/catalogue";
import ChoiceMenu from "@/components/ChoiceMenu";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ArrowRight, Bookmark, Check, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import SavedStones from "@/components/SavedStones";
import { useSavedStones } from "@/hooks/useSavedStones";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";
import { products, type Product } from "@/data/products";
import { APPLICATIONS } from "@/data/seoPages";
import { startingOffer, type StartingOffer } from "@/lib/startingOffer";
import { categories, colourFor, colours, matchesSearch, searchRank, matchesUse, patternCode, patternGroups } from "@/lib/catalogue";
import { absoluteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";
import styles from "./Products.module.css";

const perPage = 16;
const materials = [{ id: "", name: "All stone" }, ...categories];
const collection = products.filter(p => categories.some(category => category.id === p.category));
const uses = APPLICATIONS.filter(use => collection.some(p => matchesUse(p, use)));
const useOptions = uses.map(use => ({
  id: use.slug, name: use.slug === "fireplace" ? "Fireplace surrounds" : use.shortName,
}));
const tones = colours.map(colour => ({ id: colour, name: colour }));
const patternLabels: Record<string, string> = {
  "wall-cladding": "Stone Panel",
  "corner-pieces": "Corner Piece",
  pebbles: "Stone Pebbles",
};

function Filter({ title, options, value, onChange }: {
  title: string; options: { id: string; name: string }[]; value: string; onChange: (value: string) => void;
}) {
  return (
    <ChoiceMenu label={title} value={value} onChange={onChange}
      options={[{ id: "", label: title }, ...options.map(({ id, name }) => ({ id, label: name }))]} />
  );
}

function StoneCard({ market, query, product, offer, sharedPriceBasis, catalogue, eager, saved, toggle }: {
  market: string;
  query: string;
  product: Product;
  offer: StartingOffer | null;
  sharedPriceBasis: boolean;
  catalogue: string;
  eager: boolean;
  saved: boolean;
  toggle: () => void;
}) {
  const code = patternCode(product);
  const name = displayName(product, market);
  const match = matchedTerm(product, query);
  const title = code || name.replace(/ (Quartzite|Limestone|Sandstone|Slate)$/, "");
  const label = code ? patternLabels[product.subcategory] : stoneLabel(product, market);
  const priceId = `collection-price-${product.id}`;
  const priceBasisId = `${priceId}-basis`;
  return (
    <article className="flex min-w-0 flex-col">
      <Link to={`/products/${product.id}`} state={{ catalogue }} aria-label={code ? `${label} · ${code}` : name}
        aria-describedby={offer ? `${priceId} ${priceBasisId}` : !code ? priceId : undefined}
        className="group flex flex-1 flex-col">
        <div className="relative flex aspect-[1.22] items-center overflow-hidden bg-[#f7f7f5]">
          <img src={product.image} alt={code || name} width={800} height={447} loading={eager ? "eager" : "lazy"} decoding="async"
            className={cn("h-full w-full object-contain mix-blend-multiply motion-safe:transition-transform motion-safe:[transition-duration:800ms] motion-safe:ease-out motion-safe:group-hover:scale-[1.045]",
              !code && "[scale:1.06]", (product.id === "m1" || product.id === "m2") && "[scale:1.36]")} />
        </div>
        <div className="mt-3 text-xs capitalize tracking-wide text-muted-foreground md:mt-4">{label}</div>
        <h2 className="mb-auto mt-1 text-balance text-[clamp(1.12rem,1.8vw,1.85rem)] leading-tight underline decoration-transparent decoration-1 underline-offset-4 group-hover:decoration-foreground/40 group-focus-visible:decoration-foreground motion-safe:transition-colors motion-safe:duration-300">{title}</h2>
        {match && !label.endsWith(" · " + match) && match !== name && match !== title && <p className="mt-1 text-xs text-muted-foreground">{match}</p>}
        {offer ? (
          <div className="mt-2.5 md:mt-3">
            <p id={priceId} className="text-sm leading-5 tabular-nums sm:text-base">
              <span className="text-xs text-muted-foreground sm:text-sm">From</span>{" "}
              <span className="font-medium">{offer.price}</span>{" "}
              <span className="whitespace-nowrap text-xs text-muted-foreground sm:text-sm">/ sq ft</span>
            </p>
            <p id={priceBasisId} className={sharedPriceBasis ? "sr-only" : "mt-1 text-xs text-muted-foreground"}>{offer.spec}</p>
          </div>
        ) : !code && <p id={priceId} className="mt-2.5 text-sm leading-5 text-muted-foreground md:mt-3">Price on request</p>}
      </Link>
      <button className="inline-flex min-h-11 items-center gap-1.5 self-start text-[13px] text-muted-foreground hover:text-foreground"
        aria-label={saved ? `Remove ${code || name} from list` : `Save ${code || name} to list`} aria-pressed={saved} onClick={toggle}>
        {saved ? <><Check size={15} /> Saved</> : <><Bookmark size={14} strokeWidth={1.5} /> Save to list</>}
      </button>
    </article>
  );
}

export default function Products() {
  const location = useLocation();
  const { market } = useStoneMarket();
  const [params, setParams] = useSearchParams();
  const { saved, toggleSaved } = useSavedStones();
  const [listOpen, setListOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const category = materials.find(c => c.id === params.get("category")) ?? materials[0];
  const patterns = category.id === "mosaic";
  const group = patterns ? patternGroups.find(g => g.id === params.get("subcategory"))?.id : "";
  const query = params.get("search") || "";
  const tone = colours.find(c => c === params.get("colour")) || "";
  const use = !patterns && uses.find(a => a.slug === params.get("use"));
  const filtered = collection.filter(p => {
    if (category.id && category.id !== p.category) return false;
    if (group && p.subcategory !== group) return false;
    if (query && !matchesSearch(p, query)) return false;
    if (tone && !colourFor(p).includes(tone)) return false;
    return !use || matchesUse(p, use);
  });
  if (query) filtered.sort((a, b) => searchRank(a, query, market) - searchRank(b, query, market));
  const total = Math.ceil(filtered.length / perPage);
  const page = Math.max(1, Math.min(total, parseInt(params.get("page") || "1", 10) || 1));
  const start = (page - 1) * perPage;
  const shown = filtered.slice(start, start + perPage).map(product => ({ product, offer: startingOffer(product.id) }));
  const firstOffer = shown.find(({ offer }) => offer)?.offer;
  const sharedBasis = firstOffer && shown.every(({ offer }) => !offer || offer.spec === firstOffer.spec) ? firstOffer : null;
  const results = filtered.length;
  const otherMatches = !results && query ? collection.filter(p => matchesSearch(p, query)).length : 0;
  const heading = category.id ? category.name : "Stone collection";

  function change(fields: Record<string, string>, replace = false) {
    const next = new URLSearchParams(params);
    next.delete("focus");
    next.delete("page");
    for (const [key, value] of Object.entries(fields)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace });
  }

  function showPage(n: number) {
    change({ page: n === 1 ? "" : String(n) });
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  useEffect(() => {
    if (params.get("focus") === "search") input.current?.focus({ preventScroll: true });
  }, [params]);

  if (params.get("by") === "use") {
    return (
      <main className={cn(styles.theme, styles.page)}>
        <SEO title="Find stone by use" description="Choose an application to narrow the stone collection." url="/products" />
        <section className={styles.wrap}>
          <Link className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground" to="/products"><ChevronLeft size={16} /> All stone</Link>
          <h1 className="m-0 text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[1.05]">Find stone by use</h1>
          <p className="mb-7 mt-4 max-w-xl text-muted-foreground md:mb-12">Choose where the stone will be used.</p>
          <div className="grid grid-cols-2 gap-x-5 md:grid-cols-3 md:gap-x-10 xl:grid-cols-4">
            {useOptions.map(option => (
              <Link key={option.id} to={`/products?use=${option.id}`}
                className={cn(styles.useLink, "group flex min-h-[4.25rem] items-center justify-between gap-1 border-t border-foreground/20 py-3 text-[clamp(1.05rem,2.1vw,1.7rem)] leading-tight hover:border-foreground/50 motion-safe:transition-colors md:min-h-24")}>
                {option.name}<ArrowRight size={17} strokeWidth={1.5} className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <PageTransition>
      <SEO title={heading} description="Browse Indian natural stone by name, design code, colour and intended use. Compare FOB prices and save your selection for a quote."
        url="/products" structuredData={{
          "@context": "https://schema.org", "@type": "CollectionPage", name: heading, url: absoluteUrl("/products"),
          mainEntity: { "@type": "ItemList", itemListElement: filtered.map((p, i) => ({
            "@type": "ListItem", position: i + 1, url: absoluteUrl(`/products/${p.id}`), name: p.name,
          })) },
        }}
        breadcrumbs={[{ name: "Home", url: absoluteUrl("/") }, { name: "Products", url: absoluteUrl("/products") }]} />
      <main className={cn(styles.theme, styles.page)}>
        <div className={styles.wrap}>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h1 className="m-0 text-[clamp(2.4rem,4.6vw,4.75rem)] leading-[1.05]">{heading}</h1>
            <div className="relative w-full md:w-[39%] lg:max-w-[420px]">
              <Search className="pointer-events-none absolute left-0 top-3.5" size={19} strokeWidth={1.6} />
              <input ref={input} type="search" aria-label="Search stone name or design code" value={query}
                onChange={e => change({ search: e.target.value }, true)} placeholder="Search name, alias or design code"
                className="h-12 w-full rounded-none border-b border-foreground/45 bg-transparent pl-8 pr-9 text-base placeholder:text-muted-foreground focus:border-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
              {query && <button aria-label="Clear search" className="absolute right-0 top-0 grid size-12 place-items-center"
                onClick={() => { change({ search: "" }, true); input.current?.focus(); }}><X size={18} /></button>}
            </div>
          </div>

          <nav className="mt-5 grid grid-cols-3 gap-x-1 border-b border-foreground/20 sm:flex sm:flex-wrap sm:gap-x-6 md:mt-6 lg:gap-x-10" aria-label="Stone materials">
            {materials.map(c => (
              <button key={c.id} aria-pressed={c.id === category.id}
                className={cn("min-h-11 border-b-2 text-[13px] transition-colors min-[380px]:text-sm md:min-h-[52px] md:text-base",
                  c.id === category.id ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
                onClick={() => change({ category: c.id, subcategory: "", search: "", ...(c.id === "mosaic" ? { use: "" } : {}) })}>
                {c.name}
              </button>
            ))}
          </nav>

          {patterns && (!group || group === "wall-cladding") && (
            <p className="mt-4 text-sm text-muted-foreground">Marble mosaic panels are available. Ask us to confirm the material by design code.</p>
          )}
          <div className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center md:py-7">
            <div className="grid grid-cols-2 gap-2 sm:w-[380px]">
              {patterns
                ? <Filter title="All designs" value={group || ""} options={patternGroups} onChange={val => change({ subcategory: val })} />
                : <Filter title="All uses" value={use?.slug || ""} options={useOptions} onChange={val => change({ use: val })} />}
              <Filter title="All colours" value={tone} options={tones} onChange={val => change({ colour: val })} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:gap-5">
              <p aria-live="polite" className="text-muted-foreground">{results} {patterns ? "design" : "stone"}{results === 1 ? "" : "s"}</p>
              {!patterns && <StoneMarketMenu />}
              {(query || category.id || tone || use) && <button className="min-h-9 underline underline-offset-4" onClick={() => setParams({})}>Clear all</button>}
              {(saved.length > 0 || listOpen) && <Dialog open={listOpen} onOpenChange={setListOpen}>
                <DialogTrigger className="inline-flex min-h-10 items-center gap-1 hover:underline">View list ({saved.length}) <ArrowRight size={15} /></DialogTrigger>
                {listOpen && <SavedStones close={() => setListOpen(false)} />}
              </Dialog>}
            </div>
          </div>
          {use && results > 0 && <p className="mb-4 text-sm text-muted-foreground">Ask us to confirm the finish and suitability for {use.name.toLowerCase()}.</p>}

          {otherMatches > 0 ? (
            <section className="py-10 text-center">
              <h2 className="mb-6 p-0 text-3xl">We found {otherMatches} {otherMatches === 1 ? "match" : "matches"} outside these filters</h2>
              <Button onClick={() => change({ category: "", subcategory: "", use: "", colour: "" })}>
                Show {otherMatches === 1 ? "match" : "all matches"} <ArrowRight size={16} />
              </Button>
            </section>
          ) : !results && /marble/i.test(query) ? (
            <section className="py-10 text-center">
              <h2 className="mb-4 p-0 text-3xl">Looking for marble mosaic panels?</h2>
              <p className="mx-auto mb-5 max-w-md text-muted-foreground">Browse Stone Patterns and ask us to confirm the material by design code.</p>
              <Button asChild>
                <Link to="/products?category=mosaic&subcategory=wall-cladding">View wall panels <ArrowRight size={16} /></Link>
              </Button>
            </section>
          ) : !results ? (
            <section className="py-12 text-center">
              <h2 className="mb-4 p-0 text-3xl">No matching stones</h2>
              <p className="mx-auto mb-5 max-w-sm text-muted-foreground">Try a shorter name or clear your filters.</p>
              <Button onClick={() => setParams({})}>Show all stone</Button>
            </section>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-3 md:gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {shown.map(({ product, offer }, index) => (
                <StoneCard market={market} query={query} key={product.id} product={product} offer={offer} sharedPriceBasis={Boolean(sharedBasis)}
                  catalogue={location.pathname + location.search}
                  eager={index < 4} saved={saved.includes(product.id)} toggle={() => toggleSaved(product.id)} />
              ))}
            </div>
          )}

          {total > 1 && (
            <nav aria-label="Collection pages" className="mt-8 flex flex-wrap items-center justify-center gap-1 border-t border-foreground/20 pt-6">
              <button disabled={page === 1} className="grid size-9 place-items-center disabled:opacity-30 md:size-11" aria-label="Previous page" onClick={() => showPage(page - 1)}><ChevronLeft size={18} /></button>
              {Array.from({ length: total }, (_, i) => i + 1).map(n => (
                <button key={n} aria-current={n === page ? "page" : undefined}
                  className={cn("h-10 w-7 text-sm min-[385px]:w-9 md:size-11", n === page ? "border-b border-foreground" : "text-muted-foreground hover:text-foreground")}
                  onClick={() => showPage(n)}>{n}</button>
              ))}
              <button disabled={page === total} className="grid size-9 place-items-center disabled:opacity-30 md:size-11" aria-label="Next page" onClick={() => showPage(page + 1)}><ChevronRight size={18} /></button>
            </nav>
          )}
        </div>
      </main>
    </PageTransition>
  );
}
