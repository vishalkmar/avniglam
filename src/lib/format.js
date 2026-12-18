/** "₹1,499" (Indian digit grouping). Pure, tiny: safe in client bundles. */
export function formatRupees(n) {
  if (n === null || n === undefined || n === "") return "";
  return `₹${Number(n).toLocaleString("en-IN")}`;
}
