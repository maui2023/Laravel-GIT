import {
  type CreateUserInput,
  type UpdateUserInput,
  type UserProfile,
  parseApiResponse,
} from '../models/UserModel';

interface UsersListResponse {
  users: UserProfile[];
}

interface SingleUserResponse {
  user: UserProfile;
}

/**
 * Admin-only user management CRUD service backed by Cloudflare D1.
 */
export class UserService {
  public async listUsers(
    query: string = '',
    role: string = ''
  ): Promise<UserProfile[]> {
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set('q', query.trim());
    }
    if (role === 'admin' || role === 'user') {
      params.set('role', role);
    }
    const qs = params.toString();
    const response = await fetch(
      qs ? `/api/admin/users?${qs}` : '/api/admin/users',
      { credentials: 'same-origin' }
    );
    const data = await parseApiResponse<UsersListResponse>(response);
    return data.users;
  }

  public async createUser(input: CreateUserInput): Promise<UserProfile> {
    const response = await fetch('/api/admin/users', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await parseApiResponse<SingleUserResponse>(response);
    return data.user;
  }

  public async updateUser(
    id: number,
    input: UpdateUserInput
  ): Promise<UserProfile> {
    const response = await fetch(`/api/admin/users/${id}`, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await parseApiResponse<SingleUserResponse>(response);
    return data.user;
  }

  public async deleteUser(id: number): Promise<void> {
    const response = await fetch(`/api/admin/users/${id}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    await parseApiResponse<{ ok: boolean; deletedId: number }>(response);
  }
}
