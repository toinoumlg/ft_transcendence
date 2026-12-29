import {type User} from "@ft_transcendence/shared";

export interface StoredUser extends User {
  passwordHash: string;
}

export function toPublicUser(user: StoredUser): User {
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
