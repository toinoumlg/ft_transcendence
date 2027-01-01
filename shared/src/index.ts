import * as z from "zod";

export * from "./auth.js";
export * from "./user.js";
export * from "./ai.js";

export function zodToFieldErrors(error: z.ZodError): Record<string, string> {
    const dict: Record<string, string> = {};
    for (let index = 0; index < error.issues.length; index++) {
        const field = error.issues[index].path[0];
        if (typeof field === "string" && !(field in dict))
            dict[field] = error.issues[index].message;
    }
    return dict;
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
