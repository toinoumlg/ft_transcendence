import { Center, Loader } from "@mantine/core";
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

interface LocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

function getSafeRedirectTarget(state: unknown): string {
  const from = (state as LocationState | null)?.from;
  const pathname = from?.pathname;
  if (
    typeof pathname === "string" &&
    pathname.startsWith("/") &&
    !pathname.startsWith("//")
  ) {
    return `${pathname}${from?.search ?? ""}${from?.hash ?? ""}`;
  }
  return "/";
}

export function GuestOnlyRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Center mih="100svh">
        <Loader size="md" aria-label="Loading session" />
      </Center>
    );
  }

  if (user) {
    return <Navigate to={getSafeRedirectTarget(location.state)} replace />;
  }

  return <Outlet />;
}
