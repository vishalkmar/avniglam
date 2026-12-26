/**
 * Every short text on the public site that is not part of a page, a service or a setting
 * (docs/cms phase 7): buttons, labels, headings of fixed pages, messages. The owner changes them in
 * Admin > Site texts; only changed values are stored (SiteText table). Words in {braces} are filled in
 * by the site and must stay in the text. Words in *stars* show in elegant italics. Pure data.
 */

export const TEXT_GROUPS = [
  { key: "buttons", label: "Buttons and links" },
  { key: "cards", label: "Service cards" },
  { key: "service", label: "Service page" },
  { key: "category", label: "Category page" },
  { key: "services", label: "All services page" },
  { key: "categories", label: "Categories page" },
  { key: "contact", label: "Contact page and form" },
  { key: "faq", label: "FAQ page" },
  { key: "search", label: "Search" },
  { key: "header", label: "Header, menu and footer" },
  { key: "errors", label: "Page not found and errors" },
  { key: "cookies", label: "Cookie banner" },
  { key: "a11y", label: "Screen reader labels" },
];

const T = (group, label, value, max = 160) => ({ group, label, value, max });

export const TEXT_DEFAULTS = {
  // Buttons and links
  "btn.bookNow": T("buttons", "Book button (short)", "Book now", 30),
  "btn.bookService": T("buttons", "Book a service button", "Book a service", 40),
  "btn.bookThisService": T("buttons", "Book button on a service page", "Book This Service", 40),
  "btn.enquireWhatsapp": T("buttons", "WhatsApp enquiry button", "Enquire on WhatsApp", 40),
  "btn.askWhatsapp": T("buttons", "Ask on WhatsApp button (category page)", "Ask on WhatsApp", 40),
  "btn.bookWhatsapp": T("buttons", "Floating WhatsApp button", "Book on WhatsApp", 30),
  "btn.home": T("buttons", "Go home button", "Go to the home page", 40),
  "btn.contactUs": T("buttons", "Contact us button", "Contact us", 30),
  "btn.allCategories": T("buttons", "All categories link", "All categories", 30),
  "btn.browseAll": T("buttons", "Browse all services link", "Browse all services", 40),

  // Service cards
  "card.from": T("cards", "Price on a card ({price} = the price)", "From {price}", 40),
  "card.priceOnRequest": T("cards", "When the price is hidden", "Price on request", 40),
  "card.startingFrom": T("cards", "Small label above a price", "Starting from", 30),
  "card.price": T("cards", "Small label when the price is hidden", "Price", 20),
  "card.onRequest": T("cards", "Price text when hidden", "On request", 30),
  "card.viewDetails": T("cards", "Details link", "View details", 30),
  "card.enquireBook": T("cards", "Book button on a card", "Enquire / Book", 30),
  "card.popular": T("cards", "Popular badge", "Popular", 20),
  "card.package": T("cards", "Package badge", "Package", 20),

  // Service page
  "service.duration": T("service", "Duration label", "Duration"),
  "service.aboutEyebrow": T("service", "About block eyebrow", "About this service"),
  "service.aboutTitle": T("service", "About block title ({name} = service name)", "What to expect from your *{name}*"),
  "service.benefitsEyebrow": T("service", "Benefits eyebrow", "Benefits"),
  "service.benefitsTitle": T("service", "Benefits title", "Why you will *love it*"),
  "service.includedEyebrow": T("service", "Included eyebrow", "What is included"),
  "service.includedTitle": T("service", "Included title", "Step by *step*"),
  "service.packageEyebrow": T("service", "Package: eyebrow", "In this package"),
  "service.packageTitle": T("service", "Package: title", "Services *included*"),
  "service.suitableEyebrow": T("service", "Who it is for eyebrow", "Who it is for"),
  "service.suitableTitle": T("service", "Who it is for title", "Suitable *for*"),
  "service.before": T("service", "Before the visit title", "Before your appointment"),
  "service.after": T("service", "Aftercare title", "Aftercare"),
  "service.faqEyebrow": T("service", "Questions eyebrow", "Questions"),
  "service.faqTitle": T("service", "Questions title", "Good to *know*"),
  "service.back": T("service", "Back link ({name} = category)", "Back to {name}"),
  "service.alsoListed": T("service", "Note when listed in several categories", "Also listed in other categories"),
  "service.bookCardEyebrow": T("service", "Booking card eyebrow", "Book at home"),
  "service.bookCardText": T("service", "Booking card text", "WhatsApp opens with this service already written. Send us your preferred date and time, and we confirm the beautician and final price.", 300),
  "service.orCall": T("service", "Call link ({phone} = number)", "or call {phone}"),
  "service.promise1": T("service", "Promise 1", "Done at your home"),
  "service.promise2": T("service", "Promise 2", "Fresh, single-use kit"),
  "service.promise3": T("service", "Promise 3", "Price confirmed before the visit"),
  "service.relatedEyebrow": T("service", "Related eyebrow", "You may also like"),
  "service.relatedTitle": T("service", "Related title", "Related *services*"),

  // Category page
  "category.startingFrom": T("category", "Price badge label", "Starting from"),
  "category.count": T("category", "Services count ({count})", "{count} services in this category"),
  "category.countOne": T("category", "One service", "1 service in this category"),
  "category.whatsappMessage": T("category", "WhatsApp message ({brand}, {name})", "Hi {brand}, I would like to know more about your {name} at home.", 300),
  "category.emptyTitle": T("category", "No services yet title", "Services are being added"),
  "category.emptyText": T("category", "No services yet text", "Ask us on WhatsApp or call, and we will tell you what is available.", 300),
  "category.faqEyebrow": T("category", "Questions eyebrow", "Questions"),
  "category.faqTitle": T("category", "Questions title ({name} = category)", "{name}: *good to know*"),
  "category.relatedEyebrow": T("category", "Related eyebrow", "You may also like"),
  "category.relatedTitle": T("category", "Related title", "Related *categories*"),

  // All services page
  "services.h1": T("services", "Page heading (read by Google and screen readers)", "All beauty services at home"),
  "services.allCategories": T("services", "First item of the category list", "All categories"),
  "services.tabAll": T("services", "Type tab: all", "All services", 30),
  "services.tabPopular": T("services", "Type tab: popular", "Popular", 30),
  "services.tabPackages": T("services", "Type tab: packages", "Packages", 30),
  "services.searchPlaceholder": T("services", "Search box", "Search services, e.g. gold facial, bridal, wax"),
  "services.searchIn": T("services", "Search box on a category page ({name})", "Search {name}"),
  "services.showing": T("services", "Result count ({shown}, {total})", "Showing {shown} of {total} services"),
  "services.in": T("services", "After the count when a category is chosen ({name})", "in {name}"),
  "services.clear": T("services", "Clear filters", "Clear filters", 30),
  "services.loadMore": T("services", "Load more ({count} = how many more)", "Load more ({count} more)", 40),
  "services.noneTitle": T("services", "No results title", "No services match your search"),
  "services.noneText": T("services", "No results text", "Try a shorter word, another category, or ask us on WhatsApp. We may still be able to help.", 300),

  // Categories page
  "categories.eyebrow": T("categories", "Banner eyebrow ({categories}, {services})", "{categories} categories · {services} services"),
  "categories.title": T("categories", "Banner title", "Beauty *categories*"),
  "categories.intro": T("categories", "Banner text", "Every kind of care we bring to your home, grouped so you can find it quickly. Open a category to see its services, prices and what each visit includes.", 400),
  "categories.groupCount": T("categories", "Services in a group ({count})", "{count} services"),

  // Contact page and form
  "contact.eyebrow": T("contact", "Banner eyebrow", "We would love to hear from you"),
  "contact.title": T("contact", "Banner title ({brand})", "Contact *{brand}*"),
  "contact.intro": T("contact", "Banner text", "Book a visit, or ask about a service or a bridal package. Call us, or send a message on WhatsApp.", 400),
  "contact.whatsappButton": T("contact", "Banner WhatsApp button", "WhatsApp enquiry", 40),
  "contact.callButton": T("contact", "Banner call button ({phone})", "Call {phone}", 40),
  "contact.phone": T("contact", "Phone tile", "Phone", 30),
  "contact.whatsapp": T("contact", "WhatsApp tile", "WhatsApp", 30),
  "contact.chat": T("contact", "WhatsApp tile link", "Chat with us", 40),
  "contact.email": T("contact", "Email tile", "Email", 30),
  "contact.hours": T("contact", "Hours tile", "Hours", 30),
  "contact.address": T("contact", "Address tile", "Address", 30),
  "contact.areas": T("contact", "Areas tile", "Where we visit", 40),
  "contact.formTitle": T("contact", "Form title", "Send us a message"),
  "form.name": T("contact", "Form: name", "Your name", 40),
  "form.service": T("contact", "Form: service", "Service you need", 40),
  "form.servicePlaceholder": T("contact", "Form: service example", "e.g. Bridal makeup, facial, waxing"),
  "form.date": T("contact", "Form: date", "Preferred date", 40),
  "form.area": T("contact", "Form: area", "Your area", 40),
  "form.areaPlaceholder": T("contact", "Form: area example", "e.g. Krishna Nagar"),
  "form.message": T("contact", "Form: message", "Message", 40),
  "form.optional": T("contact", "Form: optional hint", "Optional", 20),
  "form.send": T("contact", "Form: send button", "Send on WhatsApp", 30),
  "form.note": T("contact", "Form: note under the button", "WhatsApp opens with your details already written. Press send there and we will reply to you.", 300),
  "form.nameMissing": T("contact", "Form: name missing", "Enter your name."),
  "form.fieldMissing": T("contact", "Form: a required field is empty", "Please fill this in."),
  "form.serviceMissing": T("contact", "Form: service missing", "Tell us the service, or write a message below."),
  "form.hello": T("contact", "WhatsApp message: first line ({brand})", "Hi {brand}, I have an enquiry.", 120),
  "map.show": T("contact", "Map: show button", "Show map", 30),
  "map.open": T("contact", "Map: open button", "Open in Google Maps", 40),
  "map.note": T("contact", "Map: privacy note", "The map is loaded from Google only when you ask for it."),

  // FAQ page
  "faq.eyebrow": T("faq", "Banner eyebrow", "Questions"),
  "faq.title": T("faq", "Banner title", "Questions, *answered*"),
  "faq.intro": T("faq", "Banner text", "Booking, at-home visits, hygiene, products and payments. If your question is not here, call or WhatsApp us.", 400),
  "faq.empty": T("faq", "When there are no questions", "Questions are being added. Call us in the meantime."),

  // Search
  "search.placeholder": T("search", "Search box", "Search facials, bridal makeup, waxing..."),
  "search.hint": T("search", "Before typing", "Type at least two letters, e.g. “facial”, “bridal” or “wax”."),
  "search.none": T("search", "Nothing found ({query})", "Nothing found for “{query}”."),
  "search.noneText": T("search", "Nothing found text", "Not every service is listed yet. Tell us what you are looking for and we will check.", 300),
  "search.ask": T("search", "Ask link ({query})", "Ask for “{query}”"),
  "search.keys": T("search", "Keyboard help", "Up and down arrows to move, Enter to open"),
  "search.esc": T("search", "Close help", "Esc to close", 30),
  "search.category": T("search", "Category result ({count})", "Category · {count} services"),

  // Header, menu and footer
  "header.megaNote": T("header", "Line under the Beauty Categories menu", "Not sure what to book? Tell us your occasion and we will suggest a plan."),
  "header.orCall": T("header", "Mobile menu call line", "or call"),
  "header.tagline": T("header", "Small line under the text logo", "Beauty at home", 40),
  "footer.quick": T("header", "Footer column: quick links", "Quick links", 30),
  "footer.popular": T("header", "Footer column: popular", "Popular", 30),
  "footer.categories": T("header", "Footer column: categories", "Categories", 30),
  "footer.contact": T("header", "Footer column: contact", "Contact", 30),

  // Page not found and errors
  "404.eyebrow": T("errors", "Not found: eyebrow", "Error 404", 30),
  "404.title": T("errors", "Not found: title", "This page is not here."),
  "404.text": T("errors", "Not found: text", "The link may be old or mistyped. Search for the service you need, or start from one of the groups below.", 300),
  "404.groups": T("errors", "Not found: groups heading", "Browse by group"),
  "error.title": T("errors", "Error: title", "Something went wrong on this page."),
  "error.text": T("errors", "Error: text", "Please try again. If you were sending an enquiry, nothing was lost on our side until you see a confirmation.", 300),
  "error.retry": T("errors", "Error: try again", "Try again", 30),

  // Cookie banner
  "cookies.title": T("cookies", "Title", "Cookies on this site"),
  "cookies.text": T("cookies", "Text", "We use necessary cookies to run the site. With your permission we also count visits to see which services people look for. Nothing is sold or shared for advertising.", 300),
  "cookies.policy": T("cookies", "Policy link", "Cookie policy", 30),
  "cookies.necessary": T("cookies", "Necessary only button", "Necessary only", 30),
  "cookies.allow": T("cookies", "Allow button", "Allow analytics", 30),
  "cookies.settings": T("cookies", "Footer settings link", "Cookie settings", 30),

  // Screen reader labels
  "a11y.skip": T("a11y", "Skip link", "Skip to content", 40),
  "a11y.faqTopics": T("a11y", "FAQ page: topic list (screen readers)", "FAQ topics", 40),
  "a11y.previous": T("a11y", "Carousel: previous", "Previous", 30),
  "a11y.next": T("a11y", "Carousel: next", "Next", 30),
  "a11y.openMenu": T("a11y", "Open menu button", "Open menu", 30),
  "a11y.searchServices": T("a11y", "Search button", "Search services", 30),
  "a11y.closeSearch": T("a11y", "Close search", "Close search", 30),
  "a11y.clearSearch": T("a11y", "Clear search", "Clear search", 30),
  "a11y.filterCategory": T("a11y", "Category filter", "Filter by category", 40),
  "a11y.searchByName": T("a11y", "Search box label", "Search services by name", 40),
  "a11y.breadcrumbHome": T("a11y", "First breadcrumb", "Home", 20),
  "a11y.socialMedia": T("a11y", "Social links", "Social media", 30),
};

export const TEXT_KEYS = Object.keys(TEXT_DEFAULTS);

/** {placeholders} a text must keep. */
export const placeholdersOf = (s) => [...new Set(String(s).match(/\{[a-z]+\}/gi) ?? [])];

/** Fill {placeholders}. Unknown ones stay as they are; values are plain text (React escapes them). */
export function fill(text, vars = {}) {
  return String(text).replace(/\{([a-z]+)\}/gi, (m, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));
}

/** A lookup function over stored overrides: t("btn.bookNow"), t("card.from", { price }). */
export function makeT(overrides = {}) {
  return (key, vars) => fill(overrides[key] ?? TEXT_DEFAULTS[key]?.value ?? key, vars);
}
