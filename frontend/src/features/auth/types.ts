export type OAuthProvider = "42" | "github" | "google";

export interface User {
  id: string;
  nickname: string;
  email: string;
  provider?: "local" | OAuthProvider;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface RegisterPayload {
  nickname: string;
  email: string;
  password: string;
}

export class AuthApiError extends Error {
  status: number;
  fieldErrors?: Partial<Record<string, string>>;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Partial<Record<string, string>>,
  ) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
