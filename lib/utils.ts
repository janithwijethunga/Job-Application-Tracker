export { cn } from "cn"


/** Up to two initials for an avatar, such as "AM" for "Alex Morgan". */
export function getInitials(name?: string | null): string {
  const initials = (name ?? "")
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return initials || "?";
}
