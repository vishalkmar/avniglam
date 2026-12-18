import { ArrowRight, CalendarDays } from "lucide-react";

import { MediaImage } from "@/components/ui/MediaImage";
import Link from "@/components/ui/SmartLink";

const covers = {
  "pre-bridal-skincare-timeline": { url: "/images/bride-mehndi.webp", alt: "Bride showing hands decorated with mehndi" },
  "facial-at-home-what-to-expect": { url: "/images/facial-cream.webp", alt: "Relaxing cream facial with a headband" },
  "waxing-aftercare-tips": { url: "/images/smooth-legs.webp", alt: "Smooth legs after waxing" },
};

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function InsightsArticleCard({ post }) {
  const cover = post.cover ??
    covers[post.slug] ?? { url: "/images/skincare-products.webp", alt: "Skincare creams and serums" };
  return (
    <article className="gi-insights-card">
      <div className="gi-insights-card-photo">
        <MediaImage
          asset={cover}
          aspect="3:2"
          fill
          sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
        />
      </div>
      <div className="gi-insights-card-body">
        <p className="gi-insights-category">{post.category}</p>
        <h2>
          <Link href={`/journal/${post.slug}`}>{post.title}</Link>
        </h2>
        <p className="gi-insights-excerpt">{post.excerpt}</p>
        <div className="gi-insights-card-footer">
          <time dateTime={new Date(post.publishedAt).toISOString()}>
            <CalendarDays aria-hidden="true" />
            {dateFormat.format(new Date(post.publishedAt))}
          </time>
          <span className="gi-insights-read" aria-hidden="true">
            Read article <ArrowRight />
          </span>
        </div>
      </div>
    </article>
  );
}
