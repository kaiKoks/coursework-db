import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { client } from '@/db';

const secretKey = process.env.SESSION_SECRET || 'default-dev-secret-change-in-production-123';
const encodedKey = new TextEncoder().encode(secretKey);

export interface SessionPayload {
  userId: number;
  login: string;
  role: string;
  fio?: string | null;
  expiresAt: Date;
}

export interface AuthUser {
  id: number;
  login: string;
  role: string;
  fio?: string | null;
  department?: string | null;
}

/**
 * Verify user credentials against PostgreSQL using pgcrypto crypt().
 * Returns user data if valid, null otherwise.
 */
export async function verifyCredentials(login: string, password: string): Promise<AuthUser | null> {
  try {
    const rows = await client<AuthUser[]>`
      SELECT
        u."PK_user_system" as id,
        u."login",
        r."name_role" as role,
        s."fio",
        p."name_podrazdelenia" as department
      FROM "user_system" u
      LEFT JOIN "user_role" r ON u."PK_user_role" = r."PK_user_role"
      LEFT JOIN "Sotrudnik" s ON u."PK_sotrudnik" = s."PK_sotrudnik"
      LEFT JOIN "podrazdelenie" p ON s."PK_podrazdelenie" = p."PK_podrazdelenie"
      WHERE u."login" = ${login}
        AND u."password" = crypt(${password}, u."password")
    `;
    return rows[0] || null;
  } catch (err) {
    console.error('Auth verification error:', err);
    return null;
  }
}

/**
 * Encrypt session payload into a JWT.
 */
async function encrypt(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload, expiresAt: payload.expiresAt.toISOString() })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey);
}

/**
 * Decrypt and verify a JWT session token.
 */
export async function decrypt(token: string | undefined = ''): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ['HS256'],
    });
    return {
      userId: payload.userId as number,
      login: payload.login as string,
      role: payload.role as string,
      fio: (payload.fio as string) || null,
      expiresAt: new Date(payload.expiresAt as string),
    };
  } catch {
    return null;
  }
}

/**
 * Create a session for the user and set an HttpOnly cookie.
 */
export async function createSession(user: AuthUser): Promise<void> {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const session = await encrypt({
    userId: user.id,
    login: user.login,
    role: user.role,
    fio: user.fio,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  });
}

/**
 * Delete the session cookie.
 */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}

/**
 * Get the current session from the cookie.
 * Cached per React render pass.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  return decrypt(token);
});

/**
 * Verify session and redirect to login if not authenticated.
 * Returns the session payload if valid.
 */
export const verifySession = cache(async (): Promise<SessionPayload> => {
  const session = await getSession();
  if (!session?.userId) {
    redirect('/login');
  }
  return session;
});

/**
 * Get the authenticated user's ID, with fallback for backwards compatibility.
 */
export async function getAuthUserId(): Promise<number> {
  const session = await getSession();
  return session?.userId ?? 2; // fallback to Табельщик for safety
}
