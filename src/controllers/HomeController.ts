import { EncryptionService } from '../core/EncryptionService';
import { SqliteService } from '../services/SqliteService';
import { HomeView } from '../views/HomeView';

/**
 * Primary application controller coordinating SqliteService data and HomeView templates.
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

  /**
   * Render the Laravel-GIT 2027 landing page.
   */
  public async index(): Promise<void> {
    const [metadata, records] = await Promise.all([
      this.sqliteService.getMetadata(),
      this.sqliteService.getAllRecords(),
    ]);
    this.view.renderLanding(metadata, records);
  }

  /**
   * Render the MVC architecture & features overview page.
   */
  public async features(): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderFeatures(metadata);
  }

  /**
   * Render the searchable sample records explorer.
   */
  public async records(initialQuery: string = ''): Promise<void> {
    const [metadata, records] = await Promise.all([
      this.sqliteService.getMetadata(),
      this.sqliteService.searchRecords(initialQuery),
    ]);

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
  }

  /**
   * Render a single record detail page.
   */
  public async showRecord(idParam: string): Promise<void> {
    const id = Number.parseInt(idParam, 10);
    const [metadata, record] = await Promise.all([
      this.sqliteService.getMetadata(),
      Number.isInteger(id) ? this.sqliteService.getRecordById(id) : Promise.resolve(null),
    ]);
    this.view.renderRecordDetail(metadata, record, idParam);
  }

  /**
   * Render the security & encrypted SQLite3 workflow page.
   */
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

  /**
   * Render the 404 Not Found view.
   */
  public async notFound(path: string): Promise<void> {
    const metadata = await this.sqliteService.getMetadata();
    this.view.renderNotFound(metadata, path);
  }
}
