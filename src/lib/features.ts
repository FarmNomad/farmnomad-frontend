/**
 * Local development only: NEXT_PUBLIC_FEATURES_ON=surplusDeals,mealOrders in .env.development.local
 * (git ignores it) switches those on for testing. Production builds always use what's written here.
 */
const tryingLocally = (name: string) =>
  process.env.NODE_ENV === "development" && (process.env.NEXT_PUBLIC_FEATURES_ON ?? "").split(",").map((s) => s.trim()).includes(name);

/** Switches for features that depend on newer backend endpoints. Set one to false to hide it again. */
export const FEATURES = {
  /**
   * Ordering on NomadEat. Keep false until POST /meal-orders returns a Stripe checkoutUrl and
   * orders carry paymentStatus: the card is held at order and charged when cooking starts.
   */
  mealOrders: tryingLocally("mealOrders"),
  /** Dietary tags on meals. */
  mealExtras: true,
  /** POST /crop-scans/diagnose. */
  cropDiagnosis: true,
  /** GET /weather/conditions and /weather/planting. */
  weather: true,
  /**
   * Surplus sold for less, to everyone, at the farmer's price. Keep false until products carry
   * surplusPricePence, surplusQuantity and surplusEndsAt, and POST /surplus takes a price.
   * Off, surplus stays free stock for verified food groups, as now.
   */
  surplusDeals: tryingLocally("surplusDeals"),
  /**
   * Farmers record boxes, weight and chilling when they pack (PATCH /orders/{id}/packing). Keep off
   * until the backend has the endpoint and returns packageCount, weightKg and chilled on orders.
   */
  packingDetails: tryingLocally("packingDetails"),
  /**
   * The 14 allergens on meals (required) and products. Keep off until meals and products save an
   * `allergens` list: until then the declaration would be thrown away, and buyers told nothing.
   */
  allergens: tryingLocally("allergens"),
  /** DELETE /users/me {password}: self-service account deletion. Off, the profile says how to ask by email. */
  accountDeletion: tryingLocally("accountDeletion"),
  /**
   * Seller and driver checks: a farm's food business registration and local authority, a driver's
   * right to work, and insurance expiry required. Keep off until farms and driver profiles save them.
   */
  sellerChecks: tryingLocally("sellerChecks"),
  /** POST /orders/{id}/issues: buyers report a problem with a photo. Off, they're sent to message the farm or email. */
  orderIssues: tryingLocally("orderIssues"),
  /** Delivery day and window chosen at checkout, sent to POST /checkout/create-session. */
  deliverySlots: tryingLocally("deliverySlots"),
  /** Drivers photograph each delivery (POST /orders/{id}/proof) before marking it delivered. */
  proofOfDelivery: tryingLocally("proofOfDelivery"),
  /**
   * Regular deliveries (veg-box style): POST /subscriptions returns a Stripe Checkout URL in
   * subscription mode; GET /subscriptions/my, PATCH /subscriptions/{id}, POST /subscriptions/{id}/skip.
   */
  subscriptions: tryingLocally("subscriptions"),
  /** "Made with produce from": the meal API has no field for it, so it would be discarded. */
  mealSourceFarms: false,
};
