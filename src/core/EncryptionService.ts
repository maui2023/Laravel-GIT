export interface EncryptedPayload {
  algorithm: 'AES-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

/**
 * Client-side Web Crypto API utility (AES-GCM + PBKDF2).
 * Contains zero hardcoded secrets; passphrases must be supplied at runtime.
 */
export class EncryptionService {
  private readonly encoder = new TextEncoder();
  private readonly decoder = new TextDecoder();

  /**
   * Check whether the browser supports Web Crypto subtle operations.
   */
  public isSupported(): boolean {
    return (
      typeof globalThis.crypto !== 'undefined' &&
      typeof globalThis.crypto.subtle !== 'undefined'
    );
  }

  /**
   * Encrypt UTF-8 plaintext with a runtime-supplied passphrase.
   */
  public async encrypt(
    plaintext: string,
    passphrase: string
  ): Promise<EncryptedPayload> {
    this.assertSupported();
    if (!passphrase) {
      throw new Error('Passphrase is required for encryption.');
    }

    const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const key = await this.deriveKey(passphrase, salt, ['encrypt']);

    const encrypted = await globalThis.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      this.encoder.encode(plaintext)
    );

    return {
      algorithm: 'AES-GCM',
      kdf: 'PBKDF2-SHA256',
      iterations: PBKDF2_ITERATIONS,
      salt: this.toBase64(salt),
      iv: this.toBase64(iv),
      ciphertext: this.toBase64(new Uint8Array(encrypted)),
    };
  }

  /**
   * Decrypt an AES-GCM payload using a runtime-supplied passphrase.
   */
  public async decrypt(
    payload: EncryptedPayload,
    passphrase: string
  ): Promise<string> {
    this.assertSupported();
    if (!passphrase) {
      throw new Error('Passphrase is required for decryption.');
    }

    const salt = this.fromBase64(payload.salt);
    const iv = this.fromBase64(payload.iv);
    const ciphertext = this.fromBase64(payload.ciphertext);
    const key = await this.deriveKey(
      passphrase,
      salt,
      ['decrypt'],
      payload.iterations
    );

    const decrypted = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );

    return this.decoder.decode(decrypted);
  }

  /**
   * Compute a SHA-256 hex digest for integrity checks.
   */
  public async sha256Hex(input: string): Promise<string> {
    this.assertSupported();
    const digest = await globalThis.crypto.subtle.digest(
      'SHA-256',
      this.encoder.encode(input)
    );
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  private async deriveKey(
    passphrase: string,
    salt: BufferSource,
    usages: KeyUsage[],
    iterations: number = PBKDF2_ITERATIONS
  ): Promise<CryptoKey> {
    const keyMaterial = await globalThis.crypto.subtle.importKey(
      'raw',
      this.encoder.encode(passphrase),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return globalThis.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      usages
    );
  }

  private assertSupported(): void {
    if (!this.isSupported()) {
      throw new Error('Web Crypto API is not available in this environment.');
    }
  }

  private toBase64(bytes: Uint8Array): string {
    let binary = '';
    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }
    return btoa(binary);
  }

  private fromBase64(base64: string): Uint8Array<ArrayBuffer> {
    const binary = atob(base64);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
}
