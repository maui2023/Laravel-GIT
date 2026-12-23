import type { UserRole } from './types';

export const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isRecordObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readTrimmedString(
  obj: Record<string, unknown>,
  key: string
): string {
  const value = obj[key];
  return typeof value === 'string' ? value.trim() : '';
}

export function isValidAvatarUrl(value: string): boolean {
  if (!value) {
    return true;
  }
  if (value.length > 500) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidRole(value: unknown): value is UserRole {
  return value === 'admin' || value === 'user';
}

export function validateUsername(username: string): string | null {
  if (!USERNAME_REGEX.test(username)) {
    return 'Username must be 3-32 characters using letters, numbers, dot, dash, or underscore.';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email || email.length > 160 || !EMAIL_REGEX.test(email)) {
    return 'Please provide a valid email address.';
  }
  return null;
}

export function validateDisplayName(displayName: string): string | null {
  if (!displayName || displayName.length > 80) {
    return 'Display name must be between 1 and 80 characters.';
  }
  return null;
}

export function validatePassword(
  password: string,
  minLength: number = 4
): string | null {
  if (password.length < minLength || password.length > 128) {
    return `Password must be between ${minLength} and 128 characters.`;
  }
  return null;
}

export function validateBio(bio: string): string | null {
  if (bio.length > 500) {
    return 'Bio must be 500 characters or fewer.';
  }
  return null;
}
