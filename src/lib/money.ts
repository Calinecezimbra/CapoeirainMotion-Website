export function gbp(amount: number, lang: string = "en-GB"): string {
  return new Intl.NumberFormat(lang === "en" ? "en-GB" : lang, {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function weeklyRent(monthly: number): number {
  return (monthly * 12) / 52;
}

export function holdingDeposit(monthly: number): number {
  return weeklyRent(monthly);
}

export function securityDeposit(monthly: number): number {
  return weeklyRent(monthly) * 5;
}

export function residentialBalance(monthly: number): number {
  const holding = holdingDeposit(monthly);
  return securityDeposit(monthly) + monthly - holding;
}

export function stayTotal(nightly: number, nights: number): number {
  return nightly * nights;
}

export function stayDeposit(nightly: number, nights: number): number {
  return stayTotal(nightly, nights) * 0.25;
}

export function stayBalance(nightly: number, nights: number): number {
  return stayTotal(nightly, nights) * 0.75;
}

function dimScore<T extends string>(a: T, b: T, order: T[]): number {
  if (a === b) return 1;
  const distance = Math.abs(order.indexOf(a) - order.indexOf(b));
  return distance === 1 ? 0.55 : 0.22;
}

export function compatibility(
  listing: { schedule: string; vibe: string; cleanliness: string },
  prefs: { schedule: string; vibe: string; cleanliness: string },
): number {
  const schedule = dimScore(prefs.schedule, listing.schedule, ["nine", "student", "shift"]);
  const vibe = dimScore(prefs.vibe, listing.vibe, ["quiet", "balanced", "social"]);
  const clean = prefs.cleanliness === listing.cleanliness ? 1 : 0.48;
  return Math.round((schedule * 0.35 + vibe * 0.4 + clean * 0.25) * 100);
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatDate(isoDate: string, lang: string): string {
  const locale = lang === "en" ? "en-GB" : lang;
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${isoDate}T12:00:00`));
}
