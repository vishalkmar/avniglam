/**
 * Default photos (Unsplash License, free for commercial use; files in /public/images) used wherever
 * the admin has not uploaded a real photo yet. An uploaded photo always wins.
 */

const img = (name, alt) => ({ src: `/images/${name}.webp`, alt });

export const STOCK = {
  brideFuchsia: img("bride-fuchsia", "Bride in a fuchsia lehenga and veil with layered gold jewellery"),
  brideGoldVeil: img("bride-gold-veil", "Smiling bride with gold jewellery and an embroidered veil"),
  brideNathRed: img("bride-nath-red", "Bride in red with a large nath and mehndi on her hands"),
  brideStanding: img("bride-standing", "Bride in a red and gold lehenga with a draped dupatta"),
  brideNathClose: img("bride-nath-close", "Close-up of bridal eye makeup and a nath"),
  brideRoseHair: img("bride-rose-hair", "Bride with red roses in her hair"),
  brideSmile: img("bride-smile", "Smiling woman with a maang tikka and kundan necklace"),
  brideBangles: img("bride-bangles", "Bride in red with a stack of bridal bangles"),
  brideSide: img("bride-side", "Bride in a red embroidered outfit beside a mirror"),
  brideGoldRed: img("bride-gold-red", "Bride in red and gold looking down under her veil"),
  brideFloral: img("bride-floral", "Smiling bride with white flowers in her hair"),
  jewelleryGold: img("jewellery-gold", "Gold bridal necklace with ruby stones"),
  sareeMint: img("saree-mint", "Woman in a mint green sari with pearl jewellery"),
  glamMaroon: img("glam-maroon", "Woman in a maroon embroidered outfit with evening makeup"),
  glamSilver: img("glam-silver", "Reception look with silver jewellery"),
  makeupArtist: img("makeup-artist", "Makeup artist applying makeup for a client at home"),
  eyeMakeup: img("eye-makeup", "Close-up of shimmer eye makeup being applied"),
  makeupKit: img("makeup-kit", "Makeup palettes and brushes laid out on a table"),
  facialGlow: img("facial-glow", "Cleansing foam on the face during a facial"),
  facialBrush: img("facial-brush", "Face mask being brushed on during a facial"),
  faceMassage: img("face-massage", "Relaxing face massage"),
  headMassage: img("head-massage", "Woman enjoying a head massage"),
  creamTexture: img("cream-texture", "Swirls of cream, gel and serum"),
  nailsPink: img("nails-pink", "Soft pink manicured nails"),
  nailsFrench: img("nails-french", "French manicure holding a small flower"),
  nailsWhite: img("nails-white", "Neat white manicure with a gold ring"),
  hairBrush: img("hair-brush", "Hair being smoothed with a round brush"),
  hairTwist: img("hair-twist", "Copper hair styled into a twist"),
  hairBalayage: img("hair-balayage", "Long wavy hair with a balayage finish"),
  hairBob: img("hair-bob", "Sleek brown bob seen from behind"),
  hairFoils: img("hair-foils", "Colour being applied with foils"),
  hairFlowers: img("hair-flowers", "Bridal hairstyle with small white flowers"),
  flowerBath: img("flower-bath", "Woman relaxing in a bath with flowers"),
  petalsFloat: img("petals-float", "Pink flowers floating on water"),
  roseMacro: img("rose-macro", "Close-up of a pink rose"),
  rosesWall: img("roses-wall", "Wall of pink and red roses"),
  petals: img("petals", "Pink and white petals"),
  brideRed: img("bride-red", "Bride in a red lehenga with traditional jewellery"),
  bridePortrait: img("bride-portrait", "Bride in a maroon and white bridal outfit with a silver necklace"),
  brideLehenga: img("bride-lehenga", "Bride in an embroidered red lehenga"),
  brideLehengaSeated: img("bride-lehenga-seated", "Bride seated in a pink and gold lehenga"),
  brideBengali: img("bride-bengali", "Woman with traditional bridal makeup and a nose ring"),
  brideTraditional: img("bride-traditional", "Close-up of bridal makeup with gold jewellery"),
  brideNath: img("bride-nath", "Smiling woman in a sari wearing a traditional nath"),
  brideMehndi: img("bride-mehndi", "Bride showing hands decorated with mehndi"),
  jewelleryMakeup: img("jewellery-makeup", "Woman with soft glam makeup and gold jewellery"),
  makeupGlam: img("makeup-glam", "Makeup artist applying lipstick for an evening look"),
  makeupFlatlay: img("makeup-flatlay", "Compact powder, blush and makeup palettes"),
  makeupPalette: img("makeup-palette", "Eyeshadow palette, foundation and brushes"),
  makeupBrushes: img("makeup-brushes", "Clean makeup brushes in a holder"),
  cosmeticsPink: img("cosmetics-pink", "Makeup brushes, lipstick and powder on a blush background"),
  sareeSilk: img("saree-silk", "Woman in a silk sari draped in the traditional style"),
  sareeGreen: img("saree-green", "Woman in a green silk sari with temple jewellery"),
  sareeRed: img("saree-red", "Woman in a pink and red sari with gold jewellery"),
  facialMaskBrush: img("facial-mask-brush", "Beautician applying a face mask with a brush"),
  facialCream: img("facial-cream", "Relaxing cream facial with a headband"),
  facialClay: img("facial-clay", "Clay mask being applied during a facial"),
  skincareProducts: img("skincare-products", "Skincare creams, serums and a face roller"),
  skinConsult: img("skin-consult", "Woman checking her skin in a hand mirror"),
  spaLotion: img("spa-lotion", "Lotion bottle, towel and tulips for a spa session"),
  threading: img("threading", "Close-up of shaped eyebrows and clear skin"),
  threadingSession: img("threading-session", "Beautician threading a client's eyebrows"),
  lashExtension: img("lash-extension", "Eyelash extensions being applied with tweezers"),
  lashArtist: img("lash-artist", "Beautician working on a client's lashes"),
  lashCloseup: img("lash-closeup", "Close-up of an eye with long, lifted lashes"),
  hairStyling: img("hair-styling", "Stylist blow-drying and styling long hair"),
  hairBlowdry: img("hair-blowdry", "Hair being blow-dried into soft waves"),
  hairWash: img("hair-wash", "Hair wash and conditioning treatment"),
  hairWaves: img("hair-waves", "Long, glossy brown waves"),
  hairColour: img("hair-colour", "Woman with rich copper hair colour and a fringe"),
  braids: img("braids", "Hands braiding hair"),
  wax: img("wax", "Warm honey wax on a spatula"),
  smoothLegs: img("smooth-legs", "Smooth legs after waxing"),
  bodyOil: img("body-oil", "Body oil dropped onto the palm"),
  massageOil: img("massage-oil", "Warm oil poured for a relaxing massage"),
  hotStone: img("hot-stone", "Back massage with warm stones and orchids"),
  backMassage: img("back-massage", "Therapist giving a back massage"),
  homeSpa: img("home-spa", "Calm room set up for a home spa session"),
  manicurePolish: img("manicure-polish", "Nail polish being applied during a manicure"),
  manicureTools: img("manicure-tools", "Manicure in progress with nail tools"),
  nailsDark: img("nails-dark", "Nails painted black and tortoiseshell"),
  nailsLilac: img("nails-lilac", "Lilac and silver nail art on a soft knit"),
  nailsNude: img("nails-nude", "Nude, neatly shaped nails"),
  pedicureFlowers: img("pedicure-flowers", "Pedicure with flowers in a foot bath"),
  pedicureScrub: img("pedicure-scrub", "Foot being scrubbed during a pedicure"),
  mehndiArm: img("mehndi-arm", "Fine floral mehndi on an arm"),
  mehndiHand: img("mehndi-hand", "Mehndi design on a hand with a lotus motif"),
};

