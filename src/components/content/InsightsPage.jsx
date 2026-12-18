import "./insights.css";

import { House, Phone, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import { Suspense } from "react";

import { Breadcrumb } from "@/components/site/Breadcrumb";
import Link from "@/components/ui/SmartLink";
import { getPosts, POSTS_PER_PAGE } from "@/lib/content/data";
import { getSiteChrome } from "@/lib/site-chrome";

import { InsightsGrid, InsightsIndex } from "./InsightsIndex";
import { Pager } from "./PostList";

/** Journal list body shared by /journal and /journal/page/[n]. */
export async function InsightsPage({ page = 1 }) {
  const [all, chrome] = await Promise.all([getPosts(), getSiteChrome()]);
  const pages = Math.max(1, Math.ceil(all.length / POSTS_PER_PAGE));
  const posts = all.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const categories = [...new Set(all.map((p) => p.category))];
  const quoteHref = chrome.header.ctaHref || "/book";
  return (
    <div className="gi-insights-page">
      <section className="gi-insights-hero" aria-labelledby="insights-title">
        <div className="gi-insights-hero-inner">
          <div className="gi-insights-hero-copy">
            <Breadcrumb
              items={
                page === 1
                  ? [{ label: "Journal" }]
                  : [{ label: "Journal", href: "/journal" }, { label: `Page ${page}` }]
              }
            />
            <p className="gi-insights-eyebrow">
              <span aria-hidden="true" />
              Beauty journal
            </p>
            <h1 id="insights-title">Simple beauty notes from the AVNI team.</h1>
            <p className="gi-insights-intro">
              Skincare routines, bridal timelines, hair and nail care, written in plain words by people who do
              this work every day.
            </p>
          </div>
          <div
            className="gi-insights-collage"
            aria-label="Skincare, makeup and bridal photos"
          >
            <div className="gi-insights-collage-lab">
              <Image
                src="/images/skincare-products.webp"
                alt="Skincare creams, serums and a face roller"
                fill
                priority
                sizes="(max-width: 700px) 60vw, 36vw"
              />
            </div>
            <div className="gi-insights-collage-tanks">
              <Image
                src="/images/bride-traditional.webp"
                alt="Close-up of bridal makeup with gold jewellery"
                fill
                priority
                sizes="(max-width: 700px) 35vw, 24vw"
              />
            </div>
            <div className="gi-insights-collage-warehouse">
              <Image
                src="/images/hair-waves.webp"
                alt="Long, glossy brown waves"
                fill
                sizes="(max-width: 700px) 40vw, 28vw"
              />
            </div>
          </div>
        </div>
      </section>
      <section className="gi-insights-content" aria-label="Journal articles">
        {page === 1 ? (
          <Suspense
            fallback={
              <>
                <InsightsGrid posts={posts} categories={categories} />
                <Pager page={page} pages={pages} />
              </>
            }
          >
            <InsightsIndex posts={all} firstPage={posts} categories={categories} pages={pages} />
          </Suspense>
        ) : (
          <>
            <InsightsGrid posts={posts} categories={[]} />
            <Pager page={page} pages={pages} />
          </>
        )}
      </section>
      <section className="gi-insights-quote-section" aria-labelledby="insights-quote-title">
        <div className="gi-insights-quote">
          <Image
            src="/images/bride-lehenga.webp"
            alt="Bride in an embroidered red lehenga"
            fill
            sizes="(min-width: 1440px) 1400px, 100vw"
            className="gi-insights-quote-photo"
          />
          <div className="gi-insights-quote-body">
            <p className="gi-insights-eyebrow gi-insights-quote-eyebrow">
              <span aria-hidden="true" />
              Book your visit
            </p>
            <h2 id="insights-quote-title">
              Your beauty, delivered to your doorstep.
            </h2>
            <div className="gi-insights-quote-bottom">
              <ul className="gi-insights-promises" aria-label="Our promise">
                <li>
                  <House aria-hidden="true" />
                  <span>
                    Done at
                    <br />
                    your home
                  </span>
                </li>
                <li>
                  <ShieldCheck aria-hidden="true" />
                  <span>
                    Fresh,
                    <br />
                    hygienic kits
                  </span>
                </li>
                <li>
                  <Sparkles aria-hidden="true" />
                  <span>
                    30 beauty
                    <br />
                    categories
                  </span>
                </li>
              </ul>
              <div className="gi-insights-quote-actions">
                <Link href={quoteHref} className="gi-insights-quote-button">
                  Book a Service
                </Link>
                {chrome.contact.phone ? (
                  <a href={chrome.contact.phoneHref} className="gi-insights-phone-button">
                    <Phone aria-hidden="true" />
                    {chrome.contact.phone}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
