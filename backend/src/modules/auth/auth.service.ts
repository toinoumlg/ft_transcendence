import type {
  RegisterPayload,
  LoginPayload,
  User,
} from "@ft_transcendence/shared";

import { hashPassword } from "../../utils/password.js";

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

const users = new Map<string, StoredUser>();

export async function registerUser(input: RegisterPayload): Promise<User> {
  for (const u of users.values()) {
    if (u.email.toLowerCase() === input.email.toLowerCase()) {
      throw new AuthServiceError(
        409,
        "An account with this email already exists.",
        { email: "This email is already registered." },
      );
    }
  }
  const user: StoredUser = {
    email: input.email,
    id: crypto.randomUUID(),
    nickname: input.nickname,
    passwordHash: await hashPassword(input.password),
    provider: "local",
  };
  users.set(user.id, user);
  return toPublicUser(user);
}

// export async function loginUser(input: LoginPayload): Promise<User> {
//   const normalized = input.identifier.toLowerCase();
//   for (const u of users.values()){
//
//   }
// }
