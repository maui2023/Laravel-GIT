export type UserRole = 'admin' | 'user';
export type LoginPortal = 'admin' | 'user';

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: UserRole;
  bio: string;
  avatarUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  username: string;
  email: string;
  displayName: string;
  password: string;
  role: UserRole;
  bio: string;
  avatarUrl: string;
  isActive: boolean;
}

export interface UpdateUserInput {
  username?: string;
  email?: string;
  displayName?: string;
  password?: string;
  role?: UserRole;
  bio?: string;
  avatarUrl?: string;
  isActive?: boolean;
}

export interface UpdateProfileInput {
  displayName: string;
  email: string;
  bio: string;
  avatarUrl: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface ApiErrorPayload {
  error?: string;
}

export class ApiRequestError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

export async function parseApiResponse<T>(response: Response): Promise<T> {
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errMessage =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof (payload as ApiErrorPayload).error === 'string'
        ? (payload as ApiErrorPayload).error!
        : `Request failed with status ${response.status}.`;
    throw new ApiRequestError(errMessage, response.status);
  }

  return payload as T;
}
