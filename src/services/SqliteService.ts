import {
  type AppMetadata,
  type DataMode,
  type MobileNavMode,
  type RecordItem,
  isValidRecord,
} from '../models/RecordModel';
import { parseApiResponse } from '../models/UserModel';

interface RecordsResponse {
  records: RecordItem[];
}

interface RecordDetailResponse {
  record: RecordItem;
}

interface StatsResponse {
  totalRecords: number;
  encryptedRecords: number;
  totalUsers?: number;
  activeUsers?: number;
  adminUsers?: number;
}

/**
 * Async data service backed by Cloudflare D1 via the Worker API (/api/*).
 */
export class SqliteService {
  private readonly appName: string;
  private readonly version: string;
  private readonly dataMode: DataMode;
  private readonly mobileNavMode: MobileNavMode;
  private readonly tagline: string;

  constructor() {
    this.appName = import.meta.env.VITE_APP_NAME?.trim() || 'Laravel-GIT';
    this.version = import.meta.env.VITE_APP_VERSION?.trim() || '2027';
    this.dataMode = this.resolveDataMode(import.meta.env.VITE_DATA_MODE);
    this.mobileNavMode = this.resolveMobileNavMode(
      import.meta.env.VITE_MOBILE_NAV_MODE
    );
    this.tagline =
      import.meta.env.VITE_APP_TAGLINE?.trim() ||
      'Serverless Laravel-Inspired TypeScript Framework powered by Cloudflare D1';
  }

  /**
   * Return all records from Cloudflare D1.
   */
  public async getAllRecords(): Promise<RecordItem[]> {
    const response = await fetch('/api/records', { credentials: 'same-origin' });
    const data = await parseApiResponse<RecordsResponse>(response);
    return data.records.filter(isValidRecord).map((record) => ({
      ...record,
      tags: [...record.tags],
    }));
  }

  /**
   * Find a single record by numeric ID from Cloudflare D1.
   */
  public async getRecordById(id: number): Promise<RecordItem | null> {
    if (!Number.isInteger(id) || id <= 0) {
      return null;
    }
    const response = await fetch(`/api/records/${id}`, {
      credentials: 'same-origin',
    });
    if (response.status === 404) {
      return null;
    }
    const data = await parseApiResponse<RecordDetailResponse>(response);
    return isValidRecord(data.record)
      ? { ...data.record, tags: [...data.record.tags] }
      : null;
  }

  /**
   * Search records in Cloudflare D1 using parameterized SQL LIKE queries.
   */
  public async searchRecords(query: string): Promise<RecordItem[]> {
    const trimmed = query.trim();
    const url = trimmed
      ? `/api/records?q=${encodeURIComponent(trimmed)}`
      : '/api/records';
    const response = await fetch(url, { credentials: 'same-origin' });
    const data = await parseApiResponse<RecordsResponse>(response);
    return data.records.filter(isValidRecord).map((record) => ({
      ...record,
      tags: [...record.tags],
    }));
  }

  /**
   * Return application metadata populated with live counts from Cloudflare D1.
   */
  public async getMetadata(): Promise<AppMetadata> {
    let totalRecords = 0;
    let encryptedRecords = 0;

    try {
      const response = await fetch('/api/stats', { credentials: 'same-origin' });
      const stats = await parseApiResponse<StatsResponse>(response);
      totalRecords = stats.totalRecords;
      encryptedRecords = stats.encryptedRecords;
    } catch {
      totalRecords = 0;
      encryptedRecords = 0;
    }

    return {
      appName: this.appName,
      version: this.version,
      dataMode: this.dataMode,
      mobileNavMode: this.mobileNavMode,
      tagline: this.tagline,
      totalRecords,
      encryptedRecords,
    };
  }

  private resolveDataMode(rawMode: string | undefined): DataMode {
    if (rawMode === 'json' || rawMode === 'sqlite' || rawMode === 'sample') {
      return rawMode;
    }
    return 'd1';
  }

  private resolveMobileNavMode(rawMode: string | undefined): MobileNavMode {
    if (rawMode?.trim().toLowerCase() === 'burger') {
      return 'burger';
    }
    return 'bottom-nav';
  }
}
