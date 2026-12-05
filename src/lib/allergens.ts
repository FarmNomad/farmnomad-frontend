/**
 * The 14 allergens UK food law says must be declared (Food Information Regulations 2014, and
 * Natasha's Law for food prepacked for direct sale). Sent to the API as these keys.
 */
export const ALLERGENS = [
  ["CELERY", "Celery"],
  ["GLUTEN", "Cereals with gluten"],
  ["CRUSTACEANS", "Crustaceans"],
  ["EGGS", "Eggs"],
  ["FISH", "Fish"],
  ["LUPIN", "Lupin"],
  ["MILK", "Milk"],
  ["MOLLUSCS", "Molluscs"],
  ["MUSTARD", "Mustard"],
  ["TREE_NUTS", "Tree nuts"],
  ["PEANUTS", "Peanuts"],
  ["SESAME", "Sesame"],
  ["SOYA", "Soya"],
  ["SULPHITES", "Sulphites"],
] as const;

export type Allergen = (typeof ALLERGENS)[number][0];
const LABEL = new Map<string, string>(ALLERGENS);
export const allergenLabel = (k: string) => LABEL.get(k) ?? k;

/**
 * What a listing says about allergens:
 * - undefined or null: never declared, so a buyer must ask;
 * - an empty list: the seller confirmed it contains none of the 14;
 * - a list: what it contains.
 */
export type AllergenInfo = string[] | null | undefined;

export function allergenSummary(a: AllergenInfo) {
  if (a == null) return null;
  if (!a.length) return "None of the 14 main allergens";
  return a.map(allergenLabel).join(", ");
}
