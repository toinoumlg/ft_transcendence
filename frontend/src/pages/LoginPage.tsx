import { Button, Divider, PasswordInput, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { AuthLayout } from "../features/auth/components/AuthLayout";
import { OAuthButtons } from "../features/auth/components/OAuthButtons";
import { useAuth } from "../features/auth/hooks/useAuth";
import { AuthApiError, type OAuthProvider } from "../features/auth/types";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Sign-in was cancelled before authorization completed.",
  oauth_failed: "Third-party sign-in failed. Please try again.",
  email_in_use: "An account with that email already exists. Sign in with your password instead.",
};

function getOAuthErrorMessage(code: string | null): string | null {
  if (!code) return null;
  return (
    OAUTH_ERROR_MESSAGES[code] ??
    "Could not complete sign-in. Please try again."
  );
}

export default function LoginPage() {
  const { login, loginWithOAuth } = useAuth();
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(() =>
    getOAuthErrorMessage(searchParams.get("error")),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);

  const form = useForm({
    mode: "uncontrolled",
    initialValues: {
      identifier: "",
      password: "",
    },
    validateInputOnBlur: true,
    clearInputErrorOnChange: true,
    validate: {
      identifier: (value) =>
        value.trim().length === 0
          ? "Please enter your email or username."
          : null,
      password: (value) =>
        value.length === 0 ? "Please enter your password." : null,
    },
  });

  function focusFirstInvalid(errors: Record<string, unknown>) {
    const firstKey = Object.keys(errors)[0];
    if (!firstKey) return;
    document.getElementById(`login-${firstKey}`)?.focus();
  }

  async function handleSubmit(values: typeof form.values) {
    setServerError(null);
    setIsSubmitting(true);
    try {
      await login({
        identifier: values.identifier,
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
      title="Welcome back"
      subtitleText="Do not have an account yet?"
      subtitleLinkLabel="Create account"
      subtitleLinkTo="/register"
      error={serverError}
    >
      <form
        method="post"
        noValidate
        onSubmit={form.onSubmit(handleSubmit, focusFirstInvalid)}
      >
        <Stack gap="md">
          <TextInput
            id="login-identifier"
            name="identifier"
            label="Email or username"
            placeholder="you@example.com"
            autoComplete="username"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            enterKeyHint="next"
            required
            withAsterisk
            size="md"
            radius="md"
            key={form.key("identifier")}
            {...form.getInputProps("identifier")}
          />

          <PasswordInput
            id="login-password"
            name="password"
            label="Password"
            placeholder="Your password"
            autoComplete="current-password"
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
            Sign in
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
