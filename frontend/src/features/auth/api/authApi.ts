import {
  AuthApiError,
  type LoginPayload,
  type OAuthProvider,
  type RegisterPayload,
  type User,
} from "@ft_transcendence/shared";

export const IS_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === "true";

export const DEMO_ACCOUNT = {
  nickname: "demo",
  email: "demo@transcendence.dev",
  password: "Password123!",
} as const;

const API_BASE = "/api/auth";
const MOCK_USERS_KEY = "ft_transcendence_mock_users";
const MOCK_SESSION_KEY = "ft_transcendence_mock_session";

interface MockStoredUser extends User {
  password: string;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function loadMockUsers(): MockStoredUser[] {
  const raw = window.localStorage.getItem(MOCK_USERS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as MockStoredUser[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // Fall through to default seed user.
    }
  }

  const seeded: MockStoredUser[] = [
    {
      id: "demo-user-1",
      nickname: DEMO_ACCOUNT.nickname,
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
      provider: "local",
    },
  ];
  window.localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveMockUsers(users: MockStoredUser[]): void {
  window.localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
}

function stripPassword(user: MockStoredUser): User {
  return {
    id: user.id,
    nickname: user.nickname,
    email: user.email,
    // avatarUrl: user.avatarUrl ?? null,
    provider: user.provider,
  };
}

function saveMockSession(user: User | null): void {
  if (!user) {
    window.localStorage.removeItem(MOCK_SESSION_KEY);
    return;
  }
  window.localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user));
}

function loadMockSession(): User | null {
  const raw = window.localStorage.getItem(MOCK_SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

interface ErrorResponseBody {
  message?: string;
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new AuthApiError(
      "Could not reach the server. Please check your connection and try again.",
      0,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  const data = isJson ? ((await response.json()) as unknown) : null;

  if (!response.ok) {
    const errorBody = (data ?? {}) as ErrorResponseBody;
    const fallbackMessage =
      response.status === 401
        ? "Invalid email/username or password."
        : "Something went wrong. Please try again.";
    throw new AuthApiError(
      errorBody.message || errorBody.error || fallbackMessage,
      response.status,
      errorBody.fieldErrors,
    );
  }

  return data as T;
}

export function getOAuthUrl(provider: OAuthProvider): string {
  return `${API_BASE}/oauth/${provider}`;
}

export async function getCurrentUser(): Promise<User | null> {
  if (IS_MOCK_AUTH) {
    await wait(150);
    return loadMockSession();
  }

  try {
    const data = await requestJson<{ user?: User } | User>("/me", {
      method: "GET",
    });
    if (data && "user" in data && data.user) {
      return data.user;
    }
    return data as User;
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) {
      return null;
    }
    return null;
  }
}

export async function login(payload: LoginPayload): Promise<User> {
  const identifier = payload.identifier.trim();

  if (IS_MOCK_AUTH) {
    await wait(350);
    const users = loadMockUsers();
    const normalized = identifier.toLowerCase();
    const match = users.find(
      (candidate) =>
        candidate.email.toLowerCase() === normalized ||
        candidate.nickname.toLowerCase() === normalized,
    );

    if (!match || match.password !== payload.password) {
      throw new AuthApiError("Invalid email/username or password.", 401);
    }

    const user = stripPassword(match);
    saveMockSession(user);
    return user;
  }

  const data = await requestJson<{ user?: User } | User>("/login", {
    method: "POST",
    body: JSON.stringify({ identifier, password: payload.password }),
  });

  return data && "user" in data && data.user ? data.user : (data as User);
}

export async function register(payload: RegisterPayload): Promise<User> {
  const nickname = payload.nickname.trim();
  const email = payload.email.trim().toLowerCase();

  if (IS_MOCK_AUTH) {
    await wait(350);
    const users = loadMockUsers();

    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw new AuthApiError("An account with this email already exists.", 409, {
        email: "This email is already registered.",
      });
    }

    if (users.some((u) => u.nickname.toLowerCase() === nickname.toLowerCase())) {
      throw new AuthApiError("This nickname is already taken.", 409, {
        nickname: "This nickname is already taken.",
      });
    }

    const created: MockStoredUser = {
      id: crypto.randomUUID(),
      nickname,
      email,
      password: payload.password,
      provider: "local",
    };
    saveMockUsers([...users, created]);

    const user = stripPassword(created);
    saveMockSession(user);
    return user;
  }

  const data = await requestJson<{ user?: User } | User>("/register", {
    method: "POST",
    body: JSON.stringify({ nickname, email, password: payload.password }),
  });

  return data && "user" in data && data.user ? data.user : (data as User);
}

export async function mockOAuthLogin(provider: OAuthProvider): Promise<User> {
  await wait(300);
  const labelMap: Record<OAuthProvider, string> = {
    "42": "cadet42",
    github: "githubUser",
    google: "googleUser",
  };
  const nickname = labelMap[provider];
  const user: User = {
    id: `oauth-${provider}-1`,
    nickname,
    email: `${nickname}@${provider === "42" ? "student.42.fr" : `${provider}.example`}`,
    provider,
  };
  saveMockSession(user);
  return user;
}

export async function logout(): Promise<void> {
  if (IS_MOCK_AUTH) {
    await wait(150);
    saveMockSession(null);
    return;
  }

  await requestJson<void>("/logout", { method: "POST" });
}