/** Default photo per category slug (seed and fallbacks). */
export const CATEGORY_IMAGE = {
  facial: STOCK.facialMaskBrush,
  eyebrow: STOCK.threadingSession,
  eyelash: STOCK.lashExtension,
  makeup: STOCK.makeupArtist,
  "hair-styling": STOCK.hairStyling,
  "hair-care": STOCK.headMassage,
  "hair-colouring": STOCK.hairFoils,
  haircut: STOCK.hairBob,
  waxing: STOCK.wax,
  threading: STOCK.threading,
  manicure: STOCK.nailsFrench,
  pedicure: STOCK.pedicureFlowers,
  "nail-art": STOCK.nailsLilac,
  bleach: STOCK.facialCream,
  "de-tan": STOCK.facialBrush,
  "body-polishing": STOCK.creamTexture,
  "body-massage": STOCK.massageOil,
  "skin-care": STOCK.skincareProducts,
  "bridal-packages": STOCK.brideFuchsia,
  "pre-bridal": STOCK.brideMehndi,
  "party-packages": STOCK.glamMaroon,
  "saree-draping": STOCK.sareeMint,
  "head-hair-treatments": STOCK.hairBrush,
  "face-care": STOCK.skinConsult,
  "hand-foot-care": STOCK.pedicureScrub,
  "back-body-care": STOCK.backMassage,
  "brow-lash-styling": STOCK.lashCloseup,
  grooming: STOCK.spaLotion,
  "special-occasion": STOCK.brideSmile,
  "beauty-packages": STOCK.flowerBath,
};

