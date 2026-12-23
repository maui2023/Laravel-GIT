import {
  buildClearSessionCookie,
  buildSessionCookie,
  cleanupExpiredSessions,
  createSession,
  deleteAllSessionsForUser,
  deleteSessionByToken,
  getAuthenticatedUser,
  getCookie,
  hashPassword,
  SESSION_COOKIE_NAME,
  toPublicUser,
  verifyPassword,
} from './auth';
import { ensureDatabaseReady, toPublicRecord } from './db';
import type { Env, RecordRow, UserRole, UserRow } from './types';
import {
  isRecordObject,
  isValidAvatarUrl,
  isValidRole,
  readTrimmedString,
  validateBio,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validateUsername,
} from './validation';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(
  data: unknown,
  status: number = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...JSON_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

function errorResponse(message: string, status: number): Response {
  return jsonResponse({ error: message }, status);
}

function isSameOriginMutation(request: Request, url: URL): boolean {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  const origin = request.headers.get('Origin');
  if (!origin) {
    return true;
  }
  try {
    return new URL(origin).origin === url.origin;
  } catch {
    return false;
  }
}

async function readJsonBody(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const data: unknown = await request.json();
    return isRecordObject(data) ? data : null;
  } catch {
    return null;
  }
}

function parseUniqueConstraintError(err: unknown): string | null {
  const message = err instanceof Error ? err.message : String(err);
  if (!message.toLowerCase().includes('unique constraint')) {
    return null;
  }
  if (message.toLowerCase().includes('username')) {
    return 'That username is already taken.';
  }
  if (message.toLowerCase().includes('email')) {
    return 'That email address is already registered.';
  }
  return 'A record with that unique value already exists.';
}

async function handleHealth(env: Env): Promise<Response> {
  const [usersRow, recordsRow] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS count FROM users').first<{
      count: number;
    }>(),
    env.DB.prepare('SELECT COUNT(*) AS count FROM records').first<{
      count: number;
    }>(),
  ]);

  return jsonResponse({
    ok: true,
    database: 'd1',
    users: usersRow?.count ?? 0,
    records: recordsRow?.count ?? 0,
  });
}

async function handleRecordsList(env: Env, url: URL): Promise<Response> {
  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  let rows: RecordRow[];

  if (q) {
    const likePattern = `%${q}%`;
    const result = await env.DB.prepare(
      `SELECT id, slug, title, category, summary, status, version, encrypted_at_rest, tags, updated_at
       FROM records
       WHERE lower(title) LIKE ? OR lower(category) LIKE ? OR lower(summary) LIKE ? OR lower(tags) LIKE ?
       ORDER BY id ASC`
    )
      .bind(likePattern, likePattern, likePattern, likePattern)
      .all<RecordRow>();
    rows = result.results;
  } else {
    const result = await env.DB.prepare(
      `SELECT id, slug, title, category, summary, status, version, encrypted_at_rest, tags, updated_at
       FROM records
       ORDER BY id ASC`
    ).all<RecordRow>();
    rows = result.results;
  }

  return jsonResponse({ records: rows.map(toPublicRecord) });
}

async function handleRecordDetail(env: Env, idParam: string): Promise<Response> {
  const id = Number.parseInt(idParam, 10);
  if (!Number.isInteger(id) || id <= 0) {
    return errorResponse('Invalid record ID.', 400);
  }

  const row = await env.DB.prepare(
    `SELECT id, slug, title, category, summary, status, version, encrypted_at_rest, tags, updated_at
     FROM records
     WHERE id = ?
     LIMIT 1`
  )
    .bind(id)
    .first<RecordRow>();

  if (!row) {
    return errorResponse('Record not found.', 404);
  }

  return jsonResponse({ record: toPublicRecord(row) });
}

