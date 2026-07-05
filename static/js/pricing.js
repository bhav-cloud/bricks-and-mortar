/* Shared, illustrative pricing model for Bricks & Mortar.
   Rates are indicative market averages (INR) — used consistently by both
   the cost estimator and the order calculator. Not tied to real named brands,
   since actual brand pricing varies by region and time. */

const TIERS = {
  none: { label: "No Brand (Local Market)" },
  standard: { label: "Standard Brand" },
  premium: { label: "Premium Brand" },
};

const CONSTRUCTION_TYPES = {
  basic: { label: "Basic", ratePerSqft: 1400, blurb: "Functional finish, essential fittings" },
  standard: { label: "Standard", ratePerSqft: 1750, blurb: "Popular choice, branded fittings" },
  premium: { label: "Premium", ratePerSqft: 2200, blurb: "High-end finish, designer fittings" },
};

// Additional construction cost per sqft when a brand tier is chosen for that material.
const MATERIAL_PREMIUM_PER_SQFT = {
  bricks: { none: 0, standard: 40, premium: 90 },
  cement: { none: 0, standard: 35, premium: 70 },
  steel: { none: 0, standard: 60, premium: 120 },
};

// Per-unit order pricing.
const ORDER_RATES = {
  bricks: { unit: "1000 pcs", none: 4500, standard: 5800, premium: 7200 },
  cement: { unit: "bag (50kg)", none: 340, standard: 380, premium: 420 },
  steel: { unit: "kg", none: 58, standard: 66, premium: 74 },
};

const GST_RATE = 0.18;
const DELIVERY_FEE = 500;

function formatINR(amount) {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}
