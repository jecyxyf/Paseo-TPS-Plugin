export function activityDates(at: number, timeZone: string) {
  const calendar = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const parts = Object.fromEntries(calendar.formatToParts(at).map(({ type, value }) => [type, value]));
  const end = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  const count = 365;
  return Array.from({ length: count }, (_, offset) => new Date(end - (count - 1 - offset) * 86_400_000).toISOString().slice(0, 10));
}
