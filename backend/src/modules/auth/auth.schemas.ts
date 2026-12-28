import * as z from "zod";

export const registerSchema = z.object({
  nickname: z.string().trim().min(2).max(32),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z
    .string()
    .min(8)
    .max(128)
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

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export function zodToFieldErrors(error: z.ZodError): Record<string, string> {
  const dict: Record<string, string> = {};
  for (let index = 0; index < error.issues.length; index++) {
    const field = error.issues[index].path[0];
    if (typeof field === "string" && !(field in dict))
      dict[field] = error.issues[index].message;
  }
  return dict;
}