async function handleStats(env: Env, request: Request): Promise<Response> {
  const user = await getAuthenticatedUser(env.DB, request);
  const [totalRecords, encryptedRecords] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS count FROM records').first<{
      count: number;
    }>(),
    env.DB.prepare(
      'SELECT COUNT(*) AS count FROM records WHERE encrypted_at_rest = 1'
    ).first<{ count: number }>(),
  ]);

  if (user?.role === 'admin') {
    const [totalUsers, activeUsers, adminUsers] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS count FROM users').first<{
        count: number;
      }>(),
      env.DB.prepare(
        'SELECT COUNT(*) AS count FROM users WHERE is_active = 1'
      ).first<{ count: number }>(),
      env.DB.prepare(
        "SELECT COUNT(*) AS count FROM users WHERE role = 'admin'"
      ).first<{ count: number }>(),
    ]);

    return jsonResponse({
      totalRecords: totalRecords?.count ?? 0,
      encryptedRecords: encryptedRecords?.count ?? 0,
      totalUsers: totalUsers?.count ?? 0,
      activeUsers: activeUsers?.count ?? 0,
      adminUsers: adminUsers?.count ?? 0,
    });
  }

  return jsonResponse({
    totalRecords: totalRecords?.count ?? 0,
    encryptedRecords: encryptedRecords?.count ?? 0,
  });
}

