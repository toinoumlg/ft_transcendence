import { Button, Divider, PasswordInput, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { AuthLayout } from "../features/auth/components/AuthLayout";
import { OAuthButtons } from "../features/auth/components/OAuthButtons";
import { useAuth } from "../features/auth/hooks/useAuth";
import { AuthApiError, type OAuthProvider } from "../features/auth/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePassword(value: string): string | null {
  if (value.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/\d/.test(value)) {
    return "Include at least one uppercase letter, one lowercase letter, and one number.";
  }
  return null;
}

export default function RegisterPage() {
  const { register, loginWithOAuth } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);

  const form = useForm({
    mode: "uncontrolled",
    initialValues: {
      nickname: "",
      email: "",
      password: "",
    },
    validateInputOnBlur: true,
    clearInputErrorOnChange: true,
    validate: {
      nickname: (value) => {
        const trimmed = value.trim();
        if (trimmed.length < 2) {
          return "Nickname must be at least 2 characters.";
        }
        if (trimmed.length > 32) {
          return "Nickname must be 32 characters or fewer.";
        }
        return null;
      },
      email: (value) =>
        EMAIL_PATTERN.test(value.trim())
          ? null
          : "Enter a valid email address (e.g. you@example.com).",
      password: validatePassword,
    },
  });

  function focusFirstInvalid(errors: Record<string, unknown>) {
    const firstKey = Object.keys(errors)[0];
    if (!firstKey) return;
    document.getElementById(`register-${firstKey}`)?.focus();
  }

  async function handleSubmit(values: typeof form.values) {
    setServerError(null);
    setIsSubmitting(true);
    try {
      await register({
        nickname: values.nickname,
        email: values.email,
        password: values.password,
      });
    } catch (error) {
      if (error instanceof AuthApiError) {
        if (error.fieldErrors) {
          form.setErrors(error.fieldErrors);
        }
        setServerError(error.message);
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleOAuth(provider: OAuthProvider) {
    setServerError(null);
    setOauthLoading(provider);
    try {
      await loginWithOAuth(provider);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Could not start third-party sign-in.",
      );
      setOauthLoading(null);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitleText="Already have an account?"
      subtitleLinkLabel="Sign in"
      subtitleLinkTo="/login"
      error={serverError}
    >
      <form
        method="post"
        noValidate
        onSubmit={form.onSubmit(handleSubmit, focusFirstInvalid)}
      >
        <Stack gap="md">
          <TextInput
            id="register-nickname"
            name="nickname"
            label="Nickname"
            description="2–32 characters. Shown on your creator profile."
            placeholder="alex_42"
            autoComplete="nickname"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            enterKeyHint="next"
            required
            withAsterisk
            size="md"
            radius="md"
            key={form.key("nickname")}
            {...form.getInputProps("nickname")}
          />

          <TextInput
            id="register-email"
            name="email"
            type="email"
            label="Email"
            placeholder="you@example.com"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            required
            withAsterisk
            size="md"
            radius="md"
            key={form.key("email")}
            {...form.getInputProps("email")}
          />

          <PasswordInput
            id="register-password"
            name="password"
            label="Password"
            description="At least 8 characters with uppercase, lowercase, and a number."
            placeholder="Create a strong password"
            autoComplete="new-password"
            minLength={8}
            enterKeyHint="done"
            required
            withAsterisk
            size="md"
            radius="md"
            key={form.key("password")}
            {...form.getInputProps("password")}
          />

          <Button
            type="submit"
            fullWidth
            size="md"
            radius="md"
            mt="xs"
            loading={isSubmitting}
            disabled={oauthLoading !== null}
          >
            Create account
          </Button>
        </Stack>
      </form>

      <Divider label="Or continue with" labelPosition="center" my="lg" />

      <OAuthButtons
        loadingProvider={oauthLoading}
        disabled={isSubmitting}
        onSelect={handleOAuth}
      />
    </AuthLayout>
  );
}
