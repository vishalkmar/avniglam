import { PageBanner } from "@/components/avni/PageBanner";
import { CtaBand } from "@/components/sections/HomeSections";
import { Container, Section } from "@/components/ui/Layout";
import { Accordion } from "@/components/ui/Tabs";
import { getFaqs } from "@/lib/content/data";
import { SECTIONS } from "@/lib/sections/registry";
import { jsonLd } from "@/lib/seo/jsonLd";
import { getSiteChrome } from "@/lib/site-chrome";
import { FAQ_TOPICS } from "@/lib/validation/content";

const topicId = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about booking, at-home visits, hygiene, products, payments and bridal packages at Avni Glam.",
  alternates: { canonical: "/faq" },
};

/** Global FAQ page grouped by topic (Phase 15 todo 08). Questions are managed in Admin > FAQ. */
export default async function FaqPage() {
  const [faqs, chrome] = await Promise.all([getFaqs(), getSiteChrome()]);
  const groups = FAQ_TOPICS.map((topic) => ({ topic, items: faqs.filter((f) => f.topic === topic) })).filter(
    (g) => g.items.length,
  );
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
  return (
    <>
      <PageBanner
        crumbs={[{ label: "FAQ" }]}
        eyebrow="Questions"
        title="Questions, *answered*"
        intro="Booking, at-home visits, hygiene, products and payments. If your question is not here, call or WhatsApp us."
      />
      <Section>
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-16">
          <nav aria-label="FAQ topics" className="lg:sticky lg:top-24 lg:self-start">
            <ul className="flex flex-wrap gap-2 lg:flex-col">
              {groups.map((g) => (
                <li key={g.topic}>
                  <a
                    href={`#faq-${topicId(g.topic)}`}
                    className="inline-flex h-10 items-center rounded-full px-4 text-sm text-ink ring-1 ring-line hover:bg-blush hover:text-primary lg:ring-0"
                  >
                    {g.topic}{" "}
                    <span className="ml-2 text-[0.75rem] text-muted tabular-nums">{g.items.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-12">
            {groups.length ? (
              groups.map((g) => (
                <section
                  key={g.topic}
                  id={`faq-${topicId(g.topic)}`}
                  aria-labelledby={`faq-${topicId(g.topic)}-title`}
                  className="flex scroll-mt-28 flex-col gap-4"
                >
                  <h2 id={`faq-${topicId(g.topic)}-title`} className="text-h3">
                    {g.topic}
                  </h2>
                  <Accordion
                    items={g.items.map((f) => ({ id: f.id, title: f.question, content: f.answer }))}
                  />
                </section>
              ))
            ) : (
              <p className="text-muted">Questions are being added. Call us in the meantime.</p>
            )}
          </div>
        </Container>
      </Section>
      <CtaBand data={SECTIONS.ctaBand.defaults} ctx={{ contact: chrome.contact }} />
      {faqs.length ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      ) : null}
    </>
  );
}
