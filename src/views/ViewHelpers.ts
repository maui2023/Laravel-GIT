import type { UserProfile } from '../models/UserModel';

/**
 * Escape HTML special characters to prevent XSS injection.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validate that an optional avatar URL uses http: or https: only.
 */
export function isSafeHttpUrl(rawUrl: string): boolean {
  if (!rawUrl.trim()) {
    return false;
  }
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Derive up to two uppercase initials from a display name or username.
 */
export function getInitials(displayName: string, username: string): string {
  const source = displayName.trim() || username.trim() || '?';
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Render an XSS-safe avatar circle using either a validated image URL or initials.
 */
export function renderAvatarHtml(
  user: Pick<UserProfile, 'displayName' | 'username' | 'avatarUrl'>,
  sizeClass: '' | 'avatar-lg' | 'avatar-sm' = ''
): string {
  const cls = sizeClass ? `avatar-circle ${sizeClass}` : 'avatar-circle';
  if (isSafeHttpUrl(user.avatarUrl)) {
    return `<span class="${cls}"><img src="${escapeHtml(user.avatarUrl.trim())}" alt="${escapeHtml(user.displayName)}" loading="lazy" /></span>`;
  }
  return `<span class="${cls}" aria-hidden="true">${escapeHtml(getInitials(user.displayName, user.username))}</span>`;
}

/**
 * Format SQLite / ISO timestamps into a concise readable string.
 */
export function formatTimestamp(value: string): string {
  if (!value) {
    return '—';
  }
  return value.replace('T', ' ').slice(0, 16);
}
