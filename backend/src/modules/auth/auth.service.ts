export interface PublicUser {
  id: string;
  nickname: string;
  email: string;
  provider: "local" | "42" | "github" | "google";
}

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _, ...publicUser } = user;
  return publicUser;
}

export class AuthServiceError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;
  constructor(
    status: number,
    message: string,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "AuthServiceError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
