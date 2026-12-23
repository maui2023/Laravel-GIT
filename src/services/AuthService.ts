import {
  type LoginPortal,
  type UpdateProfileInput,
  type UserProfile,
  parseApiResponse,
} from '../models/UserModel';

interface UserResponse {
  user: UserProfile | null;
}

interface RegisterInput {
  username: string;
  email: string;
  displayName: string;
  password: string;
}

type AuthListener = (user: UserProfile | null) => void;

/**
 * Service handling HttpOnly cookie session auth and profile updates against Cloudflare D1.
 */
export class AuthService {
  private currentUser: UserProfile | null = null;
  private initialized = false;
  private readonly listeners = new Set<AuthListener>();

  public subscribe(listener: AuthListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getCachedUser(): UserProfile | null {
    return this.currentUser;
  }

  public async ensureSessionLoaded(): Promise<UserProfile | null> {
    if (!this.initialized) {
      return this.refreshUser();
    }
    return this.currentUser;
  }

  public async refreshUser(): Promise<UserProfile | null> {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'same-origin',
      });
      const data = await parseApiResponse<UserResponse>(response);
      this.setUser(data.user);
    } catch {
      this.setUser(null);
    } finally {
      this.initialized = true;
    }
    return this.currentUser;
  }

  public async login(
    username: string,
    password: string,
    portal: LoginPortal
  ): Promise<UserProfile> {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, portal }),
    });
    const data = await parseApiResponse<{ user: UserProfile }>(response);
    this.initialized = true;
    this.setUser(data.user);
    return data.user;
  }

  public async register(input: RegisterInput): Promise<UserProfile> {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await parseApiResponse<{ user: UserProfile }>(response);
    this.initialized = true;
    this.setUser(data.user);
    return data.user;
  }

  public async logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } finally {
      this.initialized = true;
      this.setUser(null);
    }
  }

  public async updateProfile(input: UpdateProfileInput): Promise<UserProfile> {
    const response = await fetch('/api/profile', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await parseApiResponse<{ user: UserProfile }>(response);
    this.setUser(data.user);
    return data.user;
  }

  private setUser(user: UserProfile | null): void {
    this.currentUser = user;
    this.listeners.forEach((listener) => {
      listener(user);
    });
  }
}
