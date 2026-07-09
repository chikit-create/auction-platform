import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { users, type User } from '../../db/schema.js';
import { newId, signToken } from '../../utils/auth.js';
import { HttpError } from '../../utils/http.js';
import type { RegisterInput, LoginInput } from './auth.schema.js';

/** A user object safe to return to clients (no password hash). */
export type PublicUser = Omit<User, 'passwordHash'>;

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _omit, ...rest } = user;
  return rest;
}

async function findByEmail(email: string): Promise<User | undefined> {
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return rows[0];
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await findByEmail(input.email);
    if (existing) {
      throw new HttpError(409, 'An account with that email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user: User = {
      id: newId(),
      email: input.email,
      passwordHash,
      name: input.name,
      role: 'user',
      createdAt: Date.now(),
    };
    await db.insert(users).values(user);

    return this.issue(user);
  },

  async login(input: LoginInput) {
    const user = await findByEmail(input.email);
    if (!user) throw new HttpError(401, 'Invalid email or password');

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) throw new HttpError(401, 'Invalid email or password');

    return this.issue(user);
  },

  issue(user: User) {
    const token = signToken({ sub: user.id, role: user.role });
    return { token, user: toPublicUser(user) };
  },

  async getById(id: string): Promise<PublicUser | undefined> {
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return rows[0] ? toPublicUser(rows[0]) : undefined;
  },
};
