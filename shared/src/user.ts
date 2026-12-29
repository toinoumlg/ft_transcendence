export type OAuthProvider = "42" | "github" | "google";

export interface User {
    id: string;
    nickname: string;
    email: string;
    provider: "local" | OAuthProvider;
}
