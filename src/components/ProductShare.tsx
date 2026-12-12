import { useEffect, useState } from "react";
import { Check, Copy, Download, Link2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { productShareTitle, productShareMessage, type ShareSelection } from "@/lib/productShare";
import type { Product } from "@/data/products";
import { track } from "@vercel/analytics";

interface ProductShareProps {
  product: Product;
  corners?: boolean;
  selection?: ShareSelection;
  photoIndex?: number;
}

// A full-resolution JPEG keeps WebP product photos from arriving as stickers in chat apps.
async function preparePhoto(src: string, filename: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.96));
  if (blob?.type === "image/jpeg" && blob.size) {
    return new File([blob], filename, { type: blob.type });
  }
}

function ShareOptions({ product, selection, photoIndex = 0, corners }: ProductShareProps) {
  const { title, url, details, price, message } = productShareMessage(product, photoIndex, selection, corners);
  const original = [product.image, ...(product.images || [])][photoIndex];
  const filename = `Roop-${title.replace(/[^a-z0-9]+/gi, "-")}${photoIndex ? "-" + (photoIndex + 1) : ""}.jpg`;
  const [photo, setPhoto] = useState<File>();
  const [preparing, setPreparing] = useState(() =>
    typeof navigator !== "undefined" && typeof navigator.canShare === "function" && typeof navigator.share === "function"
  );
  const [download, setDownload] = useState<string>();
  const [photoFailed, setPhotoFailed] = useState(!original);
  const [status, setStatus] = useState<"message" | "link" | "error" | null>(null);
  const [manualCopy, setManualCopy] = useState("");
  const showPhotoAction = preparing || Boolean(photo);

  // Prepare the file before the tap. Native sharing requires a fresh user action.
  useEffect(() => {
    if (!original) {
      setPreparing(false);
      return;
    }
    let disposed = false;
    let objectUrl: string | undefined;
    async function prepare() {
      try {
        const file = await preparePhoto(original, filename);
        if (disposed || !file) return;
        objectUrl = URL.createObjectURL(file);
        setDownload(objectUrl);
        if (navigator.share && navigator.canShare?.({ files: [file] })) setPhoto(file);
      } catch {
        // The original download, WhatsApp and copy remain available.
      } finally {
        if (!disposed) setPreparing(false);
      }
    }
    void prepare();
    return () => {
      disposed = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [original, filename]);

  async function sharePhoto() {
    if (!photo) return;
    setStatus(null);
    try {
      await navigator.share({ files: [photo], title, text: message });
      track("Product photo handed to share app", { product: product.id });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setStatus("error");
    }
  }

  async function copy(kind: "link" | "message") {
    const value = kind === "link" ? url : message;
    setManualCopy("");
    try {
      await navigator.clipboard.writeText(value);
      setStatus(kind);
      track("Product copied", { product: product.id, kind });
    } catch {
      setManualCopy(value);
      setStatus(null);
    }
  }

  return (
    <>
      <div className="pr-7">
        <DialogTitle className="m-0 p-0 font-sans text-lg font-semibold tracking-normal [-webkit-text-stroke:0]">
          Share product
        </DialogTitle>
        <DialogDescription className="sr-only">Share {title} with the product details and link included.</DialogDescription>
      </div>
      {!photoFailed && <img
        className="h-[clamp(7rem,25dvh,13rem)] max-[360px]:h-28 w-full rounded-none border border-border bg-white object-contain"
        src={original}
        alt={`${title}, photo ${photoIndex + 1}`}
        onError={() => setPhotoFailed(true)}
      />}
      <div className="space-y-1 py-1">
        <p className="text-lg font-semibold leading-snug">{title}</p>
        <p className="text-sm leading-snug text-foreground/80">{details}</p>
        <p className="whitespace-pre-line text-base font-semibold tabular-nums">{price}</p>
      </div>
      {showPhotoAction && (
        <Button onClick={sharePhoto} disabled={!photo} aria-busy={preparing} className="w-full">
          <Share2 /> {preparing ? "Preparing photo…" : "Share photo & details"}
        </Button>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button asChild variant="whatsapp" className="px-2 text-xs sm:text-sm">
          <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
            onClick={() => track("WhatsApp share opened", { product: product.id })}>
            <WhatsAppIcon /> WhatsApp
          </a>
        </Button>
        <Button variant="outline" className="gap-1 px-1 text-xs sm:text-sm" onClick={() => copy("message")}>
          {status === "message" ? <><Check /> Copied</> : <><Copy /> Copy message</>}
        </Button>
      </div>
      <div role="status" className="text-sm leading-snug text-muted-foreground">
        {manualCopy ? (
          <p className="select-all whitespace-pre-line [overflow-wrap:anywhere] rounded-none border p-2 text-foreground">{manualCopy}</p>
        ) : status === "error" ? "Download the photo and paste the message into your chat."
          : status === "message" ? "Message and product link copied."
          : status === "link" ? "Product link copied."
          : photoFailed ? "Share the details and link, or copy the message."
          : showPhotoAction ? "WhatsApp opens with details and a link. Use Share photo & details to attach the photo."
          : "WhatsApp opens with the details and link. Download the photo to attach it."}
      </div>
      <div className="flex items-center justify-between gap-1 border-t pt-1 text-xs sm:text-sm">
        <button type="button" className="flex min-h-10 items-center gap-1.5 hover:underline" onClick={() => copy("link")}>
          {status === "link" ? <Check size={15} /> : <Link2 size={15} />}
          {status === "link" ? "Copied" : "Copy link"}
        </button>
        {!photoFailed && <a className="inline-flex min-h-10 items-center justify-center gap-1.5 hover:underline"
          href={download || original} download={download ? filename : ""}>
          <Download size={15} /> Download photo
        </a>}
      </div>
    </>
  );
}

export default function ProductShare({ product, selection, photoIndex, corners }: ProductShareProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" aria-label={`Share ${productShareTitle(product)}`}
          title="Share product"
          className="shrink-0 border-transparent px-0 hover:border-transparent md:border-foreground/20 md:px-4 md:hover:border-foreground">
          <Share2 aria-hidden="true" />Share
        </Button>
      </DialogTrigger>
      <DialogContent className="z-[80] max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-md gap-2.5 overflow-y-auto rounded-none p-4 sm:rounded-none sm:p-5 [&>button:last-child]:-m-3 [&>button:last-child]:p-3">
        <ShareOptions key={`${product.id}-${photoIndex}`} product={product} selection={selection} photoIndex={photoIndex} corners={corners} />
      </DialogContent>
    </Dialog>
  );
}
