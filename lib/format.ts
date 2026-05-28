// Pure formatting utilities usable on both client and server.
// No `server-only` import — safe to use in client components.

// Format a Date to "Apr 22" style
export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Format a Date for <input type="date">, e.g. "2026-05-03"
export function formatDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Format a Date to relative time: "2h ago", "3d ago"
export function formatRelative(date: Date): string {
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// Generate two-letter initials from a full name
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// Pick a consistent color based on the name string
const PALETTE = ["#5B5BD6", "#16A34A", "#D97706", "#DC2626", "#7C3AED", "#0891B2", "#BE185D"];
export function nameToColor(name: string): string {
  let hash = 0;
  for (const c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}
