/**
 * Starting copy for the managed pages (About and legal). Edited afterwards in Admin > Pages.
 * Written for AVNI's real situation: no invented founders, years, awards or certifications.
 */
import { SECTIONS } from "../src/lib/sections/registry.js";

const d = (type, data = {}) => ({ type, data: { ...SECTIONS[type].defaults, ...data } });

export const ABOUT_PAGE = {
  slug: "about",
  title: "About Us",
  status: "PUBLISHED",
  seo: {
    title: "About AVNI | Premium Beauty Services at Home",
    description:
      "AVNI brings professional beauty services to your home: facials, makeup, hair, waxing, nails and bridal care, with comfort, convenience and care.",
  },
  sections: [
    d("pageHero", {
      eyebrow: "About AVNI",
      title: "Beauty that *comes home* to you",
      intro:
        "AVNI is an at-home beauty service. We bring facials, makeup, hair care, waxing, nail care and bridal looks to your doorstep, so you can be looked after without leaving the comfort of your home.",
      stock: "brideTraditional",
      cta: { text: "Explore our services", href: "/services" },
    }),
    d("storySplit", {
      eyebrow: "About AVNI",
      title: "A beauty brand built around *your day*",
      text: "Most of us know the feeling: an appointment squeezed between work and family, traffic on the way, a wait at the counter, and the hurry to get home again. AVNI exists to take that part away.\n\nWe offer more than thirty categories of beauty care, from a quick threading visit to a complete bridal package, and every one of them happens where you are most comfortable. Our beautician arrives with sealed products, fresh towels, a disposable kit and the tools the service needs, sets up neatly, and leaves your space as she found it.\n\nThe result is simple: the care you would expect from a good salon, with the calm of your own home.",
      stock: "facialCream",
      reverse: false,
    }),
    d("storySplit", {
      eyebrow: "Our story",
      title: "How the idea of *home beauty* began",
      text: "AVNI started from a simple observation. Brides wanted to get ready with their family around them, not in a busy salon. Working women wanted a facial on a Sunday morning without losing half the day. Mothers with young children, and elders who find travel tiring, wanted the same care everyone else enjoys.\n\nSo we turned the salon around and brought it to them. We began with the services people asked for most, made hygiene and punctuality non-negotiable, and grew the menu as our clients asked for more.\n\nToday AVNI covers face and skin care, makeup and draping, hair, waxing and body care, hands, feet and nails, and bridal and occasion packages, always with the same promise: professional care, at home.",
      stock: "brideMehndi",
      reverse: true,
    }),
    d("missionVision", {
      eyebrow: "What drives us",
    }),
    d("valuesGrid", {
      eyebrow: "Our values",
      title: "Comfort, convenience, *care*",
      intro: "Four values guide every booking, every visit and every follow-up call.",
    }),
    d("whyChoose", {
      eyebrow: "Why choose AVNI?",
      stock: "jewelleryMakeup",
    }),
    d("philosophy"),
    d("ctaBand", {
      eyebrow: "Your time to relax",
      title: "Book your *beauty service*",
      text: "Choose a service, pick a date and time, and we will confirm everything on a call.",
      cta: { text: "Book a Service", href: "/book" },
      stock: "bridePortrait",
    }),
  ],
};

const legal = (slug, title, description, html) => ({
  slug: `legal-${slug}`,
  title,
  status: "PUBLISHED",
  seo: { title: `${title} | AVNI`, description },
  sections: [{ type: "richText", data: { eyebrow: "Legal", title, html } }],
});

const NOTE =
  "<p><em>This is starting text written for an at-home beauty service. Please have it reviewed and adjusted for your business before launch.</em></p>";

export const LEGAL_PAGES = [
  legal(
    "privacy",
    "Privacy Policy",
    "How AVNI collects, uses and protects the details you share when you book a beauty service.",
    `${NOTE}
<h2>What we collect</h2>
<p>When you send a booking request, a message or a call-back request, we collect what you type into the form: your name, mobile number, optional email address, the services you chose, your preferred date and time, your area and address, and any notes you add.</p>
<h2>Why we use it</h2>
<ul><li>To call or message you to confirm your booking, the beautician, the timing and the final price.</li><li>To send the beautician to the right address at the right time.</li><li>To answer your questions and follow up after a visit.</li></ul>
<p>We do not sell your details and we do not use them for unrelated marketing. If you subscribe to our emails, we send offers and beauty tips only until you unsubscribe.</p>
<h2>How long we keep it</h2>
<p>Booking details are kept for as long as needed to provide the service, handle questions and meet legal or accounting duties, and are then deleted.</p>
<h2>Security</h2>
<p>Our website uses an encrypted connection. Booking details are stored securely and only the AVNI team can see them.</p>
<h2>Your choices</h2>
<p>You can ask us to correct or delete your details at any time. Call, WhatsApp or write to us using the details on the Contact page.</p>`,
  ),
  legal(
    "terms",
    "Terms and Conditions",
    "The terms for booking and receiving AVNI beauty services at home.",
    `${NOTE}
<h2>Bookings</h2>
<p>A request sent through the website or WhatsApp is not a confirmed appointment. Your booking is confirmed only after we call or message you to agree the beautician, the time and the final price.</p>
<h2>Prices</h2>
<p>Prices on the website are starting prices. The final price can depend on hair length, skin needs, the products you choose or the number of people, and is always agreed before the visit.</p>
<h2>At the visit</h2>
<ul><li>Please share any allergies, skin or health conditions, pregnancy or recent treatments before the service.</li><li>A patch test may be advised for some services (for example tints, colours and bleach).</li><li>Please provide a safe, clean space with a power point and some light.</li></ul>
<h2>Results</h2>
<p>Our services are cosmetic. Results vary from person to person and we do not promise medical outcomes. For skin or scalp conditions please consult a doctor.</p>
<h2>Conduct and safety</h2>
<p>Our team will treat you and your home with respect. We ask the same for our beauticians. We may end a visit if anyone's safety is at risk.</p>`,
  ),
  legal(
    "cancellation",
    "Cancellation Policy",
    "How to change or cancel an AVNI booking.",
    `${NOTE}
<h2>Changing or cancelling</h2>
<p>Plans change. Please call or WhatsApp us as early as possible if you need to reschedule or cancel, so we can offer the slot to someone else.</p>
<ul><li>Changes made well in advance are always free.</li><li>For bridal and large group bookings, any advance and cancellation terms are agreed in writing when the booking is confirmed.</li><li>If the beautician has already travelled to you, a visiting charge may apply.</li></ul>
<h2>If we need to change</h2>
<p>If we ever have to reschedule, we will tell you as early as we can and offer the nearest available time.</p>`,
  ),
  legal(
    "cookies",
    "Cookie Policy",
    "Which cookies the AVNI website uses.",
    `<h2>Essential cookies</h2>
<p>The website uses a small number of cookies that it needs to work, for example to keep the site secure. These do not track you.</p>
<h2>Analytics</h2>
<p>If analytics is switched on, we ask for your permission first. You can change your choice at any time using “Cookie settings” in the footer.</p>`,
  ),
];

export const MANAGED_PAGES = [ABOUT_PAGE, ...LEGAL_PAGES];
