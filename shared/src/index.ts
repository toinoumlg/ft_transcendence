import * as z from "zod";


export const registerSchema = z.object({
    nickname: z.string().trim()
        .min(2, "Nickname must be at least 2 characters.")
        .max(32, "Nickname must be 32 characters or fewer."),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address (e.g. you@example.com).")),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long.")
        .max(128, "Password must be 128 characters or fewer.")
        .refine(
            (value) => /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value),
            "Include at least one uppercase letter, one lowercase letter, and one number.",
        ),
});

export const loginSchema = z.object({
    identifier: z
        .string()
        .trim()
        .nonempty("Please enter your email or username."),
    password: z.string().nonempty("Please enter your password."),
});


export type RegisterPayload = z.infer<typeof registerSchema>;
export type LoginPayload = z.infer<typeof loginSchema>;

export function zodToFieldErrors(error: z.ZodError): Record<string, string> {
    const dict: Record<string, string> = {};
    for (let index = 0; index < error.issues.length; index++) {
        const field = error.issues[index].path[0];
        if (typeof field === "string" && !(field in dict))
            dict[field] = error.issues[index].message;
    }
    return dict;
}

export type OAuthProvider = "42" | "github" | "google";

export interface User {
    id: string;
    nickname: string;
    email: string;
    provider: "local" | OAuthProvider;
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
