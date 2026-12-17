import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { refUser, userSessionLog } from "../db/schema";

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

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------

const INVALID_CREDENTIALS_MESSAGE = "Email/Username atau password salah";

export interface UserLoginInput {
  username?: string;
  email?: string;
  password: string;
}

export type UserLoginErrorCode = "VALIDATION_ERROR" | "INVALID_CREDENTIALS";

export type UserLoginResult =
  | { success: true; token: string }
  | { success: false; code: UserLoginErrorCode; errorMsg: string };

/**
 * Authenticates a user by username or email, verifies the password,
 * and stores a new UUID session token in USER_SESSION_LOG.
 *
 * Error messages for "user not found" and "wrong password" are intentionally
 * identical to prevent user enumeration attacks.
 */
export async function loginUser(input: UserLoginInput): Promise<UserLoginResult> {
  const username = input.username?.trim() ?? "";
  const email = input.email?.trim().toLowerCase() ?? "";

  const hasUsername = username.length > 0;
  const hasEmail = email.length > 0;

  if (hasUsername && hasEmail) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      errorMsg: "Hanya salah satu yang boleh diisi: username atau email",
    };
  }

  if (!hasUsername && !hasEmail) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      errorMsg: "Username atau email wajib diisi",
    };
  }

  if (!input.password) {
    return { success: false, code: "VALIDATION_ERROR", errorMsg: "Password wajib diisi" };
  }

  const db = getDb();

  const rows = await db
    .select({
      refUserId: refUser.refUserId,
      password: refUser.password,
    })
    .from(refUser)
    .where(hasUsername ? eq(refUser.username, username) : eq(refUser.email, email))
    .limit(1);

  const [user] = rows;
  if (!user) {
    return { success: false, code: "INVALID_CREDENTIALS", errorMsg: INVALID_CREDENTIALS_MESSAGE };
  }

  const isPasswordValid = await Bun.password.verify(input.password, user.password);

  if (!isPasswordValid) {
    return { success: false, code: "INVALID_CREDENTIALS", errorMsg: INVALID_CREDENTIALS_MESSAGE };
  }

  const token = crypto.randomUUID();

  await db.insert(userSessionLog).values({
    token,
    refUserId: user.refUserId,
  });

  return { success: true, token };
}

// ---------------------------------------------------------------------------
// Get Current Login
// ---------------------------------------------------------------------------

export type GetCurrentLoginErrorCode = "UNAUTHORIZED";

export type GetCurrentLoginResult =
  | { success: true; data: { id: number; username: string; email: string } }
  | { success: false; code: GetCurrentLoginErrorCode; errorMsg: string };

/**
 * Looks up the user associated with a session token stored in USER_SESSION_LOG.
 * Returns the user's public profile (id, username, email) on success.
 */
export async function getCurrentLogin(token: string): Promise<GetCurrentLoginResult> {
  if (!token) {
    return { success: false, code: "UNAUTHORIZED", errorMsg: "Unauthorized" };
  }

  const db = getDb();

  const rows = await db
    .select({
      refUserId: refUser.refUserId,
      username: refUser.username,
      email: refUser.email,
    })
    .from(userSessionLog)
    .innerJoin(refUser, eq(userSessionLog.refUserId, refUser.refUserId))
    .where(eq(userSessionLog.token, token))
    .limit(1);

  const [row] = rows;
  if (!row) {
    return { success: false, code: "UNAUTHORIZED", errorMsg: "Unauthorized" };
  }

  return {
    success: true,
    data: { id: row.refUserId, username: row.username, email: row.email },
  };
}
