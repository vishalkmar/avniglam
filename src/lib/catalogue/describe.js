/** Detailed description from the summary and the category intro, unless the data gives one. */
export function describeService(name, summary, category, given) {
  if (given) return given;
  return [
    summary,
    `Your ${name.toLowerCase()} is done at your home by an Avni Glam beautician. ${category.intro}`,
    "Prices start from the amount shown. The final price depends on your needs and the products you choose, and we confirm it with you on call before the visit.",
  ].join("\n\n");
}
