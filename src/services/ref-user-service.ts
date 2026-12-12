import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { refUser } from "../db/schema";

const BCRYPT_COST = 10;
const MYSQL_DUP_ENTRY_ERRNO = 1062;
const EMAIL_EXISTS_MESSAGE = "Email sudah terdaftar";

export interface UserRegistrationInput {
  username: string;
  email: string;
  password: string;
}

export type UserRegistrationErrorCode = "VALIDATION_ERROR" | "EMAIL_EXISTS";

export type UserRegistrationResult =
  | { success: true }
  | { success: false; code: UserRegistrationErrorCode; errorMsg: string };

interface MysqlErrorLike {
  code?: unknown;
  errno?: unknown;
  cause?: unknown;
}

function isMysqlDuplicateEntry(error: unknown): boolean {
  let current: unknown = error;
  while (typeof current === "object" && current !== null) {
    const candidate = current as MysqlErrorLike;
    if (candidate.code === "ER_DUP_ENTRY" || candidate.errno === MYSQL_DUP_ENTRY_ERRNO) {
      return true;
    }
    current = candidate.cause;
  }
  return false;
}

/**
 * Registers a new user in REF_USER after verifying email uniqueness and hashing the password with bcrypt.
 */
export async function registerUser(
  input: UserRegistrationInput,
): Promise<UserRegistrationResult> {
  const username = input.username.trim();
  const email = input.email.trim().toLowerCase();

  if (!username) {
    return { success: false, code: "VALIDATION_ERROR", errorMsg: "Username wajib diisi" };
  }
  if (!email) {
    return { success: false, code: "VALIDATION_ERROR", errorMsg: "Email wajib diisi" };
  }
  if (!input.password) {
    return { success: false, code: "VALIDATION_ERROR", errorMsg: "Password wajib diisi" };
  }

  const db = getDb();
  const existing = await db
    .select({ refUserId: refUser.refUserId })
    .from(refUser)
    .where(eq(refUser.email, email))
    .limit(1);

  if (existing.length > 0) {
    return { success: false, code: "EMAIL_EXISTS", errorMsg: EMAIL_EXISTS_MESSAGE };
  }

  // Explicitly specify bcrypt because Bun.password.hash defaults to argon2id.
  const hashedPassword = await Bun.password.hash(input.password, {
    algorithm: "bcrypt",
    cost: BCRYPT_COST,
  });

  try {
    await db.insert(refUser).values({
      username,
      email,
      password: hashedPassword,
    });
  } catch (error) {
    if (isMysqlDuplicateEntry(error)) {
      return { success: false, code: "EMAIL_EXISTS", errorMsg: EMAIL_EXISTS_MESSAGE };
    }
    throw error;
  }

  return { success: true };
}