/** Hand-picked photos for services that keyword matching would make look alike. */
export const SERVICE_IMAGE = {
  "bridal-makeup": STOCK.brideNathRed,
  "complete-bridal-package": STOCK.brideFuchsia,
  "complete-pre-bridal-package": STOCK.brideMehndi,
  "complete-party-package": STOCK.glamMaroon,
  "complete-beauty-care-package": STOCK.flowerBath,
  "head-to-toe-beauty-package": STOCK.petalsFloat,
  "facial-and-cleanup": STOCK.facialCream,
  "waxing-and-threading": STOCK.wax,
  "manicure-pedicure": STOCK.pedicureFlowers,
  "hair-spa-and-styling": STOCK.hairWash,
  "party-glow-facial": STOCK.facialClay,
  "engagement-makeup": STOCK.brideGoldVeil,
  "reception-makeup": STOCK.glamSilver,
  "hd-makeup": STOCK.brideNathClose,
  "airbrush-makeup": STOCK.brideSmile,
  "bridal-hairstyle": STOCK.hairFlowers,
  "bridal-saree-draping": STOCK.brideStanding,
  "lehenga-draping": STOCK.brideLehengaSeated,
  "basic-facial": STOCK.facialCream,
  "korean-facial": STOCK.facialGlow,
  "gold-facial": STOCK.facialMaskBrush,
  "eyebrow-threading": STOCK.threading,
  "hydrating-facial": STOCK.creamTexture,
  "party-makeup": STOCK.makeupArtist,
  "natural-makeup": STOCK.brideFloral,
  "cocktail-makeup": STOCK.eyeMakeup,
  "festive-makeup": STOCK.sareeMint,
  "guest-makeup": STOCK.jewelleryMakeup,
  "photoshoot-makeup": STOCK.glamSilver,
  "eyelash-extension": STOCK.lashExtension,
  "party-hairstyle": STOCK.hairTwist,
  "hair-curling": STOCK.hairBalayage,
  "blow-dry": STOCK.hairBrush,
  "bun-hairstyle": STOCK.hairFlowers,
  "bob-cut": STOCK.hairBob,
  "hair-spa": STOCK.headMassage,
  "head-massage": STOCK.headMassage,
  balayage: STOCK.hairBalayage,
  highlights: STOCK.hairFoils,
  "full-body-waxing": STOCK.smoothLegs,
  "full-body-polishing": STOCK.flowerBath,
  "relaxation-massage": STOCK.hotStone,
  "basic-manicure": STOCK.nailsPink,
  "french-manicure": STOCK.nailsFrench,
  "gel-manicure": STOCK.nailsWhite,
  "nail-extensions": STOCK.nailsLilac,
  "acrylic-nails": STOCK.nailsPink,
  "gel-nails": STOCK.nailsWhite,
  "french-nail-art": STOCK.nailsFrench,
  "nail-art-designs": STOCK.nailsDark,
  "nail-refill": STOCK.manicurePolish,
  "nail-removal": STOCK.manicureTools,
  "dupatta-styling": STOCK.brideSide,
  "birthday-makeup": STOCK.brideFloral,
  "anniversary-makeup": STOCK.brideRoseHair,
  "bridal-skin-care": STOCK.faceMassage,
  "pre-bridal-facial": STOCK.facialBrush,
};

/** Default photo per group key. */
export const GROUP_IMAGE = {
  FACE_SKIN: STOCK.facialGlow,
  MAKEUP: STOCK.brideNathClose,
  HAIR: STOCK.hairBalayage,
  BODY: STOCK.flowerBath,
  NAILS: STOCK.nailsFrench,
  PACKAGES: STOCK.brideFuchsia,
};

