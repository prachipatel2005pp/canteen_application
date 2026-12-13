/**
 * Indian rupee sign, built from its code point rather than typed literally.
 * A literal glyph can be mangled into "â‚¹" by any tool that round-trips the
 * file through a non-UTF-8 encoding; this stays pure ASCII in source.
 */
export const RUPEE = String.fromCodePoint(0x20b9);

/** Multiplication sign used between an item and its quantity. */
export const TIMES = String.fromCodePoint(0x00d7);

/** En dash for empty values. */
const DASH = String.fromCodePoint(0x2013);

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function money(value) {
  return currency.format(Number(value) || 0);
}

/** Compact form for stat tiles: 125000 becomes 1.25L. */
export function moneyShort(value) {
  const n = Number(value) || 0;

  if (n >= 100000) return `${RUPEE}${(n / 100000).toFixed(2)}L`;
  if (n >= 1000) return `${RUPEE}${(n / 1000).toFixed(2)}K`;

  return money(n);
}

export function dateTime(value) {
  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return DASH;

  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export function timeAgo(value) {
  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return "";

  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);

  if (seconds < 60) return "just now";

  const units = [
    ["min", 60],
    ["hr", 60],
    ["day", 24],
    ["mo", 30],
    ["yr", 12]
  ];

  let amount = seconds;

  for (let i = 0; i < units.length; i += 1) {
    amount = Math.floor(amount / units[i][1]);

    const next = units[i + 1];

    if (!next || amount < next[1]) {
      return `${amount} ${units[i][0]}${amount > 1 ? "s" : ""} ago`;
    }
  }

  return dateTime(value);
}

export function itemSummary(items = []) {
  return items
    .map((line) => `${line.item_name} ${TIMES} ${line.quantity}`)
    .join(", ");
}

export function totalUnits(items = []) {
  return items.reduce((sum, line) => sum + line.quantity, 0);
}
