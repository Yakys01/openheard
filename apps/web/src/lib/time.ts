const units: [number, Intl.RelativeTimeFormatUnit][] = [
  [60, "second"],
  [60, "minute"],
  [24, "hour"],
  [7, "day"],
  [4.35, "week"],
  [12, "month"],
  [Infinity, "year"],
];

// "2 d", "3 sem": short enough to sit in a meta row.
export function ago(date: Date | number | string): string {
  let diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 45) return "ahora";
  const short: Record<string, string> = { second: "s", minute: "min", hour: "h", day: "d", week: "sem", month: "mes", year: "a" };
  for (const [size, unit] of units) {
    if (diff < size) return `${Math.max(1, Math.round(diff))} ${short[unit]}`;
    diff /= size;
  }
  return "";
}

export function longDate(date: Date | number | string): string {
  return new Date(date).toLocaleDateString("es-419", { month: "short", day: "numeric" });
}

export function fullDate(date: Date | number | string): string {
  return new Date(date).toLocaleDateString("es-419", { month: "short", day: "numeric", year: "numeric" });
}

// "hace 3 d", or "hace un momento" when it is fresh. For sentences, not meta rows.
export function since(date: Date | number | string): string {
  const a = ago(date);
  return a === "ahora" ? "hace un momento" : `hace ${a}`;
}
