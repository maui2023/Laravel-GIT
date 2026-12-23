export type UserRole = 'admin' | 'user';
export type RecordStatus = 'active' | 'encrypted' | 'archived';

export interface Env {
  DB: D1Database;
}

export interface UserRow {
  id: number;
  username: string;
  email: string;
  display_name: string;
  password_hash: string;
  role: UserRole;
  bio: string;
  avatar_url: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface PublicUser {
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

export interface RecordRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  status: RecordStatus;
  version: string;
  encrypted_at_rest: number;
  tags: string;
  updated_at: string;
}

export interface PublicRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  status: RecordStatus;
  version: string;
  encryptedAtRest: boolean;
  tags: string[];
  updatedAt: string;
}
