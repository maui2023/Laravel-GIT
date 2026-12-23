export type DataMode = 'd1' | 'sample' | 'json' | 'sqlite';
export type MobileNavMode = 'burger' | 'bottom-nav';
export type RecordStatus = 'active' | 'encrypted' | 'archived';

export interface RecordItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  status: RecordStatus;
  version: string;
  encryptedAtRest: boolean;
  updatedAt: string;
  tags: string[];
}

export interface AppMetadata {
  appName: string;
  version: string;
  dataMode: DataMode;
  mobileNavMode: MobileNavMode;
  tagline: string;
  totalRecords: number;
  encryptedRecords: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const VALID_STATUSES: ReadonlySet<string> = new Set([
  'active',
  'encrypted',
  'archived',
]);

/**
 * Validate a candidate record object against the RecordItem schema.
 */
export function validateRecord(input: unknown): ValidationResult {
  const errors: string[] = [];

  if (typeof input !== 'object' || input === null) {
    return { valid: false, errors: ['Record must be a non-null object.'] };
  }

  const record = input as Record<string, unknown>;

  if (typeof record.id !== 'number' || !Number.isInteger(record.id) || record.id <= 0) {
    errors.push('Field "id" must be a positive integer.');
  }
  if (typeof record.slug !== 'string' || record.slug.trim().length === 0) {
    errors.push('Field "slug" must be a non-empty string.');
  }
  if (typeof record.title !== 'string' || record.title.trim().length === 0) {
    errors.push('Field "title" must be a non-empty string.');
  }
  if (typeof record.category !== 'string' || record.category.trim().length === 0) {
    errors.push('Field "category" must be a non-empty string.');
  }
  if (typeof record.summary !== 'string' || record.summary.trim().length === 0) {
    errors.push('Field "summary" must be a non-empty string.');
  }
  if (typeof record.status !== 'string' || !VALID_STATUSES.has(record.status)) {
    errors.push('Field "status" must be one of: active, encrypted, archived.');
  }
  if (typeof record.version !== 'string' || record.version.trim().length === 0) {
    errors.push('Field "version" must be a non-empty string.');
  }
  if (typeof record.encryptedAtRest !== 'boolean') {
    errors.push('Field "encryptedAtRest" must be a boolean.');
  }
  if (typeof record.updatedAt !== 'string' || record.updatedAt.trim().length === 0) {
    errors.push('Field "updatedAt" must be a non-empty ISO date string.');
  }
  if (
    !Array.isArray(record.tags) ||
    !record.tags.every((tag) => typeof tag === 'string' && tag.trim().length > 0)
  ) {
    errors.push('Field "tags" must be an array of non-empty strings.');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Type guard verifying that an unknown value conforms to RecordItem.
 */
export function isValidRecord(input: unknown): input is RecordItem {
  return validateRecord(input).valid;
}
