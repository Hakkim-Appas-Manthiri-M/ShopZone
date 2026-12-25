const TECH_CATEGORIES = new Set([
  'electronics',
  'mobiles',
  'mobile',
  'laptops',
  'laptop',
  'smartphones',
  'computers',
]);

/**
 * Only Mobiles, Laptops, and Electronics products display full Highlights,
 * Specifications, Warranty, and Manufacturer Info sections.
 * All other products (bags, furniture, fashion, beauty, sports, etc.) show
 * only a clean "All details" section.
 */
export function isTechProductCategory(category = '') {
  return TECH_CATEGORIES.has(String(category).trim().toLowerCase());
}