/** Photo sets for page heroes and collages, one per group. */
export const GROUP_GALLERY = {
  FACE_SKIN: [STOCK.facialGlow, STOCK.faceMassage, STOCK.creamTexture, STOCK.facialMaskBrush],
  MAKEUP: [STOCK.brideGoldVeil, STOCK.eyeMakeup, STOCK.makeupArtist, STOCK.brideSmile],
  HAIR: [STOCK.hairBalayage, STOCK.hairFlowers, STOCK.hairTwist, STOCK.hairBob],
  BODY: [STOCK.flowerBath, STOCK.massageOil, STOCK.petalsFloat, STOCK.hotStone],
  NAILS: [STOCK.nailsFrench, STOCK.nailsLilac, STOCK.nailsPink, STOCK.pedicureFlowers],
  PACKAGES: [STOCK.brideFuchsia, STOCK.brideNathRed, STOCK.jewelleryGold, STOCK.brideMehndi],
};

const KEYWORDS = [
  [/bridal|bride|wedding|lehenga/i, [STOCK.brideRed, STOCK.brideLehenga, STOCK.brideTraditional, STOCK.bridePortrait]],
  [/mehndi|henna/i, [STOCK.mehndiHand, STOCK.mehndiArm]],
  [/saree|sari|drap|dupatta/i, [STOCK.sareeSilk, STOCK.sareeGreen, STOCK.sareeRed]],
  [/airbrush|hd makeup|makeup|party|engagement|reception|cocktail|festive|birthday|anniversary|guest|photoshoot/i,
    [STOCK.makeupGlam, STOCK.jewelleryMakeup, STOCK.brideNath, STOCK.makeupPalette, STOCK.brideBengali]],
  [/lash/i, [STOCK.lashExtension, STOCK.lashArtist, STOCK.lashCloseup]],
  [/brow|thread|upper lip|chin|forehead|side lock/i, [STOCK.threadingSession, STOCK.threading]],
  [/wax|hair removal/i, [STOCK.wax, STOCK.smoothLegs]],
  [/pedicure|foot|feet/i, [STOCK.pedicureFlowers, STOCK.pedicureScrub]],
  [/nail|manicure|cuticle|acrylic|gel/i, [STOCK.manicurePolish, STOCK.nailsLilac, STOCK.nailsDark, STOCK.nailsNude, STOCK.manicureTools]],
  [/colou?r|highlight|balayage|root/i, [STOCK.hairColour]],
  [/braid|bun|updo/i, [STOCK.braids, STOCK.hairStyling]],
  [/hair|scalp|blow|curl|straighten|cut|fringe|bangs|bob/i, [STOCK.hairStyling, STOCK.hairBlowdry, STOCK.hairWaves, STOCK.hairWash]],
  [/massage/i, [STOCK.massageOil, STOCK.hotStone, STOCK.backMassage]],
  [/polish|scrub|exfoli|back/i, [STOCK.bodyOil, STOCK.backMassage, STOCK.spaLotion]],
  [/bleach|de-tan|tan|bright/i, [STOCK.facialClay, STOCK.facialCream]],
  [/facial|clean ?up|skin|mask|hydrat|acne|ageing|glow/i, [STOCK.facialMaskBrush, STOCK.facialCream, STOCK.facialClay, STOCK.skincareProducts]],
];

const hash = (key = "") => {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
};

/** Best default photo for free text (service or category name); stable per key. */
export function imageForText(text, key = text, fallback = STOCK.cosmeticsPink) {
  const pool = KEYWORDS.find(([re]) => re.test(text ?? ""))?.[1];
  return pool ? pool[hash(key) % pool.length] : fallback;
}

/** Default photo for a service card: by its own name first, then its category. */
export function imageForService(service) {
  if (SERVICE_IMAGE[service?.slug]) return SERVICE_IMAGE[service.slug];
  const byName = imageForText(service?.name, service?.slug, null);
  if (byName) return byName;
  return CATEGORY_IMAGE[service?.category?.slug] ?? STOCK.cosmeticsPink;
}

/** Default photo for a category card. */
export function imageForCategory(category) {
  return CATEGORY_IMAGE[category?.slug] ?? imageForText(category?.name, category?.slug);
}

/** Rotating defaults for article covers. */
export const COVER_ROTATION = [STOCK.skincareProducts, STOCK.brideTraditional, STOCK.hairWaves, STOCK.nailsNude];

const CROPS = ["50% 50%", "45% 40%", "55% 45%", "50% 35%", "48% 55%", "52% 30%"];

/** A stable, slug-based crop so cards sharing a default photo do not look identical. */
export function cropFor(key = "") {
  const h = hash(key);
  return { objectPosition: CROPS[h % CROPS.length], scale: 1 + (h % 3) * 0.04 };
}
