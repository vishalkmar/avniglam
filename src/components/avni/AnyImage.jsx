import Image from "next/image";

import { MediaImage } from "@/components/ui/MediaImage";
import { STOCK } from "@/lib/stockImages";
import { cn } from "@/lib/utils";

/** An uploaded asset ({url, alt, ...}) when present, otherwise a stock photo ({src, alt}). Server or client. */
export function AnyImage({ asset, stock, sizes = "100vw", priority = false, className, style }) {
  if (asset?.url) return <MediaImage asset={asset} fill sizes={sizes} priority={priority} className={className} />;
  const s = stock ?? STOCK.cosmeticsPink;
  return (
    <Image src={s.src} alt={s.alt} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} style={style} />
  );
}
