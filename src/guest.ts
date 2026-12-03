/** Guest name helpers shared by the admin generator and the invitation page. */

export const PREFIXES = ["Mr.", "Mrs.", "Miss", "Mr. & Mrs.", "Family", "Dear"] as const;
export type Prefix = (typeof PREFIXES)[number];

const RESERVED_PATHS = new Set(["admin", "index.html"]);

const normalizeSpaces = (value: string) => value.replace(/\s+/g, " ").trim();

/**
 * Combine prefix + guest name into the name shown to the guest.
 * "Dear" is a message-style option: it never becomes part of the name,
 * because the greeting itself already starts with "Dear".
 */
export function buildDisplayName(prefix: Prefix, guestName: string): string {
  const name = normalizeSpaces(guestName);
  if (!name) return "";

  switch (prefix) {
    case "Family":
      return `${name} and Family`;
    case "Dear":
      return name;
    default:
      return `${prefix} ${name}`;
  }
}

/** "{baseURL}/{displayName}" with the name safely URL-encoded. */
export function buildInvitationLink(baseUrl: string, displayName: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/${encodeURIComponent(displayName)}`;
}

/**
 * Read the personalised guest name from the current URL.
 * Supports the new path style (/Mr.%20Sanjaya) and the old ?to= style.
 */
export function readGuestNameFromUrl(location: Location = window.location): string | null {
  const fromQuery = new URLSearchParams(location.search).get("to");
  if (fromQuery && normalizeSpaces(fromQuery)) {
    return normalizeSpaces(fromQuery);
  }

  const rawPath = location.pathname.replace(/^\/+|\/+$/g, "");
  if (!rawPath || rawPath.includes("/") || RESERVED_PATHS.has(rawPath.toLowerCase())) {
    return null;
  }

  try {
    const decoded = normalizeSpaces(decodeURIComponent(rawPath));
    return decoded ? decoded.slice(0, 120) : null;
  } catch {
    return null;
  }
}
