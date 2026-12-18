import { faqListSchema, postSchema, testimonialListSchema } from "../src/lib/validation/content.js";

/**
 * Starting content: 3 journal articles, the FAQ and placeholder testimonials.
 * Only creates what is missing, so admin edits survive a re-seed. Everything passes the admin's schemas.
 *
 * Testimonials: these are clearly labelled SAMPLES so the section can be designed and edited. They are
 * not real reviews — replace them with real client words (with permission) before launch.
 */

export const POSTS = [
  {
    slug: "pre-bridal-skincare-timeline",
    title: "A simple pre-bridal skincare timeline",
    category: "Bridal",
    excerpt: "What to book in the eight weeks before your wedding, and what to leave alone in the last few days.",
    daysAgo: 6,
    body: `<p>Good bridal skin is mostly about timing. Here is a calm plan that works for most brides.</p>
<h2>Eight to six weeks before</h2>
<p>Book a skin consultation and a first facial. This is the time to find out how your skin reacts, not the week of the wedding. Start a gentle routine: cleanser, moisturiser and sunscreen every day.</p>
<h2>Four weeks before</h2>
<p>A second facial, a body polishing session and your first full waxing. If you plan to colour your hair, do it now so the shade settles.</p>
<h2>Two weeks before</h2>
<p>Your pre-bridal facial, de-tan for hands and feet, manicure and pedicure, and a makeup trial if you want one.</p>
<h2>The last week</h2>
<ul><li>No new products or treatments.</li><li>Threading and waxing two or three days before, not the day before.</li><li>Sleep, water and sunscreen.</li></ul>
<p>Every bride is different, so share your skin type and dates when you book and we will adjust the plan.</p>`,
  },
  {
    slug: "facial-at-home-what-to-expect",
    title: "Facial at home: what to expect from the visit",
    category: "Skincare",
    excerpt: "How we set up, what happens step by step, and how to care for your skin afterwards.",
    daysAgo: 14,
    body: `<p>Never had a facial at home? Here is what a typical visit looks like.</p>
<h2>Setting up</h2>
<p>Your beautician needs a chair or bed near a power point and a little light. She brings a steamer, fresh towels, sealed products and a disposable kit, and covers the area before starting.</p>
<h2>Step by step</h2>
<ol><li>A quick look at your skin and a chat about any concerns or allergies.</li><li>Cleansing and exfoliation.</li><li>Steam and gentle blackhead removal.</li><li>A relaxing face, neck and shoulder massage.</li><li>A face pack chosen for your skin, then moisturiser.</li></ol>
<h2>Afterwards</h2>
<p>Skip makeup, steam and strong sun for twelve hours, and use sunscreen for the next two days. Most people book a facial every four to six weeks.</p>`,
  },
  {
    slug: "waxing-aftercare-tips",
    title: "Waxing aftercare: five habits for smoother skin",
    category: "Wellness",
    excerpt: "Small things that keep skin calm after waxing and help prevent ingrown hair.",
    daysAgo: 25,
    body: `<p>Waxing leaves skin smooth for weeks, and a little aftercare makes the result last longer.</p>
<ol><li><strong>Keep it cool for a day.</strong> Avoid hot showers, saunas and swimming for 24 hours.</li><li><strong>Skip the sun.</strong> Freshly waxed skin burns more easily.</li><li><strong>Loose clothes.</strong> Tight fabric rubs and can cause small bumps.</li><li><strong>Exfoliate gently from day three.</strong> Twice a week is enough to keep ingrown hair away.</li><li><strong>Moisturise daily.</strong> Soft skin lets new hair grow out easily.</li></ol>
<p>If your skin is sensitive, ask for rica wax when you book.</p>`,
  },
];

export const FAQS = [
  ["Booking", "How do I book a service?", "Choose a service and press “Book”, or use the Book a Service page. Share your preferred date, time and address. We call or WhatsApp you to confirm."],
  ["Booking", "Is my booking confirmed when I send the form?", "Not yet. The form sends a request. Your booking is confirmed after our team calls or messages you to agree the beautician, time and final price."],
  ["Booking", "How early should I book?", "For regular services, a day or two ahead is usually enough. For weddings and festivals, book as early as you can."],
  ["At-home visits", "What do I need to arrange at home?", "A chair or bed near a power point, some light and a little space. We bring the products, towels, sheets and tools."],
  ["At-home visits", "Which areas do you visit?", "We visit homes across the city and nearby areas. Mention your locality when you book and we will confirm."],
  ["At-home visits", "Can several people book together?", "Yes. Mention the number of people when you book, and we will plan the time and, if needed, send more than one beautician."],
  ["Hygiene and products", "How do you keep things hygienic?", "Disposable items such as spatulas, strips and files are used once. Metal tools are cleaned and sterilised, and products come from sealed packs."],
  ["Hygiene and products", "I have sensitive skin. Can I still book?", "Yes. Tell us about your skin and any allergies. We can patch-test and choose gentler products."],
  ["Payments", "Are the prices on the website final?", "They are starting prices. The final price depends on things like hair length or chosen products, and is always agreed before the visit."],
  ["Payments", "Do I pay online?", "No online payment is taken on this website. Payment details are agreed when we confirm your booking."],
  ["Bridal", "Do you offer bridal makeup trials?", "Trials can be arranged on request. Ask when you enquire about a bridal package."],
  ["Bridal", "Can you get the whole family ready?", "Yes. Share the number of people and the timings, and we will plan enough time and beauticians."],
];

export const TESTIMONIALS = [
  {
    quote: "Getting ready at home with my family around me made the morning so calm. Replace this with a real review from a client.",
    name: "Client name",
    role: "Sample review",
    company: "Bridal makeup",
    city: "",
  },
  {
    quote: "Neat, on time and very gentle. My facial felt like a spa hour on my own sofa. Replace this with a real review from a client.",
    name: "Client name",
    role: "Sample review",
    company: "Gold facial",
    city: "",
  },
  {
    quote: "Booked waxing and a pedicure together. Everything was clean and the beautician left the room spotless. Replace this with a real review.",
    name: "Client name",
    role: "Sample review",
    company: "Waxing and pedicure",
    city: "",
  },
];

export async function seedContent(db, log) {
  const author = await db.adminUser.findFirst({
    where: { role: "SUPER_ADMIN" },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  let posts = 0;
  for (const p of POSTS) {
    if (await db.post.findUnique({ where: { slug: p.slug } })) continue;
    const data = postSchema.parse({
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      body: p.body,
      category: p.category,
      status: "PUBLISHED",
    });
    const publishedAt = new Date(Date.now() - p.daysAgo * 24 * 60 * 60 * 1000);
    const { publishAt: _publishAt, ...columns } = data;
    await db.post.create({ data: { ...columns, authorId: author?.id ?? null, publishedAt } });
    posts += 1;
  }

  let faqs = 0;
  if ((await db.faq.count()) === 0) {
    const { items } = faqListSchema.parse({
      items: FAQS.map(([topic, question, answer]) => ({ topic, question, answer })),
    });
    await db.faq.createMany({ data: items.map((f, order) => ({ ...f, order })) });
    faqs = items.length;
  }

  let testimonials = 0;
  if ((await db.testimonial.count()) === 0) {
    const { items } = testimonialListSchema.parse({ items: TESTIMONIALS.map((t) => ({ ...t, isVisible: true })) });
    await db.testimonial.createMany({ data: items.map((t, order) => ({ ...t, order })) });
    testimonials = items.length;
  }
  log("content", `${posts} posts, ${faqs} FAQs, ${testimonials} sample testimonials added`);
}
