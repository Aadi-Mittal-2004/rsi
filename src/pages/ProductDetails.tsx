import { useStoneMarket } from "@/hooks/useStoneMarket";
import StoneMarketMenu from "@/components/StoneMarketMenu";
import { displayName, stoneLabel, enquiryName, namesFor } from "@/lib/catalogue";
import ChoiceMenu from "@/components/ChoiceMenu";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Expand, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import PageTransition from "@/components/PageTransition";
import ProductShare from "@/components/ProductShare";
import SEO from "@/components/SEO";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { products, type Product } from "@/data/products";
import { COMPARISON_PAIRS } from "@/data/seoPages";
import { FULL_CONTAINER_DISCOUNT, getStoneFinishes, getStoneFormats } from "@/data/stoneFormats";
import { formatUSD } from "@/data/pricingData";
import { patternCode } from "@/lib/catalogue";
import { getProductPricingConfig, getSelectedProductOffer, getStartingProductOffer } from "@/lib/productPricing";
import { productShareMessage, productUrl, type ProductEnquiryDraft, type ShareSelection } from "@/lib/productShare";
import { buildProductPageStructuredData } from "@/lib/productStructuredData";
import { SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";
import styles from "./ProductDetails.module.css";

type Option = { id: string; label: string };
const discount = Math.round(FULL_CONTAINER_DISCOUNT * 100);

function ProductGallery({ product, index, select }: { product: Product; index: number; select: (index: number) => void }) {
  const photos = [product.image, ...(product.images ?? [])];
  const title = product.name;
  const [zoomed, setZoomed] = useState(false);
  const pointerStart = useRef<number>();
  const swiped = useRef(false);
  const multiple = photos.length > 1;

  function step(direction: number) {
    setZoomed(false);
    select((index + direction + photos.length) % photos.length);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!multiple || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <section aria-label="Product photographs" onKeyDown={onKeyDown} className={cn(styles.gallery, styles.glass, "min-w-0 self-start md:col-start-1 md:row-span-2 md:row-start-1")}>
      <Dialog onOpenChange={() => setZoomed(false)}>
        <DialogTrigger asChild>
          <button type="button" aria-label={`Enlarge ${title} photo`}
            className={cn("group relative block w-full overflow-hidden rounded-none cursor-zoom-in", multiple && "[touch-action:pan-y_pinch-zoom]")}
            onPointerDown={event => {
              swiped.current = false;
              pointerStart.current = multiple && event.pointerType === "touch" ? event.clientX : undefined;
            }}
            onPointerUp={event => {
              if (pointerStart.current == null) return;
              const distance = event.clientX - pointerStart.current;
              if (Math.abs(distance) > 45) {
                swiped.current = true;
                step(distance > 0 ? -1 : 1);
              }
            }}
            onClick={event => {
              if (swiped.current && event.detail) event.preventDefault();
            }}>
            <span className="block w-full overflow-hidden bg-white">
              <img key={photos[index]} src={photos[index]} alt={`${title} - Image ${index + 1}`}
                width={800} height={447} fetchPriority="high" decoding="async"
                className="aspect-[1.55] w-full max-h-[44svh] object-contain motion-safe:animate-in motion-safe:fade-in-75 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.025] md:max-h-[64svh]" />
            </span>
          </button>
        </DialogTrigger>
        <div className="flex min-w-0 items-center justify-between gap-2 px-1 pt-1 text-xs text-muted-foreground md:text-sm">
          {multiple && (
            <div className="flex min-w-0 gap-2 overflow-x-auto py-1 md:gap-3">
              {photos.map((photo, n) => (
                <button key={photo} type="button" aria-pressed={n === index} onClick={() => select(n)}
                  className={cn("w-14 shrink-0 overflow-hidden rounded-none border-2 transition-colors focus-visible:outline-offset-[-2px] lg:w-16", index === n ? "border-accent" : "border-transparent hover:border-foreground/40")}>
                  <img src={photo} alt={`${title} - Thumbnail ${n + 1}`} className="h-10 w-full bg-white object-contain lg:h-11" />
                </button>
              ))}
            </div>
          )}
          <span aria-live="polite" className={multiple ? "ml-auto whitespace-nowrap" : ""}>{multiple ? `${index + 1} / ${photos.length}` : ""}</span>
          <DialogTrigger className="inline-flex min-h-11 shrink-0 items-center gap-2 text-foreground hover:underline">
            <Expand size={14} /> Enlarge
          </DialogTrigger>
        </div>
        <DialogContent className={cn(styles.glass, "z-[80] grid h-[92dvh] w-[96vw] max-w-screen-2xl grid-rows-[auto_minmax(0,1fr)_auto] gap-3 rounded-none p-4 sm:rounded-none sm:p-6 [&>button:last-child]:-m-3 [&>button:last-child]:p-3")}>
          <DialogTitle className="m-0 p-0 pr-9 text-lg font-normal leading-tight">{title}</DialogTitle>
          <DialogDescription className="sr-only">Select the image to zoom. Use the arrow buttons or left and right keys to browse photos.</DialogDescription>
          <div key={index} className="min-h-0 overflow-auto bg-white">
            <button type="button" onClick={() => setZoomed(!zoomed)} aria-label={zoomed ? "Fit full photograph" : "Magnify photograph"}
              className={cn("block", zoomed ? "h-[180%] w-[180%] cursor-zoom-out" : "h-full w-full cursor-zoom-in")}>
              <img src={photos[index]} alt={`${title} - Full view ${index + 1}`} className="h-full w-full object-contain" />
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 text-sm">
            {multiple && <button type="button" aria-label="Previous photo" className="p-3" onClick={() => step(-1)}><ChevronLeft size={20} /></button>}
            <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => setZoomed(!zoomed)}>{zoomed ? "Fit photo" : "Zoom in"}</button>
            {multiple && <button type="button" aria-label="Next photo" className="p-3" onClick={() => step(1)}><ChevronRight size={20} /></button>}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Choice({ label, options, selected, select }: {
  label: string; options: Option[]; selected: Option; select: (item: Option) => void;
}) {
  return (
    <div className="min-w-0 text-sm">
      <span className="mb-1.5 block">{label}</span>
      <ChoiceMenu label={label} value={selected.id} options={options}
        onChange={id => select(options.find(option => option.id === id) ?? selected)} />
    </div>
  );
}

function Details({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group border-t border-foreground/15">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 text-base [&::-webkit-details-marker]:hidden">
        {label}<Plus aria-hidden="true" size={18} className="shrink-0 stroke-[1.5] motion-safe:transition-transform group-open:rotate-45" />
      </summary>
      <div className="space-y-3 pb-5 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </details>
  );
}


function QuoteActions({ href, draft }: { href: string; draft: ProductEnquiryDraft }) {
  const sizing = "min-w-0 px-1 text-[13px] min-[360px]:text-sm sm:text-base md:text-sm lg:h-14 lg:text-base xl:h-16 xl:text-lg";
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
      <Button asChild variant="whatsapp" size="lg" className={cn(sizing, "[&_svg]:size-5")}>
        <a href={href} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon /> WhatsApp
        </a>
      </Button>
      <Button asChild variant="quote" size="lg" className={sizing}>
        <Link to="/contact#query-form" state={{ productRequest: draft }}>
          Request a Quote <ArrowRight aria-hidden="true" strokeWidth={1.5} className="hidden lg:block" />
        </Link>
      </Button>
    </div>
  );
}

function ProductSheet({ product }: { product: Product }) {
  const location = useLocation();
  const [search] = useSearchParams();
  const actions = useRef<HTMLDivElement>(null);
  const [showDock, setShowDock] = useState(false);

  useEffect(() => {
    if (!actions.current || typeof IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(([entry]) => setShowDock(entry.intersectionRatio < 0.95), {
      threshold: 0.95,
      rootMargin: "-96px 0px -16px 0px",
    });
    observer.observe(actions.current);
    return () => observer.disconnect();
  }, []);

  const isPattern = product.category === "mosaic";
  const isPanel = isPattern && product.subcategory === "wall-cladding";
  const code = patternCode(product);
  const category = isPattern ? "Stone Patterns" : product.category[0].toUpperCase() + product.category.slice(1);
  const categoryPath = `/products?category=${product.category}`;
  const { market } = useStoneMarket();
  const name = displayName(product, market);
  const names = namesFor(product);
  const alternatives = [...new Set([names.defaultName ?? product.name, product.name, ...(names.aliases ?? [])])].filter(alias => alias !== name);
  const forEnquiry = { ...product, name: enquiryName(product, market) };
  const shortName = name.toLowerCase().endsWith(" " + category.toLowerCase())
    ? name.slice(0, -category.length - 1) : name;
  const fallbackPath = categoryPath + (product.subcategory ? `&subcategory=${product.subcategory}` : "");
  const catalogue = typeof location.state?.catalogue === "string" && /^\/products(?:\?|$)/.test(location.state.catalogue)
    ? location.state.catalogue : fallbackPath;
  const formats = isPattern ? [] : getStoneFormats(product.id, product.category);
  const availableFinishes = isPattern ? [] : getStoneFinishes(product.id, product.category);
  const config = getProductPricingConfig(product.category);
  const starting = getStartingProductOffer(product.id);
  const sizes: Option[] = (config?.sizes ?? []).map(option => ({ ...option, label: option.label.replace("×", " × ") }));
  sizes.push({ id: "custom", label: "Custom size" });
  const finishes: Option[] = [...(config?.finishes ?? [])];
  for (const finish of availableFinishes) {
    const id = finish.id === "sandblasted" ? "sandblast" : finish.id;
    if (!finishes.some(option => option.id === id)) {
      finishes.push({ id, label: finish.label.split(" / ")[0] });
    }
  }

  const [sizeId, setSizeId] = useState(search.get("size") ?? starting?.size.id);
  const [finishId, setFinishId] = useState(() => {
    const requested = search.get("finish");
    return requested === "sandblasted" ? "sandblast" : requested ?? starting?.finish.id;
  });
  const [photoIndex, setPhotoIndex] = useState(() => {
    const n = Number(search.get("photo")) - 1;
    return Number.isInteger(n) && n >= 0 && n <= (product.images?.length ?? 0) ? n : 0;
  });
  const [corners, setCorners] = useState(isPanel && search.get("corners") === "1");
  const size = sizes.find(option => option.id === sizeId) ?? sizes[0];
  const finish = finishes.find(option => option.id === finishId) ?? finishes[0];
  const selection: ShareSelection | undefined = !isPattern && finish ? { size, finish } : undefined;

  const offer = selection && getSelectedProductOffer(product.id, size.id, finish.id);
  const containerPrice = offer ? Math.ceil(offer.price * (1 - FULL_CONTAINER_DISCOUNT) * 100) / 100 : null;
  const share = productShareMessage(forEnquiry, photoIndex, selection, corners);
  const summary = [
    share.title,
    selection || corners ? share.details : undefined,
    share.price,
    containerPrice != null ? `Full single-stone container: US${formatUSD(containerPrice)} / sq ft` : undefined,
    share.url,
  ].filter(Boolean).join("\n");
  const whatsapp = `https://wa.me/917357923414?text=${encodeURIComponent("Hi, I'd like a quote for this stone.\n\n" + summary)}`;
  const draft: ProductEnquiryDraft = {
    name: share.title,
    path: `${location.pathname}${new URL(share.url).search}`,
    catalogue,
    selectionLabel: selection ? share.details : corners ? "Matching corners requested" : undefined,
    message: summary,
    sample: false,
  };
  const comparisons = COMPARISON_PAIRS.filter(pair => pair.stoneA === product.id || pair.stoneB === product.id);

  return (
    <>
      <PageTransition>
        <SEO title={name} description={product.description} image={product.image}
          url={productUrl(product)} type="product"
          keywords={`${product.name}, ${product.category}, ${product.subcategory ?? ""}, natural stone, Roop Stone Impex`}
          structuredData={buildProductPageStructuredData({
            name: product.name, description: product.description, url: productUrl(product), image: product.image,
            sku: product.id, category, properties: product.properties, price: offer ? offer.price : null,
          })}
          breadcrumbs={[
            { name: "Home", url: SITE_URL + "/" },
            { name: "Products", url: SITE_URL + "/products" },
            { name: category, url: SITE_URL + categoryPath },
            { name: product.name, url: productUrl(product) },
          ]} />

        <main className={styles.page}>
          <div className={styles.wrap}>
            <div className="mb-1 flex items-center justify-between gap-3 md:mb-7">
              <Link to={catalogue} className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground motion-safe:transition-colors md:text-base">
                <ArrowLeft className="size-4 shrink-0" /> Back to collection
              </Link>
              <ProductShare product={forEnquiry} photoIndex={photoIndex} selection={selection} corners={corners} />
            </div>

            <div className="grid gap-3 md:gap-y-3.5 md:grid-cols-[1.15fr_1fr] md:items-start md:gap-x-7 lg:gap-x-12">
              <header className="min-w-0 md:col-start-2 md:row-start-1">
                <p className="mb-1 text-[.69rem] font-semibold uppercase tracking-[.16em] text-muted-foreground">
                  {isPattern ? category : stoneLabel(product, market)}{code && ` · ${code}`}
                </p>
                <h1 className={styles.title}>{shortName}<span className="max-md:sr-only">{name.slice(shortName.length)}</span></h1>
              </header>

              <ProductGallery product={{ ...product, name }} index={photoIndex} select={setPhotoIndex} />

              <div className="min-w-0 space-y-4 md:col-start-2 md:row-start-2">
                <section aria-label="Pricing and enquiry" className={cn(styles.glass, styles.orderPanel)}>
                  <div aria-live="polite" aria-atomic="true">
                    {offer && containerPrice != null ? (
                      <>
                        <div className={styles.rates}>
                          <div>
                            <p className="text-xs text-muted-foreground sm:text-sm">FOB India</p>
                            <p className={styles.amount}>
                              US{formatUSD(offer.price)} <span>/ sq ft</span>
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground sm:text-sm">Full container</p>
                            <p className={cn(styles.amount, styles.containerAmount)}>
                              US{formatUSD(containerPrice)} <span>/ sq ft</span>
                            </p>
                          </div>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">{discount}% off a full container of one stone.</p>
                      </>
                    ) : (
                      <>
                        <p className="text-lg font-semibold">Price on request</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {isPattern ? "Ask for pricing, dimensions and packing for this design." : "Share your specifications for a quote."}
                        </p>
                      </>
                    )}
                  </div>

                  {selection && (
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <Choice label="Tile size (cm)" options={sizes} selected={size} select={option => setSizeId(option.id)} />
                      <Choice label="Finish" options={finishes} selected={finish} select={option => setFinishId(option.id)} />
                    </div>
                  )}
                  {isPanel && (
                    <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 rounded-none border border-foreground/15 bg-background/45 px-3 text-sm">
                      <input type="checkbox" checked={corners} onChange={event => setCorners(event.target.checked)}
                        className="size-4 accent-foreground" /> Request matching corners
                    </label>
                  )}

                  {/* Keep the space measurable while the same actions are in the mobile bar. */}
                  <div ref={actions} className={cn("mt-4 motion-safe:transition-opacity motion-safe:duration-200", showDock && "max-md:invisible max-md:opacity-0")}>
                    <QuoteActions href={whatsapp} draft={draft} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 text-sm">
                    <Link to="/contact#query-form" state={{ productRequest: { ...draft, sample: true } }}
                      className="inline-flex min-h-11 items-center underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground">
                      Request a sample
                    </Link>
                    {starting && (
                      <Link to="/pricing" className="inline-flex min-h-11 items-center gap-1 text-muted-foreground hover:text-foreground">
                        Full price list <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </section>

                <div className="border-b border-foreground/15">
                  <Details label={isPattern ? "Design details" : "Stone details"}>
                    <p>{product.description}</p>
                    <p><span className="font-semibold text-foreground">Common uses</span> · {product.usage}</p>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {product.properties.map(property => (
                        <li key={property} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {property}
                        </li>
                      ))}
                    </ul>
                    {isPanel && <Link to="/products?category=mosaic&subcategory=corner-pieces" className="inline-block text-foreground underline underline-offset-4">Browse corner pieces</Link>}
                  </Details>
                  {(!isPattern || alternatives.length > 0 || names.formats?.length > 0) && (
                    <Details label="Other trade names">
                      {product.name !== name && <p>Roop name · {product.name}</p>}
                      {alternatives.some(alias => alias !== product.name) && <p>{alternatives.filter(alias => alias !== product.name).join(" · ")}</p>}
                      {names.formats?.length > 0 && <p>Format terms · {names.formats.join(" · ")}</p>}
                      <StoneMarketMenu />
                    </Details>
                  )}
                  {formats.length > 0 && (
                    <Details label="Finishes and formats">
                      <div>
                        <p className="mb-1 font-semibold text-foreground">Finishes</p>
                        <p>{availableFinishes.map(item => item.label).join(", ")}</p>
                      </div>
                      <div>
                        <p className="mb-1 font-semibold text-foreground">Formats</p>
                        <p>{formats.map(item => item.label).join(", ")}</p>
                      </div>
                    </Details>
                  )}
                  {comparisons.length > 0 && (
                    <Details label="Compare stones">
                      {comparisons.map(pair => {
                        const other = products.find(candidate => candidate.id === (pair.stoneA === product.id ? pair.stoneB : pair.stoneA));
                        return other && (
                          <Link key={pair.slug} to={`/compare/${pair.slug}`} className="group/stone flex items-center gap-3 text-foreground underline-offset-4 hover:underline">
                            <span className="aspect-[5/3] w-20 shrink-0 overflow-hidden bg-white sm:w-24">
                              <img src={other.image} alt="" loading="lazy" decoding="async"
                                className="h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/stone:scale-105" />
                            </span>
                            <span className="flex-1 leading-snug">{displayName(other, market)}</span>
                            <ArrowRight className="shrink-0" size={15} aria-hidden="true" />
                          </Link>
                        );
                      })}
                    </Details>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </PageTransition>
      <div className={cn(styles.glass, styles.dock)} role="region" aria-label="Product enquiry actions"
        aria-hidden={!showDock} ref={node => { if (node) node.inert = !showDock; }}>
        <QuoteActions href={whatsapp} draft={draft} />
      </div>
    </>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const { search } = useLocation();
  const product = products.find(item => item.id === id);
  if (!product) {
    return (
      <main className={cn(styles.page, "grid place-items-center text-center")}>
        <SEO title="Product not found" noindex />
        <div>
          <h1 className={styles.title}>Product not found</h1>
          <Link to="/products" className="mt-4 inline-block underline underline-offset-4">Back to collection</Link>
        </div>
      </main>
    );
  }
  return <ProductSheet key={product.id + search} product={product} />;
}
