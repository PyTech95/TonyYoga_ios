// Currency sign for a stored price. Prices carry their own currency (eur, usd, gbp); showing "€"
// for a price that is charged in dollars would mislead the buyer.
const SIGNS = { eur: "€", usd: "$", gbp: "£" };

export function currencySign(code) {
  return SIGNS[String(code || "eur").toLowerCase()] || "€";
}
