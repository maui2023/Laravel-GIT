import { EncryptionService } from '../core/EncryptionService';
import { SqliteService } from '../services/SqliteService';
import { HomeView } from '../views/HomeView';

/**
 * Primary public controller coordinating SqliteService (Cloudflare D1 API) and HomeView templates.
 */
export class HomeController {
  private readonly sqliteService: SqliteService;
  private readonly encryptionService: EncryptionService;
  private readonly view: HomeView;

  constructor(
    sqliteService: SqliteService,
    encryptionService: EncryptionService,
    view: HomeView
  ) {
    this.sqliteService = sqliteService;
    this.encryptionService = encryptionService;
    this.view = view;
  }

  public async index(): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    try {
      const records = await this.sqliteService.getAllRecords();
      this.view.renderLanding(metadata, records);
    } catch (err) {
      this.view.renderError(
        metadata,
        err instanceof Error
          ? err.message
          : 'Could not load records from Cloudflare D1.'
      );
    }
  }

  public async features(): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderFeatures(metadata);
  }

  public async records(initialQuery: string = ''): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    try {
      const records = await this.sqliteService.searchRecords(initialQuery);

      const handleSearch = async (nextQuery: string): Promise<void> => {
        const filtered = await this.sqliteService.searchRecords(nextQuery);
        this.view.renderRecords(metadata, filtered, nextQuery, (q) => {
          void handleSearch(q);
        });
        const input = document.querySelector<HTMLInputElement>(
          '#record-search-input'
        );
        if (input) {
          input.focus();
          input.setSelectionRange(nextQuery.length, nextQuery.length);
        }
      };

      this.view.renderRecords(metadata, records, initialQuery, (q) => {
        void handleSearch(q);
      });
    } catch (err) {
      this.view.renderError(
        metadata,
        err instanceof Error
          ? err.message
          : 'Could not search records in Cloudflare D1.'
      );
    }
  }

  public async showRecord(idParam: string): Promise<void> {
    const id = Number.parseInt(idParam, 10);
    const metadata = await this.sqliteService.getMetadata();
    try {
      const record = Number.isInteger(id)
        ? await this.sqliteService.getRecordById(id)
        : null;
      this.view.renderRecordDetail(metadata, record, idParam);
    } catch (err) {
      this.view.renderError(
        metadata,
        err instanceof Error
          ? err.message
          : 'Could not load record from Cloudflare D1.'
      );
    }
  }

  public async security(): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderSecurity(metadata, this.encryptionService.isSupported(), {
      onEncryptTest: async (plaintext: string, passphrase: string) => {
        const encrypted = await this.encryptionService.encrypt(
          plaintext,
          passphrase
        );
        const decrypted = await this.encryptionService.decrypt(
          encrypted,
          passphrase
        );
        return JSON.stringify(
          {
            algorithm: encrypted.algorithm,
            kdf: encrypted.kdf,
            iv: encrypted.iv,
            ciphertextPreview: `${encrypted.ciphertext.slice(0, 32)}...`,
            decryptedMatch: decrypted === plaintext,
          },
          null,
          2
        );
      },
    });
  }

  public async notFound(path: string): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderNotFound(metadata, path);
  }
}