async function handleLogin(
  env: Env,
  request: Request,
  url: URL,
  ctx: ExecutionContext
): Promise<Response> {
  const body = await readJsonBody(request);
  if (!body) {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const username = readTrimmedString(body, 'username');
  const password = typeof body.password === 'string' ? body.password : '';
  const portal = readTrimmedString(body, 'portal') === 'admin' ? 'admin' : 'user';

  if (!username || !password) {
    return errorResponse('Username and password are required.', 400);
  }

  const user = await env.DB.prepare(
    `SELECT id, username, email, display_name, password_hash, role,
            bio, avatar_url, is_active, created_at, updated_at
     FROM users
     WHERE username = ? OR email = ?
     LIMIT 1`
  )
    .bind(username, username)
    .first<UserRow>();

  if (!user) {
    return errorResponse('Invalid username or password.', 401);
  }

  const passwordValid = await verifyPassword(password, user.password_hash);
  if (!passwordValid) {
    return errorResponse('Invalid username or password.', 401);
  }

  if (user.is_active !== 1) {
    return errorResponse(
      'This account is disabled. Please contact an administrator.',
      403
    );
  }

  if (portal === 'admin' && user.role !== 'admin') {
    return errorResponse(
      'Admin privileges are required to sign in to the Admin Portal.',
      403
    );
  }

  const token = await createSession(env.DB, user.id);
  ctx.waitUntil(cleanupExpiredSessions(env.DB));

  return jsonResponse(
    { user: toPublicUser(user) },
    200,
    { 'Set-Cookie': buildSessionCookie(token, url) }
  );
}

async function handleRegister(
  env: Env,
  request: Request,
  url: URL
): Promise<Response> {
  const body = await readJsonBody(request);
  if (!body) {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const username = readTrimmedString(body, 'username');
  const email = readTrimmedString(body, 'email').toLowerCase();
  const displayName = readTrimmedString(body, 'displayName') || username;
  const password = typeof body.password === 'string' ? body.password : '';

  const errMsg =
    validateUsername(username) ||
    validateEmail(email) ||
    validateDisplayName(displayName) ||
    validatePassword(password, 4);

  if (errMsg) {
    return errorResponse(errMsg, 400);
  }

  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  try {
    const insertResult = await env.DB.prepare(
      `INSERT INTO users (username, email, display_name, password_hash, role, bio, avatar_url, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'user', '', '', 1, ?, ?)`
    )
      .bind(username, email, displayName, passwordHash, now, now)
      .run();

    const newId = insertResult.meta.last_row_id;
    const created = await env.DB.prepare(
      `SELECT id, username, email, display_name, password_hash, role,
              bio, avatar_url, is_active, created_at, updated_at
       FROM users WHERE id = ? LIMIT 1`
    )
      .bind(newId)
      .first<UserRow>();

    if (!created) {
      return errorResponse('Account could not be loaded after creation.', 500);
    }

    const token = await createSession(env.DB, created.id);
    return jsonResponse(
      { user: toPublicUser(created) },
      201,
      { 'Set-Cookie': buildSessionCookie(token, url) }
    );
  } catch (err) {
    const uniqueMsg = parseUniqueConstraintError(err);
    if (uniqueMsg) {
      return errorResponse(uniqueMsg, 409);
    }
    throw err;
  }
}

async function handleLogout(
  env: Env,
  request: Request,
  url: URL
): Promise<Response> {
  const token = getCookie(request, SESSION_COOKIE_NAME);
  if (token) {
    await deleteSessionByToken(env.DB, token);
  }
  return jsonResponse(
    { ok: true },
    200,
    { 'Set-Cookie': buildClearSessionCookie(url) }
  );
}

async function handleMe(env: Env, request: Request): Promise<Response> {
  const user = await getAuthenticatedUser(env.DB, request);
  return jsonResponse({ user: user ? toPublicUser(user) : null });
}

async function handleUpdateProfile(
  env: Env,
  request: Request
): Promise<Response> {
  const user = await getAuthenticatedUser(env.DB, request);
  if (!user) {
    return errorResponse('Authentication required.', 401);
  }

  const body = await readJsonBody(request);
  if (!body) {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const displayName =
    body.displayName !== undefined
      ? readTrimmedString(body, 'displayName')
      : user.display_name;
  const email =
    body.email !== undefined
      ? readTrimmedString(body, 'email').toLowerCase()
      : user.email;
  const bio =
    body.bio !== undefined ? readTrimmedString(body, 'bio') : user.bio;
  const avatarUrl =
    body.avatarUrl !== undefined
      ? readTrimmedString(body, 'avatarUrl')
      : user.avatar_url;

  const currentPassword =
    typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword =
    typeof body.newPassword === 'string' ? body.newPassword : '';

  const errMsg =
    validateDisplayName(displayName) ||
    validateEmail(email) ||
    validateBio(bio) ||
    (isValidAvatarUrl(avatarUrl)
      ? null
      : 'Avatar URL must be a valid http(s) URL (max 500 characters).');

  if (errMsg) {
    return errorResponse(errMsg, 400);
  }

  let nextPasswordHash = user.password_hash;
  if (newPassword) {
    if (!currentPassword) {
      return errorResponse(
        'Please enter your current password to set a new password.',
        400
      );
    }
    const matches = await verifyPassword(currentPassword, user.password_hash);
    if (!matches) {
      return errorResponse('Current password is incorrect.', 403);
    }
    const pwErr = validatePassword(newPassword, 4);
    if (pwErr) {
      return errorResponse(pwErr, 400);
    }
    nextPasswordHash = await hashPassword(newPassword);
  }

  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  try {
    await env.DB.prepare(
      `UPDATE users
       SET display_name = ?, email = ?, bio = ?, avatar_url = ?, password_hash = ?, updated_at = ?
       WHERE id = ?`
    )
      .bind(displayName, email, bio, avatarUrl, nextPasswordHash, now, user.id)
      .run();

    const updated = await env.DB.prepare(
      `SELECT id, username, email, display_name, password_hash, role,
              bio, avatar_url, is_active, created_at, updated_at
       FROM users WHERE id = ? LIMIT 1`
    )
      .bind(user.id)
      .first<UserRow>();

    if (!updated) {
      return errorResponse('Profile not found.', 404);
    }

    return jsonResponse({ user: toPublicUser(updated) });
  } catch (err) {
    const uniqueMsg = parseUniqueConstraintError(err);
    if (uniqueMsg) {
      return errorResponse(uniqueMsg, 409);
    }
    throw err;
  }
}

async function requireAdmin(
  env: Env,
  request: Request
): Promise<UserRow | Response> {
  const user = await getAuthenticatedUser(env.DB, request);
  if (!user) {
    return errorResponse('Authentication required.', 401);
  }
  if (user.role !== 'admin') {
    return errorResponse('Admin privileges required.', 403);
  }
  return user;
}

async function handleAdminListUsers(
  env: Env,
  request: Request,
  url: URL
): Promise<Response> {
  const authResult = await requireAdmin(env, request);
  if (authResult instanceof Response) {
    return authResult;
  }

  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  const roleFilter = (url.searchParams.get('role') ?? '').trim().toLowerCase();

  let rows: UserRow[];
  if (q && (roleFilter === 'admin' || roleFilter === 'user')) {
    const pattern = `%${q}%`;
    const result = await env.DB.prepare(
      `SELECT id, username, email, display_name, password_hash, role,
              bio, avatar_url, is_active, created_at, updated_at
       FROM users
       WHERE role = ? AND (lower(username) LIKE ? OR lower(email) LIKE ? OR lower(display_name) LIKE ?)
       ORDER BY id ASC`
    )
      .bind(roleFilter, pattern, pattern, pattern)
      .all<UserRow>();
    rows = result.results;
  } else if (roleFilter === 'admin' || roleFilter === 'user') {
    const result = await env.DB.prepare(
      `SELECT id, username, email, display_name, password_hash, role,
              bio, avatar_url, is_active, created_at, updated_at
       FROM users
       WHERE role = ?
       ORDER BY id ASC`
    )
      .bind(roleFilter)
      .all<UserRow>();
    rows = result.results;
  } else if (q) {
    const pattern = `%${q}%`;
    const result = await env.DB.prepare(
      `SELECT id, username, email, display_name, password_hash, role,
              bio, avatar_url, is_active, created_at, updated_at
       FROM users
       WHERE lower(username) LIKE ? OR lower(email) LIKE ? OR lower(display_name) LIKE ?
       ORDER BY id ASC`
    )
      .bind(pattern, pattern, pattern)
      .all<UserRow>();
    rows = result.results;
  } else {
    const result = await env.DB.prepare(
      `SELECT id, username, email, display_name, password_hash, role,
              bio, avatar_url, is_active, created_at, updated_at
       FROM users
       ORDER BY id ASC`
    ).all<UserRow>();
    rows = result.results;
  }

  return jsonResponse({ users: rows.map(toPublicUser) });
}

async function handleAdminCreateUser(
  env: Env,
  request: Request
): Promise<Response> {
  const authResult = await requireAdmin(env, request);
  if (authResult instanceof Response) {
    return authResult;
  }

  const body = await readJsonBody(request);
  if (!body) {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const username = readTrimmedString(body, 'username');
  const email = readTrimmedString(body, 'email').toLowerCase();
  const displayName = readTrimmedString(body, 'displayName') || username;
  const password = typeof body.password === 'string' ? body.password : '';
  const role: UserRole = isValidRole(body.role) ? body.role : 'user';
  const bio = readTrimmedString(body, 'bio');
  const avatarUrl = readTrimmedString(body, 'avatarUrl');
  const isActive = body.isActive === false ? 0 : 1;

  const errMsg =
    validateUsername(username) ||
    validateEmail(email) ||
    validateDisplayName(displayName) ||
    validatePassword(password, 4) ||
    validateBio(bio) ||
    (isValidAvatarUrl(avatarUrl)
      ? null
      : 'Avatar URL must be a valid http(s) URL (max 500 characters).');

  if (errMsg) {
    return errorResponse(errMsg, 400);
  }

  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  try {
    const insertResult = await env.DB.prepare(
      `INSERT INTO users (username, email, display_name, password_hash, role, bio, avatar_url, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        username,
        email,
        displayName,
        passwordHash,
        role,
        bio,
        avatarUrl,
        isActive,
        now,
        now
      )
      .run();

    const created = await env.DB.prepare(
      `SELECT id, username, email, display_name, password_hash, role,
              bio, avatar_url, is_active, created_at, updated_at
       FROM users WHERE id = ? LIMIT 1`
    )
      .bind(insertResult.meta.last_row_id)
      .first<UserRow>();

    if (!created) {
      return errorResponse('User could not be loaded after creation.', 500);
    }

    return jsonResponse({ user: toPublicUser(created) }, 201);
  } catch (err) {
    const uniqueMsg = parseUniqueConstraintError(err);
    if (uniqueMsg) {
      return errorResponse(uniqueMsg, 409);
    }
    throw err;
  }
}

async function handleAdminUpdateUser(
  env: Env,
  request: Request,
  idParam: string
): Promise<Response> {
  const admin = await requireAdmin(env, request);
  if (admin instanceof Response) {
    return admin;
  }

  const userId = Number.parseInt(idParam, 10);
  if (!Number.isInteger(userId) || userId <= 0) {
    return errorResponse('Invalid user ID.', 400);
  }

  const target = await env.DB.prepare(
    `SELECT id, username, email, display_name, password_hash, role,
            bio, avatar_url, is_active, created_at, updated_at
     FROM users WHERE id = ? LIMIT 1`
  )
    .bind(userId)
    .first<UserRow>();

  if (!target) {
    return errorResponse('User not found.', 404);
  }

  const body = await readJsonBody(request);
  if (!body) {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const username =
    body.username !== undefined
      ? readTrimmedString(body, 'username')
      : target.username;
  const email =
    body.email !== undefined
      ? readTrimmedString(body, 'email').toLowerCase()
      : target.email;
  const displayName =
    body.displayName !== undefined
      ? readTrimmedString(body, 'displayName')
      : target.display_name;
  const bio =
    body.bio !== undefined ? readTrimmedString(body, 'bio') : target.bio;
  const avatarUrl =
    body.avatarUrl !== undefined
      ? readTrimmedString(body, 'avatarUrl')
      : target.avatar_url;
  const role: UserRole =
    body.role !== undefined
      ? isValidRole(body.role)
        ? body.role
        : target.role
      : target.role;
  const isActive =
    typeof body.isActive === 'boolean'
      ? body.isActive
        ? 1
        : 0
      : target.is_active;
  const newPassword =
    typeof body.password === 'string' && body.password.length > 0
      ? body.password
      : '';

  if (body.role !== undefined && !isValidRole(body.role)) {
    return errorResponse('Role must be either "admin" or "user".', 400);
  }

  // Prevent locking out the last active admin or self-disabling
  if (target.id === admin.id && isActive === 0) {
    return errorResponse('You cannot deactivate your own admin account.', 400);
  }
  if (target.id === admin.id && role !== 'admin') {
    return errorResponse('You cannot remove admin role from yourself.', 400);
  }
  if (target.role === 'admin' && (role !== 'admin' || isActive === 0)) {
    const adminCount = await env.DB.prepare(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_active = 1"
    ).first<{ count: number }>();
    if ((adminCount?.count ?? 0) <= 1) {
      return errorResponse(
        'Cannot demote or deactivate the last active administrator.',
        400
      );
    }
  }

  const errMsg =
    validateUsername(username) ||
    validateEmail(email) ||
    validateDisplayName(displayName) ||
    validateBio(bio) ||
    (isValidAvatarUrl(avatarUrl)
      ? null
      : 'Avatar URL must be a valid http(s) URL (max 500 characters).') ||
    (newPassword ? validatePassword(newPassword, 4) : null);

  if (errMsg) {
    return errorResponse(errMsg, 400);
  }

  const passwordHash = newPassword
    ? await hashPassword(newPassword)
    : target.password_hash;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  try {
    await env.DB.prepare(
      `UPDATE users
       SET username = ?, email = ?, display_name = ?, password_hash = ?,
           role = ?, bio = ?, avatar_url = ?, is_active = ?, updated_at = ?
       WHERE id = ?`
    )
      .bind(
        username,
        email,
        displayName,
        passwordHash,
        role,
        bio,
        avatarUrl,
        isActive,
        now,
        target.id
      )
      .run();

    // Revoke existing sessions if user was deactivated
    if (isActive === 0) {
      await deleteAllSessionsForUser(env.DB, target.id);
    }

    const updated = await env.DB.prepare(
      `SELECT id, username, email, display_name, password_hash, role,
              bio, avatar_url, is_active, created_at, updated_at
       FROM users WHERE id = ? LIMIT 1`
    )
      .bind(target.id)
      .first<UserRow>();

    if (!updated) {
      return errorResponse('User not found.', 404);
    }

    return jsonResponse({ user: toPublicUser(updated) });
  } catch (err) {
    const uniqueMsg = parseUniqueConstraintError(err);
    if (uniqueMsg) {
      return errorResponse(uniqueMsg, 409);
    }
    throw err;
  }
}

async function handleAdminDeleteUser(
  env: Env,
  request: Request,
  idParam: string
): Promise<Response> {
  const admin = await requireAdmin(env, request);
  if (admin instanceof Response) {
    return admin;
  }

  const userId = Number.parseInt(idParam, 10);
  if (!Number.isInteger(userId) || userId <= 0) {
    return errorResponse('Invalid user ID.', 400);
  }

  if (userId === admin.id) {
    return errorResponse('You cannot delete your own active account.', 400);
  }

  const target = await env.DB.prepare(
    'SELECT id, role, is_active FROM users WHERE id = ? LIMIT 1'
  )
    .bind(userId)
    .first<{ id: number; role: UserRole; is_active: number }>();

  if (!target) {
    return errorResponse('User not found.', 404);
  }

  if (target.role === 'admin' && target.is_active === 1) {
    const adminCount = await env.DB.prepare(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_active = 1"
    ).first<{ count: number }>();
    if ((adminCount?.count ?? 0) <= 1) {
      return errorResponse(
        'Cannot delete the last active administrator account.',
        400
      );
    }
  }

  await deleteAllSessionsForUser(env.DB, userId);
  await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(userId).run();

  return jsonResponse({ ok: true, deletedId: userId });
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (!pathname.startsWith('/api/')) {
      return errorResponse('Not Found', 404);
    }

    if (!isSameOriginMutation(request, url)) {
      return errorResponse('Cross-origin mutation rejected.', 403);
    }

    try {
      await ensureDatabaseReady(env.DB);

      const method = request.method.toUpperCase();

      if (pathname === '/api/health' && method === 'GET') {
        return await handleHealth(env);
      }

      if (pathname === '/api/stats' && method === 'GET') {
        return await handleStats(env, request);
      }

      if (pathname === '/api/records' && method === 'GET') {
        return await handleRecordsList(env, url);
      }

      const recordMatch = /^\/api\/records\/(\d+)$/.exec(pathname);
      if (recordMatch && method === 'GET') {
        return await handleRecordDetail(env, recordMatch[1] ?? '');
      }

      if (pathname === '/api/auth/login' && method === 'POST') {
        return await handleLogin(env, request, url, ctx);
      }

      if (pathname === '/api/auth/register' && method === 'POST') {
        return await handleRegister(env, request, url);
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        return await handleLogout(env, request, url);
      }

      if (pathname === '/api/auth/me' && method === 'GET') {
        return await handleMe(env, request);
      }

      if (pathname === '/api/profile' && method === 'GET') {
        const user = await getAuthenticatedUser(env.DB, request);
        if (!user) {
          return errorResponse('Authentication required.', 401);
        }
        return jsonResponse({ user: toPublicUser(user) });
      }

      if (
        pathname === '/api/profile' &&
        (method === 'PUT' || method === 'PATCH')
      ) {
        return await handleUpdateProfile(env, request);
      }

      if (pathname === '/api/admin/users' && method === 'GET') {
        return await handleAdminListUsers(env, request, url);
      }

      if (pathname === '/api/admin/users' && method === 'POST') {
        return await handleAdminCreateUser(env, request);
      }

      const adminUserMatch = /^\/api\/admin\/users\/(\d+)$/.exec(pathname);
      if (adminUserMatch) {
        const idParam = adminUserMatch[1] ?? '';
        if (method === 'PUT' || method === 'PATCH') {
          return await handleAdminUpdateUser(env, request, idParam);
        }
        if (method === 'DELETE') {
          return await handleAdminDeleteUser(env, request, idParam);
        }
      }

      return errorResponse('API endpoint not found.', 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          level: 'error',
          message: 'Worker API error',
          path: pathname,
          method: request.method,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return errorResponse('An unexpected server error occurred.', 500);
    }
  },
} satisfies ExportedHandler<Env>;
