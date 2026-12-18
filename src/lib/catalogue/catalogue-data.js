/**
 * Avni Glam service catalogue — the starting data for all 30 categories (used by prisma/seed-services.js).
 * After the first seed, everything here is edited in Admin > Services and Admin > Categories; this file
 * is not read by the live site.
 *
 * Format
 * - category.defaults: text every service in the category starts with (duration, benefits, what is
 *   included, who it suits, preparation, aftercare). A service can override any of these.
 * - service: [name, priceFrom (₹, shown as "Starting from"), summary, options?]
 *   options: { slug, duration, featured, isPackage, benefits, includes, suitableFor, description }
 * - "@slug" in a services list: the service already exists in another category and is also listed
 *   here (one page per service, no duplicates).
 *
 * Prices are sample "starting from" figures for the owner to edit before launch.
 */

export const CATEGORIES = [
  // ------------------------------------------------------------------ 01
  {
    slug: "facial",
    name: "Facial Services",
    group: "FACE_SKIN",
    tagline: "Deep cleansing, glow and calm skin, done on your own sofa.",
    intro:
      "From a quick basic facial before a busy week to a gold or Korean facial before a function, every facial starts with a short skin check so the products suit your skin type. We bring the steamer, fresh towels, sealed products and a clean disposable kit.",
    defaults: {
      duration: "60–75 min",
      benefits: [
        "Removes dirt, oil and dead skin that daily washing leaves behind",
        "Leaves skin softer, brighter and better hydrated",
        "Relaxing face, neck and shoulder massage",
        "Helps makeup sit smoothly for events",
      ],
      includes: [
        "Skin check and product selection",
        "Cleansing and exfoliation",
        "Steam and gentle blackhead removal",
        "Face massage",
        "Face pack and finishing moisturiser",
      ],
      suitableFor: ["All skin types (we adjust products to yours)", "Anyone wanting a monthly skin routine", "Pre-event glow"],
      preparation:
        "Come with a clean face, no makeup. Tell us about any skin allergies, active acne or recent treatments such as peels or retinol. Keep a chair near a power point and a small table free.",
      aftercare:
        "Avoid makeup, steam, swimming and direct sun for 12 hours. Use a gentle cleanser and sunscreen for the next two days. Do not scrub or bleach for 48 hours.",
    },
    services: [
      ["Basic Facial", 599, "A simple cleanse, scrub, massage and pack to refresh tired, dull skin.", { featured: true, duration: "45–60 min" }],
      ["Fruit Facial", 699, "Fruit-extract products for a light, fresh glow on normal and combination skin."],
      ["Gold Facial", 1199, "A rich gold facial for a warm, radiant finish before parties and functions.", { featured: true }],
      ["Diamond Facial", 1499, "Fine exfoliation and a polishing massage for a smooth, luminous look."],
      ["Pearl Facial", 1199, "Soothing pearl-based products for an even, soft glow."],
      ["Anti-Ageing Facial", 1799, "Firming massage and hydrating layers that focus on fine lines and tired skin.", { duration: "75–90 min" }],
      ["Hydrating Facial", 1299, "Layers of moisture for dry, stretched or dehydrated skin."],
      ["Deep Cleansing Facial", 999, "Extra time on pores, blackheads and oil for congested skin."],
      ["Acne Care Facial", 1199, "A gentle, non-irritating facial for oily and acne-prone skin.", { suitableFor: ["Oily and acne-prone skin", "Skin with open pores", "Teenagers and adults with breakouts"] }],
      ["Brightening Facial", 1299, "Targets dullness and uneven tone for a more even, brighter face."],
      ["De-Tan Facial", 899, "Lifts sun tan from the face and neck after travel or summer days."],
      ["Cleanup", 449, "A quick 30-minute cleanse, scrub and pack when a full facial is too much.", { duration: "30–40 min" }],
      ["Korean Facial", 1999, "Multi-step hydration routine for a dewy, glass-skin finish.", { featured: true, duration: "75–90 min" }],
    ],
  },
  // ------------------------------------------------------------------ 02
  {
    slug: "eyebrow",
    name: "Eyebrow Services",
    group: "FACE_SKIN",
    tagline: "Clean, balanced brows that frame your face.",
    intro:
      "Brows change the whole face. Our beautician studies your natural arch before shaping, so the result looks like you, only neater. Threading uses a fresh thread for every client.",
    defaults: {
      duration: "10–20 min",
      benefits: ["Neat, symmetrical brows", "Shape that suits your face", "Precise result with fresh thread"],
      includes: ["Brow mapping", "Shaping or cleanup", "Soothing gel or toner afterwards"],
      suitableFor: ["Everyone wanting tidy brows", "Regular monthly upkeep", "Before events and photos"],
      preparation: "Avoid plucking for two weeks so we have hair to shape. Tell us if you use retinol or acne creams on the face.",
      aftercare: "Skip makeup on the brow area and avoid steam or sun for a few hours. Mild redness settles within an hour.",
    },
    services: [
      ["Eyebrow Threading", 49, "Classic thread shaping for clean, defined brows.", { featured: true }],
      ["Eyebrow Shaping", 99, "A full re-shape when brows have grown out or need a new arch."],
      ["Eyebrow Cleanup", 49, "Tidies stray hairs and keeps your current shape."],
      ["Upper Eyebrow", 39, "Cleans the area above the brow for a sharper line."],
      ["Brow Tinting", 349, "Semi-permanent tint that makes light or sparse brows look fuller.", { duration: "20–30 min" }],
      ["Brow Grooming", 199, "Trim, shape and set brows so they stay neat all day."],
    ],
  },
  // ------------------------------------------------------------------ 03
  {
    slug: "eyelash",
    name: "Eyelash Services",
    group: "FACE_SKIN",
    tagline: "Lifted, defined lashes without daily mascara.",
    intro:
      "Lash services are gentle but need steady hands, so we book enough time for each one. We use lash products from sealed packs and patch-test on request.",
    defaults: {
      duration: "45–60 min",
      benefits: ["Fuller-looking lashes", "Less time with mascara and curlers", "Eyes look brighter in photos"],
      includes: ["Lash check", "Under-eye pads", "Application or treatment", "Aftercare advice"],
      suitableFor: ["Short, straight or light lashes", "Brides and event guests", "Anyone who wants low-effort mornings"],
      preparation: "Come without eye makeup or contact lenses. Tell us about eye allergies or recent eye surgery. A patch test 24 hours before is advised for tints.",
      aftercare: "Keep lashes dry for 24 hours, do not rub your eyes and avoid oil-based removers near the lashes.",
    },
    services: [
      ["Eyelash Tinting", 399, "Darkens light lashes for a natural, mascara-like look.", { duration: "20–30 min" }],
      ["Eyelash Lifting", 1299, "Curls and lifts natural lashes for about six weeks.", { slug: "lash-lift" }],
      ["Eyelash Extension", 1999, "Individual extensions for length and volume, classic or hybrid.", { featured: true, duration: "90–120 min" }],
      ["Lash Removal", 499, "Safe removal of old extensions without pulling natural lashes.", { duration: "20–30 min" }],
    ],
  },
  // ------------------------------------------------------------------ 04
  {
    slug: "makeup",
    name: "Makeup Services",
    group: "MAKEUP",
    tagline: "Looks for every function, done where you are getting ready.",
    intro:
      "Makeup at home means no travel in an outfit, no waiting at the salon and photos taken right where you are ready. Tell us the outfit, the event and the time, and the artist plans skin prep, base, eyes and lips around it.",
    defaults: {
      duration: "60–90 min",
      benefits: ["Long-wearing base that suits your skin tone", "Look planned around your outfit and event", "Getting ready at home, without rushing"],
      includes: ["Skin prep and primer", "Base, contour and highlight", "Eye makeup and lashes", "Lip colour", "Setting spray"],
      suitableFor: ["Weddings, parties and family functions", "Guests, bridesmaids and family members", "Photoshoots"],
      preparation:
        "Clean, moisturised face and washed, dry hair. Share outfit photos and the event time when you book. Keep a chair near good daylight or a bright light.",
      aftercare: "Remove makeup with an oil cleanser or micellar water before sleeping, then cleanse and moisturise.",
    },
    services: [
      ["Party Makeup", 1999, "Polished makeup for parties, sangeet and evening events.", { featured: true }],
      ["Engagement Makeup", 4999, "A soft, elegant look that photographs well for your ring ceremony.", { duration: "90–120 min" }],
      ["Bridal Makeup", 9999, "Your wedding-day look, planned with you and finished with draping help.", {
          featured: true,
          duration: "3–4 hours",
          isPackage: true,
          includes: [
            "Look planned with you around outfit and jewellery",
            "Skin prep, HD base and contouring",
            "Eye makeup with lashes",
            "Dupatta and jewellery setting",
            "Touch-up kit",
          ],
        }],
      ["HD Makeup", 4999, "High-definition products for a smooth, camera-ready finish.", { duration: "90–120 min" }],
      ["Airbrush Makeup", 7999, "Lightweight, long-wearing airbrush base for a flawless look.", { duration: "90–120 min" }],
      ["Reception Makeup", 5999, "A glamorous evening look that holds up through the night.", { duration: "90–120 min" }],
      ["Festive Makeup", 1499, "Festival-ready makeup for Diwali, Karwa Chauth, Eid and more."],
      ["Natural Makeup", 1299, "Fresh, skin-like makeup for daytime functions and office events.", { duration: "45–60 min" }],
      ["Photoshoot Makeup", 2999, "Makeup planned for lights and camera, with touch-ups between looks."],
      ["Cocktail Makeup", 2499, "Bold eyes or a statement lip for cocktail nights."],
      ["Guest Makeup", 1499, "Quick, polished makeup for wedding guests and family members.", { duration: "45–60 min" }],
    ],
  },
  // ------------------------------------------------------------------ 05
  {
    slug: "hair-styling",
    name: "Hair Styling",
    group: "HAIR",
    tagline: "Blow-dries, curls, buns and braids that last through the event.",
    intro:
      "We style your hair at home with our own tools, pins and products. Tell us your outfit and the look you like, or share a reference picture, and we will plan a style that suits your hair length and texture.",
    defaults: {
      duration: "30–60 min",
      benefits: ["Style that holds through the event", "Heat protection on every heated style", "Planned around your outfit"],
      includes: ["Hair prep and heat protection", "Styling with our own tools", "Pins, spray and finishing serum"],
      suitableFor: ["Parties, weddings and festivals", "Photoshoots", "Everyday blow-dries"],
      preparation: "Wash your hair the night before and dry it fully, without oil. Share a reference picture and your accessories.",
      aftercare: "Sleep on a silk pillowcase or loose bun to keep curls. Brush out spray gently and use conditioner at the next wash.",
    },
    services: [
      ["Hair Straightening (Styling)", 699, "Sleek, straight hair with a flat iron, for the day or evening.", { slug: "hair-straightening-styling" }],
      ["Hair Curling", 799, "Soft waves or defined curls with heat protection."],
      ["Blow Dry", 599, "Smooth, bouncy blow-dry for a polished everyday look.", { featured: true }],
      ["Hair Ironing", 599, "A quick iron finish for smooth, frizz-free hair.", { duration: "30–40 min" }],
      ["Party Hairstyle", 999, "Open, half-up or pinned styles to match your party outfit.", { featured: true }],
      ["Bridal Hairstyle", 2999, "Bridal bun or open style with floral or jewellery placement.", { duration: "60–90 min" }],
      ["Bun Hairstyle", 899, "Classic, messy or textured buns that stay put."],
      ["Braids", 699, "Fishtail, Dutch, French and side braids."],
      ["Hair Updo", 1199, "Elegant updos for sarees, gowns and formal events."],
    ],
  },
  // ------------------------------------------------------------------ 06
  {
    slug: "hair-care",
    name: "Hair Care",
    group: "HAIR",
    tagline: "Nourishing treatments for soft, healthy hair.",
    intro:
      "Hair care treatments are relaxing as well as useful. We wash, treat and condition at home using a portable basin or your own washroom, and leave everything as we found it.",
    defaults: {
      duration: "45–60 min",
      benefits: ["Softer, smoother hair", "Less frizz and dryness", "Relaxing scalp massage"],
      includes: ["Hair and scalp check", "Treatment application", "Massage", "Wash and conditioning", "Towel or blow dry"],
      suitableFor: ["Dry, frizzy or coloured hair", "Hair stressed by heat styling", "Anyone needing a relaxing break"],
      preparation: "No special preparation. Tell us about scalp conditions or recent chemical treatments.",
      aftercare: "Avoid heat styling for a day and use a mild, sulphate-free shampoo for the best result.",
    },
    services: [
      ["Hair Spa", 999, "Deep-conditioning hair spa with steam and massage for soft, shiny hair.", { featured: true }],
      ["Hair Mask", 699, "A focused mask treatment for dry or damaged lengths.", { duration: "30–45 min" }],
      ["Hair Conditioning", 499, "Conditioning treatment that detangles and adds shine.", { duration: "30–40 min" }],
      ["Hair Oil Treatment", 499, "Warm oil massage for the scalp and lengths."],
      ["Scalp Care", 899, "Cleansing and soothing treatment for oily, flaky or itchy scalps."],
      ["Hair Wash", 299, "Shampoo, conditioner and a towel dry at home.", { duration: "20–30 min" }],
    ],
  },
  // ------------------------------------------------------------------ 07
  {
    slug: "hair-colouring",
    name: "Hair Colouring",
    group: "HAIR",
    tagline: "Global colour, root touch-ups and highlights at home.",
    intro:
      "Colour is planned after a short consultation and a patch test. We protect your floor and furniture, and use ammonia-free options where your hair allows.",
    defaults: {
      duration: "60–120 min",
      benefits: ["Even, rich colour", "Covers greys", "Shade chosen with you"],
      includes: ["Consultation and shade selection", "Patch test (24 hours before)", "Colour application", "Rinse and conditioning"],
      suitableFor: ["Grey coverage", "A change of look", "Refreshing faded colour"],
      preparation: "Do a patch test 24 hours before. Do not wash hair on the day; natural scalp oil protects the skin.",
      aftercare: "Wait 48 hours before shampooing. Use colour-safe shampoo and limit hot water and heat styling.",
    },
    services: [
      ["Global Hair Colour", 1999, "One shade from root to tip for full, even colour."],
      ["Root Touch-Up", 899, "Covers regrowth and greys at the roots.", { duration: "45–60 min" }],
      ["Highlights", 2999, "Lighter strands placed to add dimension and brightness."],
      ["Balayage", 4999, "Hand-painted, soft, natural-looking colour.", { duration: "2–3 hours" }],
      ["Fashion Hair Colour", 3499, "Burgundy, copper, pastel and other fashion shades."],
    ],
  },
  // ------------------------------------------------------------------ 08
  {
    slug: "haircut",
    name: "Haircut Services",
    group: "HAIR",
    tagline: "Fresh cuts and trims without leaving home.",
    intro:
      "We cut on a sheet in a corner of your room and clean up every strand afterwards. Bring a reference picture or ask us what would suit your face and hair texture.",
    defaults: {
      duration: "30–45 min",
      benefits: ["Shape that suits your face", "Removes split ends", "No travel or waiting"],
      includes: ["Consultation", "Cut with clean tools", "Basic blow dry or styling", "Clean-up of the area"],
      suitableFor: ["Women and girls of all ages", "Regular trims", "A new look"],
      preparation: "Wash your hair on the day or the evening before. Keep a reference picture ready.",
      aftercare: "Trim every 6–8 weeks to keep the shape.",
    },
    services: [
      ["Basic Haircut", 399, "A simple, straight or rounded cut."],
      ["Layer Cut", 699, "Layers for movement, volume and lighter hair."],
      ["U Cut", 499, "A soft U-shaped back line."],
      ["V Cut", 499, "A defined V-shaped back line."],
      ["Bob Cut", 799, "Classic, blunt or layered bob."],
      ["Bangs / Fringes", 299, "Curtain bangs, side fringe or blunt fringe.", { slug: "bangs-fringes", duration: "15–20 min" }],
      ["Hair Trimming", 249, "Removes split ends while keeping your length.", { duration: "15–20 min" }],
    ],
  },
  // ------------------------------------------------------------------ 09
  {
    slug: "waxing",
    name: "Waxing Services",
    group: "BODY",
    tagline: "Smooth skin with fresh wax and single-use strips.",
    intro:
      "Waxing at home is private and comfortable. We use honey, chocolate or rica wax as you prefer, fresh spatulas for every dip and single-use strips, and finish with a soothing lotion.",
    defaults: {
      duration: "20–40 min",
      benefits: ["Smooth skin for three to four weeks", "Finer regrowth over time", "Private, at home"],
      includes: ["Skin cleanse", "Choice of honey, chocolate or rica wax", "Single-use strips and spatulas", "Soothing after-wax lotion"],
      suitableFor: ["Regular hair removal", "Before holidays and events", "Sensitive skin (with rica wax)"],
      preparation: "Hair should be about 5 mm long (around two weeks after shaving). Skip lotions and oils on the day. Do not exfoliate 24 hours before.",
      aftercare: "Avoid hot showers, sun, swimming and tight clothes for 24 hours. Exfoliate gently from the third day to prevent ingrown hair.",
    },
    services: [
      ["Full Body Waxing", 1799, "Arms, legs, underarms, back and stomach in one session.", { featured: true, duration: "90–120 min" }],
      ["Full Arms Waxing", 349, "Both arms from shoulder to fingers."],
      ["Half Arms Waxing", 199, "Both forearms, elbow to fingers.", { duration: "15–20 min" }],
      ["Full Legs Waxing", 499, "Both legs from thigh to toe."],
      ["Half Legs Waxing", 299, "Both legs from knee to toe."],
      ["Underarms Waxing", 99, "Quick, clean underarm wax.", { duration: "10 min" }],
      ["Upper Lip Waxing", 49, "Gentle wax for the upper lip.", { duration: "5–10 min" }],
      ["Chin Waxing", 49, "Removes chin hair quickly.", { duration: "5–10 min" }],
      ["Face Waxing", 299, "Full face wax with gentle rica wax.", { duration: "20–30 min" }],
      ["Back Waxing", 399, "Full back wax."],
      ["Stomach Waxing", 299, "Stomach and navel area."],
      ["Bikini Waxing", 799, "Bikini line wax, done privately and hygienically.", { duration: "30–40 min" }],
    ],
  },
  // ------------------------------------------------------------------ 10
  {
    slug: "threading",
    name: "Threading Services",
    group: "FACE_SKIN",
    tagline: "Precise facial hair removal with fresh thread.",
    intro: "Threading is quick, precise and kind to sensitive facial skin. A new thread is used for every client.",
    defaults: {
      duration: "5–15 min",
      benefits: ["Precise result", "No chemicals on the skin", "Quick and affordable"],
      includes: ["Fresh thread", "Threading", "Toner or soothing gel"],
      suitableFor: ["Sensitive facial skin", "Regular upkeep", "Combining with a facial or cleanup"],
      preparation: "Come with a clean face, no makeup.",
      aftercare: "Avoid makeup and sun on the area for a few hours.",
    },
    services: [
      ["Upper Lip Threading", 39, "Quick threading for the upper lip."],
      ["Chin Threading", 39, "Threading for the chin."],
      ["Forehead Threading", 49, "Removes fine forehead hair."],
      ["Full Face Threading", 249, "Brows, upper lip, chin, forehead and sides.", { duration: "20–30 min" }],
      ["Side Locks Threading", 79, "Cleans the sides of the face."],
      ["Neck Threading", 79, "Removes fine hair on the neck."],
    ],
  },
  // ------------------------------------------------------------------ 11
  {
    slug: "manicure",
    name: "Manicure Services",
    group: "NAILS",
    tagline: "Neat nails and soft hands.",
    intro: "Every manicure uses sterilised metal tools and fresh files and buffers. We set up on a small table with a towel and leave no mess behind.",
    defaults: {
      duration: "40–60 min",
      benefits: ["Clean, shaped nails", "Softer hands and cuticles", "Relaxing hand massage"],
      includes: ["Nail cut, shape and buff", "Soak and cuticle care", "Scrub and massage", "Polish of your choice"],
      suitableFor: ["Everyday upkeep", "Before events", "Dry hands and cuticles"],
      preparation: "Remove old polish if you can. Choose your colour or ask us to bring options.",
      aftercare: "Let regular polish dry for 30 minutes. Use cuticle oil and hand cream daily.",
    },
    services: [
      ["Basic Manicure", 399, "Cut, shape, cuticle care and polish.", { featured: true }],
      ["Spa Manicure", 699, "Manicure with soak, scrub, mask and a longer massage."],
      ["Gel Manicure", 999, "Gel polish cured under a lamp, glossy for two to three weeks."],
      ["French Manicure", 799, "Classic white tips on a soft pink base."],
      ["Nail Shaping", 149, "Cut, file and shape only.", { duration: "15–20 min" }],
      ["Nail Polish Application", 149, "Neat polish application in your colour.", { duration: "15 min" }],
    ],
  },
  // ------------------------------------------------------------------ 12
  {
    slug: "pedicure",
    name: "Pedicure Services",
    group: "NAILS",
    tagline: "Soft heels and tidy toes, with a foot soak at home.",
    intro: "We bring a foot tub, sterilised tools and single-use files. Sit back on your sofa while we take care of your feet.",
    defaults: {
      duration: "45–60 min",
      benefits: ["Softer heels and feet", "Clean, shaped toenails", "Relaxing foot massage"],
      includes: ["Warm foot soak", "Nail cut and shape", "Cuticle care", "Heel and foot scrub", "Massage and polish"],
      suitableFor: ["Dry or cracked heels", "Regular foot care", "Before holidays and events"],
      preparation: "Remove old polish if possible. Wear open footwear if you want polish to stay perfect.",
      aftercare: "Moisturise your feet every night and wear socks after applying foot cream.",
    },
    services: [
      ["Basic Pedicure", 499, "Soak, nail care, scrub and polish.", { featured: true }],
      ["Spa Pedicure", 799, "Pedicure with mask, scrub and a longer massage."],
      ["Luxury Pedicure", 1199, "Our most pampering pedicure with paraffin-style care for dry heels.", { duration: "60–75 min" }],
      ["Gel Pedicure", 1099, "Pedicure finished with long-lasting gel polish."],
      ["Foot Scrubbing", 299, "Exfoliation for rough heels and soles.", { duration: "20–30 min" }],
      ["Foot Care", 399, "Focused care for cracked heels and dry skin.", { duration: "30 min" }],
    ],
  },
  // ------------------------------------------------------------------ 13
  {
    slug: "nail-art",
    name: "Nail Art & Extensions",
    group: "NAILS",
    tagline: "Extensions, gel and nail art in the designs you love.",
    intro: "Show us a reference picture or pick from our design book. We prepare your natural nails carefully so extensions sit well and come off cleanly later.",
    defaults: {
      duration: "60–120 min",
      benefits: ["Longer, stronger-looking nails", "Designs to match your outfit", "Long-lasting finish"],
      includes: ["Nail prep", "Extensions or gel as booked", "Design work", "Finishing oil"],
      suitableFor: ["Weddings and parties", "Short or weak nails", "Anyone who loves nail art"],
      preparation: "Come with clean nails, no polish. Share your design reference when booking.",
      aftercare: "Avoid using nails as tools. Book a refill in two to three weeks and removal by a professional.",
    },
    services: [
      ["Nail Extensions", 1499, "Length and shape with gel or acrylic extensions.", { featured: true }],
      ["Acrylic Nails", 1499, "Durable acrylic nails in your chosen shape."],
      ["Gel Nails", 1299, "Flexible gel overlays or extensions with a natural feel."],
      ["French Nail Art", 599, "Classic or coloured French tips.", { duration: "30–45 min" }],
      ["Nail Art Designs", 399, "Hand-painted art, stones, foils and chrome, priced by design.", { duration: "30–60 min" }],
      ["Nail Refill", 799, "Refill for gel or acrylic extensions.", { duration: "45–60 min" }],
      ["Nail Removal", 399, "Safe removal of gel or acrylic nails.", { duration: "30–40 min" }],
    ],
  },
  // ------------------------------------------------------------------ 14
  {
    slug: "bleach",
    name: "Bleach Services",
    group: "FACE_SKIN",
    tagline: "Lightens fine hair and evens out tone.",
    intro: "Bleach lightens fine hair so it blends with the skin. We patch-test first and use gentle, mild-strength creams.",
    defaults: {
      duration: "15–30 min",
      benefits: ["Fine hair blends with skin", "Skin looks more even", "Quick results"],
      includes: ["Patch test", "Cleanse", "Bleach application", "Removal and soothing pack"],
      suitableFor: ["Fine facial or body hair", "Before events", "Uneven tone from tanning"],
      preparation: "Do not wax, thread or scrub the area 24 hours before. Tell us about sensitive skin.",
      aftercare: "Avoid sun and soap on the area for 12 hours. Use a gentle moisturiser.",
    },
    services: [
      ["Face Bleach", 299, "Gentle bleach for the face."],
      ["Full Arms Bleach", 399, "Bleach for both arms."],
      ["Full Legs Bleach", 599, "Bleach for both legs."],
      ["Neck Bleach", 199, "Bleach for the neck and nape."],
      ["Back Bleach", 499, "Bleach for the full back."],
      ["Body Bleach", 1499, "Arms, legs, back and stomach.", { duration: "60–75 min" }],
    ],
  },
  // ------------------------------------------------------------------ 15
  {
    slug: "de-tan",
    name: "De-Tan Services",
    group: "FACE_SKIN",
    tagline: "Lifts sun tan and brings back your natural tone.",
    intro: "De-tan packs loosen tanned dead skin and calm sun-stressed skin. A good choice after travel, summer or before an event.",
    defaults: {
      duration: "20–40 min",
      benefits: ["Reduces sun tan", "Brighter, more even skin", "Cooling and soothing"],
      includes: ["Cleanse", "Exfoliation", "De-tan pack", "Moisturiser"],
      suitableFor: ["Tanned face, neck, hands or legs", "After holidays", "Before functions"],
      preparation: "Avoid waxing or bleaching the same area 24 hours before.",
      aftercare: "Use sunscreen daily and avoid long sun exposure for two days.",
    },
    services: [
      ["Face De-Tan", 399, "De-tan pack for the face."],
      ["Neck De-Tan", 249, "De-tan for neck and nape."],
      ["Hand De-Tan", 349, "De-tan for both hands and arms."],
      ["Leg De-Tan", 449, "De-tan for both legs."],
      ["Full Body De-Tan", 1499, "Face, neck, arms, legs and back.", { duration: "60–90 min" }],
    ],
  },
  // ------------------------------------------------------------------ 16
  {
    slug: "body-polishing",
    name: "Body Polishing",
    group: "BODY",
    tagline: "Scrub, polish and glow from shoulders to toes.",
    intro: "Body polishing removes dull skin and leaves it smooth and glowing. Popular before weddings and holidays.",
    defaults: {
      duration: "45–90 min",
      benefits: ["Smooth, glowing skin", "Removes dead skin and dullness", "Deeply moisturised finish"],
      includes: ["Body scrub", "Polishing pack", "Wipe-down or shower", "Moisturising massage"],
      suitableFor: ["Pre-wedding prep", "Dry or dull skin", "Before holidays"],
      preparation: "Do not wax or shave on the day. Keep a bathroom free for rinsing.",
      aftercare: "Avoid sun and harsh soaps for a day. Moisturise daily to keep the glow.",
    },
    services: [
      ["Full Body Polishing", 2499, "Head-to-toe scrub and polish for an even glow.", { featured: true, duration: "75–90 min" }],
      ["Hand Polishing", 699, "Polish for both arms and hands.", { duration: "30 min" }],
      ["Leg Polishing", 899, "Polish for both legs.", { duration: "30–40 min" }],
      ["Back Polishing", 999, "Scrub and polish for the back.", { duration: "40 min" }],
    ],
  },
  // ------------------------------------------------------------------ 17
  {
    slug: "body-massage",
    name: "Body Massage",
    group: "BODY",
    tagline: "Relaxing massage by women therapists, at home.",
    intro:
      "Our relaxation massages are for comfort and stress relief, not medical treatment. Tell us about any health conditions, pregnancy or injuries before booking.",
    defaults: {
      duration: "30–60 min",
      benefits: ["Relaxes tight muscles", "Eases everyday stress", "Better sleep and mood"],
      includes: ["Choice of oil", "Massage of the booked area", "Fresh towels and sheets"],
      suitableFor: ["Busy days and long work hours", "Tired legs and shoulders", "A calm evening at home"],
      preparation: "Eat a light meal at least an hour before. Keep a bed or mat with space around it.",
      aftercare: "Drink water and rest. Wait an hour before a hot shower.",
    },
    services: [
      ["Relaxation Massage", 1499, "A full-body, slow-paced massage for deep relaxation.", { duration: "60 min", featured: true }],
      ["Head Massage", 349, "Warm oil head massage that eases tension.", { duration: "20–30 min" }],
      ["Foot Massage", 399, "Foot and calf massage for tired legs.", { duration: "30 min" }],
      ["Hand Massage", 299, "Hand and forearm massage.", { duration: "20 min" }],
      ["Shoulder Massage", 449, "Neck and shoulder massage for desk-work tension.", { duration: "30 min" }],
      ["Back Massage", 699, "Full back massage.", { duration: "30–40 min" }],
    ],
  },
  // ------------------------------------------------------------------ 18
  {
    slug: "skin-care",
    name: "Skin Care",
    group: "FACE_SKIN",
    tagline: "Targeted care for hydration, tone and texture.",
    intro:
      "Skin care services focus on one goal at a time: hydration, brightness or smoother texture. These are cosmetic treatments; for skin conditions please see a dermatologist.",
    defaults: {
      duration: "30–60 min",
      benefits: ["Treats one skin concern at a time", "Simple advice for your routine", "Visible freshness after one session"],
      includes: ["Skin check", "Treatment", "Moisturiser and sunscreen"],
      suitableFor: ["Dull, dry or uneven skin", "A routine between facials", "Before events"],
      preparation: "Come with a clean face. Tell us about active treatments such as retinol or peels.",
      aftercare: "Use sunscreen and a gentle cleanser for two days.",
    },
    services: [
      ["Skin Consultation", 199, "A short check of your skin type with simple routine advice.", { duration: "15–20 min" }],
      ["Skin Hydration Treatment", 999, "Layers of hydration for dry, tight skin."],
      ["Skin Brightening Treatment", 1199, "Focuses on dullness and uneven tone."],
      ["Exfoliation", 499, "Gentle exfoliation for smoother texture.", { duration: "20–30 min" }],
      ["Face Scrub", 299, "A quick face scrub to remove dead skin.", { duration: "15–20 min" }],
      ["Face Mask", 349, "A mask chosen for your skin type.", { duration: "20–30 min" }],
    ],
  },
  // ------------------------------------------------------------------ 19
  {
    slug: "bridal-packages",
    name: "Bridal Beauty Packages",
    group: "PACKAGES",
    tagline: "Everything for the bride, planned together.",
    intro:
      "Bridal packages bring the wedding-day look and the care before it into one plan. We meet or call you first to understand the functions, outfits and dates, then build the package around them.",
    defaults: {
      duration: "Depends on the package",
      benefits: ["One plan for all bridal services", "Look planned around your outfits", "Trial on request"],
      includes: ["Consultation call", "Services as listed in the package", "Touch-up kit on the day"],
      suitableFor: ["Brides", "Brides-to-be planning pre-wedding care"],
      preparation: "Book early, ideally six to eight weeks before the wedding, and share outfit and jewellery photos.",
      aftercare: "We will share a simple skin routine for the weeks before the wedding.",
    },
    services: [
      "@bridal-makeup",
      ["Pre-Bridal Facial", 1999, "A brightening facial timed one to two weeks before the wedding.", { duration: "75–90 min" }],
      ["Bridal Skin Care", 3999, "A series of skin sessions planned in the weeks before the wedding.", { duration: "Multiple sessions" }],
      "@bridal-hairstyle",
      ["Bridal Manicure", 999, "A luxurious manicure for photo-ready bridal hands.", { duration: "60 min" }],
      ["Bridal Pedicure", 1199, "Pampering pedicure for wedding-ready feet.", { duration: "60–75 min" }],
      [
        "Complete Bridal Package",
        24999,
        "Bridal makeup, hair, draping, pre-bridal facial, manicure, pedicure and waxing in one plan.",
        {
          featured: true,
          isPackage: true,
          duration: "Across several visits",
          includes: [
            "Planning call for all functions and outfits",
            "Pre-bridal facial and full body waxing",
            "Bridal manicure and pedicure",
            "Bridal makeup with lashes",
            "Bridal hairstyle and saree or lehenga draping",
            "Touch-up kit on the wedding day",
          ],
        },
      ],
    ],
  },
  // ------------------------------------------------------------------ 20
  {
    slug: "pre-bridal",
    name: "Pre-Bridal Services",
    group: "PACKAGES",
    tagline: "Glow-up care in the weeks before the wedding.",
    intro: "Pre-bridal care works best when it is spread over a few weeks. We plan the sessions so your skin is calm and glowing on the day.",
    defaults: {
      duration: "Depends on the service",
      benefits: ["Even, glowing skin for the wedding", "Spread over weeks so skin is calm on the day", "Everything at home"],
      includes: ["Planning call", "Sessions as booked"],
      suitableFor: ["Brides and grooms' family", "Anyone with a big event coming up"],
      preparation: "Start four to six weeks before the wedding. Avoid trying new skin products in the last two weeks.",
      aftercare: "Sleep well, drink water and keep up your sunscreen.",
    },
    services: [
      "@pre-bridal-facial",
      "@full-body-waxing",
      "@full-body-polishing",
      "@hair-spa",
      ["Manicure & Pedicure", 849, "Basic manicure and pedicure together in one visit.", { slug: "manicure-pedicure", duration: "90 min" }],
      "@full-body-de-tan",
      [
        "Complete Pre-Bridal Package",
        9999,
        "Facials, polishing, waxing, hair spa, manicure and pedicure spread over the weeks before the wedding.",
        {
          featured: true,
          isPackage: true,
          duration: "Across several visits",
          includes: [
            "Two pre-bridal facials, a few weeks apart",
            "Full body polishing and de-tan",
            "Full body waxing and threading",
            "Hair spa",
            "Manicure and pedicure",
          ],
        },
      ],
    ],
  },
  // ------------------------------------------------------------------ 21
  {
    slug: "party-packages",
    name: "Party & Occasion Packages",
    group: "PACKAGES",
    tagline: "Ready for the party in one visit.",
    intro: "Party packages combine the services you need before a function so one beautician can get you ready from start to finish.",
    defaults: {
      duration: "2–3 hours",
      benefits: ["Fully ready in one visit", "Better value than booking separately", "Planned around your event time"],
      includes: ["Services as listed", "Fresh, single-use kit"],
      suitableFor: ["Weddings, parties and festivals", "Family functions"],
      preparation: "Share your event time so we arrive with enough time to finish relaxed.",
      aftercare: "Remove makeup before sleeping.",
    },
    services: [
      "@party-makeup",
      "@party-hairstyle",
      ["Party Glow Facial", 999, "A quick-glow facial planned a day or two before your event.", { duration: "60 min" }],
      "@manicure-pedicure",
      [
        "Complete Party Package",
        3999,
        "Glow facial, party makeup, hairstyle, manicure and pedicure.",
        {
          featured: true,
          isPackage: true,
          duration: "3–4 hours",
          includes: ["Party glow facial", "Manicure and pedicure", "Party makeup with lashes", "Party hairstyle"],
        },
      ],
    ],
  },
  // ------------------------------------------------------------------ 22
  {
    slug: "saree-draping",
    name: "Saree Draping",
    group: "MAKEUP",
    tagline: "Neat pleats and secure draping for every style.",
    intro: "A well-draped saree feels secure all evening. We bring safety pins and can drape Nivi, Bengali, Gujarati, Maharashtrian and modern styles.",
    defaults: {
      duration: "20–40 min",
      benefits: ["Neat pleats that stay in place", "Comfortable, secure fit", "Style of your choice"],
      includes: ["Pleating and pinning", "Pallu setting", "Safety pins"],
      suitableFor: ["Weddings and functions", "Brides and family", "First-time saree wearers"],
      preparation: "Keep the saree ironed, with blouse, petticoat and footwear ready.",
      aftercare: "Remove pins carefully to protect the fabric.",
    },
    services: [
      ["Basic Saree Draping", 349, "Classic Nivi drape with neat pleats."],
      ["Bridal Saree Draping", 999, "Bridal saree or lehenga drape with dupatta setting.", { duration: "45–60 min" }],
      ["Party Saree Draping", 499, "Modern or pre-pleated drapes for parties."],
      ["Lehenga Draping", 599, "Lehenga and dupatta set neatly with pins."],
      ["Dupatta Styling", 299, "Dupatta set in your chosen style.", { duration: "15–20 min" }],
    ],
  },
  // ------------------------------------------------------------------ 23
  {
    slug: "head-hair-treatments",
    name: "Head & Hair Treatments",
    group: "HAIR",
    tagline: "Scalp care and calming head treatments.",
    intro: "Treatments for the scalp and hair that also help you unwind after a long week.",
    defaults: {
      duration: "30–60 min",
      benefits: ["Healthier-feeling scalp", "Softer hair", "Relaxation"],
      includes: ["Scalp check", "Treatment", "Massage", "Rinse if needed"],
      suitableFor: ["Dry, oily or itchy scalp", "Frizzy hair", "Stress relief"],
      preparation: "No special preparation.",
      aftercare: "Avoid heat styling for a day.",
    },
    services: [
      "@head-massage",
      "@hair-spa",
      "@hair-conditioning",
      ["Scalp Cleansing", 799, "A clarifying scalp cleanse for oily or flaky scalps."],
      ["Anti-Frizz Hair Treatment", 1499, "Smoothing treatment that tames frizz for weeks.", { duration: "60–90 min" }],
    ],
  },
  // ------------------------------------------------------------------ 24
  {
    slug: "face-care",
    name: "Upper Lip & Face Care",
    group: "FACE_SKIN",
    tagline: "Quick facial hair removal, waxing or threading.",
    intro: "Small services that make a big difference. Choose threading or rica wax depending on your skin and preference.",
    defaults: {
      duration: "5–20 min",
      benefits: ["Quick and precise", "Smooth finish", "Choice of thread or wax"],
      includes: ["Hair removal", "Soothing toner or gel"],
      suitableFor: ["Regular upkeep", "Before events"],
      preparation: "Clean face, no makeup.",
      aftercare: "No makeup or sun on the area for a few hours.",
    },
    services: [
      "@upper-lip-waxing",
      "@upper-lip-threading",
      "@chin-waxing",
      "@chin-threading",
      "@full-face-threading",
      ["Side Face Waxing", 149, "Rica wax for the sides of the face.", { duration: "10–15 min" }],
    ],
  },
  // ------------------------------------------------------------------ 25
  {
    slug: "hand-foot-care",
    name: "Hand & Foot Care",
    group: "NAILS",
    tagline: "Spa care for hands and feet.",
    intro: "For hands and feet that need care more than colour. Every visit uses sterilised tools and fresh files.",
    defaults: {
      duration: "20–45 min",
      benefits: ["Softer skin", "Healthier cuticles and nails", "Relaxing"],
      includes: ["Soak", "Treatment", "Massage", "Moisturiser"],
      suitableFor: ["Dry hands and feet", "Busy hands and long days standing"],
      preparation: "Remove old polish if possible.",
      aftercare: "Moisturise daily.",
    },
    services: [
      ["Hand Spa", 499, "Soak, scrub, mask and massage for soft hands.", { duration: "30–40 min" }],
      ["Foot Spa", 599, "Soak, scrub, mask and massage for tired feet.", { duration: "40 min" }],
      ["Hand Scrubbing", 249, "Exfoliation for rough hands.", { duration: "15–20 min" }],
      "@foot-scrubbing",
      ["Cuticle Care", 199, "Cuticle cleanup and nourishing oil.", { duration: "15–20 min" }],
      ["Nail Care", 249, "Nail strengthening treatment and shaping.", { duration: "20 min" }],
    ],
  },
  // ------------------------------------------------------------------ 26
  {
    slug: "back-body-care",
    name: "Back & Body Care",
    group: "BODY",
    tagline: "Care for the places you cannot reach.",
    intro: "Back treatments are perfect before backless blouses and gowns. We cleanse, exfoliate and treat the back for a smooth finish.",
    defaults: {
      duration: "30–45 min",
      benefits: ["Clearer, smoother back", "Even tone", "Ready for backless outfits"],
      includes: ["Cleanse", "Treatment", "Moisturiser"],
      suitableFor: ["Before weddings and parties", "Rough or tanned back"],
      preparation: "Keep a bathroom free for rinsing.",
      aftercare: "Avoid tight clothing and sun for a day.",
    },
    services: [
      ["Back Facial", 999, "A facial for the back: cleanse, steam, extraction and pack.", { duration: "45–60 min" }],
      ["Back Cleansing", 499, "Deep cleanse for the back."],
      ["Back Scrubbing", 449, "Exfoliating scrub for the back."],
      ["Back De-Tan", 549, "De-tan pack for the back."],
      ["Body Exfoliation", 1299, "Full body exfoliation for smoother skin.", { duration: "45–60 min" }],
    ],
  },
  // ------------------------------------------------------------------ 27
  {
    slug: "brow-lash-styling",
    name: "Eyebrow & Lash Styling",
    group: "FACE_SKIN",
    tagline: "Defined brows and lifted lashes, styled together.",
    intro: "Brow and lash styling services that frame the eyes. Book them together for a matched look.",
    defaults: {
      duration: "30–60 min",
      benefits: ["Frames the eyes", "Low-maintenance look for weeks", "Looks natural"],
      includes: ["Consultation", "Styling", "Aftercare advice"],
      suitableFor: ["Light or sparse brows and lashes", "Brides and event guests"],
      preparation: "Come without eye makeup. A patch test is advised for tints and lamination.",
      aftercare: "Keep the area dry for 24 hours.",
    },
    services: [
      "@eyebrow-shaping",
      "@brow-tinting",
      ["Brow Lamination", 1299, "Sets brow hairs in a brushed-up, fuller shape for weeks.", { duration: "45–60 min" }],
      "@lash-lift",
      "@eyelash-tinting",
    ],
  },
  // ------------------------------------------------------------------ 28
  {
    slug: "grooming",
    name: "Grooming Services",
    group: "BODY",
    tagline: "Quick grooming for a neat, fresh look.",
    intro: "Everyday grooming in a single short visit. Good for busy weeks when you only need the basics.",
    defaults: {
      duration: "20–45 min",
      benefits: ["Neat and fresh", "Quick visit", "Affordable"],
      includes: ["Services as listed"],
      suitableFor: ["Regular upkeep", "Busy schedules"],
      preparation: "Clean face, washed hair.",
      aftercare: "Moisturise and use sunscreen.",
    },
    services: [
      ["Basic Face Cleanup", 399, "Cleanse, scrub and pack for a fresh face.", { duration: "30 min" }],
      "@brow-grooming",
      ["Upper Lip Grooming", 49, "Upper lip threading or wax, as you prefer.", { duration: "5–10 min" }],
      ["Hair Removal", 299, "Quick hair removal for small areas, thread or wax.", { duration: "15–30 min" }],
      ["Basic Hair Styling", 399, "A simple blow-dry or iron finish.", { duration: "20–30 min" }],
    ],
  },
  // ------------------------------------------------------------------ 29
  {
    slug: "special-occasion",
    name: "Special Occasion Beauty",
    group: "MAKEUP",
    tagline: "Birthdays, anniversaries and festivals, done beautifully.",
    intro: "Looks for life's smaller celebrations, from a birthday dinner to an anniversary party.",
    defaults: {
      duration: "45–90 min",
      benefits: ["Ready at home", "Look planned around your outfit", "Photos that look like you"],
      includes: ["Skin prep", "Makeup or styling as booked", "Setting spray"],
      suitableFor: ["Birthdays and anniversaries", "Festivals", "Family dinners"],
      preparation: "Share outfit details and the event time when you book.",
      aftercare: "Remove makeup before sleeping.",
    },
    services: [
      ["Birthday Makeup", 1799, "Fun, polished makeup for your birthday."],
      ["Anniversary Makeup", 1999, "A romantic, elegant look for your anniversary."],
      "@festive-makeup",
      ["Wedding Guest Makeup", 1799, "Makeup and finishing for wedding guests."],
      ["Special Event Hairstyling", 899, "A hairstyle for your special day.", { duration: "30–60 min" }],
    ],
  },
  // ------------------------------------------------------------------ 30
  {
    slug: "beauty-packages",
    name: "Complete Beauty Packages",
    group: "PACKAGES",
    tagline: "Combos that save time and money.",
    intro: "Our most booked combinations in one visit. Mix and match more services when you enquire.",
    defaults: {
      duration: "1–3 hours",
      benefits: ["Better value than single services", "One visit for several needs", "Easy to book"],
      includes: ["Services as listed", "Fresh, single-use kit"],
      suitableFor: ["Monthly self-care", "Before events and holidays"],
      preparation: "Tell us your skin and hair concerns when you book.",
      aftercare: "Follow the aftercare for each service; we will remind you on the day.",
    },
    services: [
      ["Facial + Cleanup", 999, "A facial and a cleanup, ideal for two people or before an event.", { slug: "facial-and-cleanup", isPackage: true }],
      ["Waxing + Threading", 699, "Full arms, half legs, underarms, brows and upper lip.", { slug: "waxing-and-threading", isPackage: true }],
      "@manicure-pedicure",
      ["Hair Spa + Hair Styling", 1499, "Hair spa followed by a blow-dry or styling.", { slug: "hair-spa-and-styling", isPackage: true }],
      [
        "Complete Beauty Care Package",
        2999,
        "Facial, waxing, threading, manicure and pedicure in one relaxed visit.",
        {
          featured: true,
          isPackage: true,
          duration: "3–4 hours",
          includes: ["Fruit or gold facial", "Full arms, half legs and underarm waxing", "Eyebrow and upper lip threading", "Manicure and pedicure"],
        },
      ],
      [
        "Head-to-Toe Beauty Package",
        4999,
        "Hair spa, facial, full body waxing, polishing, manicure and pedicure.",
        {
          isPackage: true,
          duration: "4–5 hours",
          includes: ["Hair spa", "Facial of your choice", "Full body waxing", "Full body polishing", "Manicure and pedicure"],
        },
      ],
    ],
  },
];

/** Aliases used by the brief that point to the same service page (e.g. "Brow Shaping" -> Eyebrow Shaping). */
export const SERVICE_ALIASES = {
  "brow-shaping": "eyebrow-shaping",
  "brow-tint": "brow-tinting",
  "lash-tint": "eyelash-tinting",
  "eyebrow-grooming": "brow-grooming",
  "body-polishing": "full-body-polishing",
};
