export function makeId(prefix: string, random = Math.random): string {
  const token = Math.floor(random() * 36 ** 4)
    .toString(36)
    .padStart(4, "0");
  return `${prefix}_${token}`;
}

export function nowIso(now: () => Date = () => new Date()): string {
  return now().toISOString();
}

export function formatClock(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatKind(kind: string): string {
  return kind.toUpperCase();
}
