import {
  // Avatar,
  Badge,
  Button,
  Center,
  Container,
  Group,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useState } from "react";
import { IS_MOCK_AUTH } from "./features/auth/api/authApi";
import { useAuth } from "./features/auth/hooks/useAuth";

function App() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <Center mih="100svh" px="md" py="xl" component="main">
      <Container size="sm" w="100%" p={0}>
        <Paper withBorder shadow="sm" p="xl" radius="lg">
          <Stack gap="lg">
            <Group justify="space-between" align="flex-start" wrap="wrap">
              <Group gap="md">
                {/*<Avatar color="violet" radius="xl" size="lg" src={user?.avatarUrl}>*/}
                {/*  {user?.nickname.slice(0, 2).toUpperCase()}*/}
                {/*</Avatar>*/}
                <div>
                  <Group gap="xs">
                    <Title order={1} size="h3">
                      Welcome, {user?.nickname}
                    </Title>
                    {user?.provider && user.provider !== "local" ? (
                      <Badge variant="light" color="violet" size="sm">
                        {user.provider}
                      </Badge>
                    ) : null}
                  </Group>
                  <Text c="dimmed" size="sm">
                    {user?.email}
                  </Text>
                </div>
              </Group>

              <Button
                type="button"
                variant="light"
                color="red"
                loading={isLoggingOut}
                onClick={handleLogout}
              >
                Sign out
              </Button>
            </Group>

            <Text size="sm" c="dimmed">
              You are signed in to ft_transcendence. Replace this placeholder
              dashboard with your sensory track studio once ready.
              {IS_MOCK_AUTH
                ? " (Running in local mock auth mode — set VITE_USE_MOCK_AUTH=false to connect to the Fastify API.)"
                : ""}
            </Text>
          </Stack>
        </Paper>
      </Container>
    </Center>
  );
}

export default App;
