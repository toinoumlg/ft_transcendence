import {
  Alert,
  Anchor,
  Badge,
  Box,
  Center,
  Container,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { DEMO_ACCOUNT, IS_MOCK_AUTH } from "../api/authApi";

interface AuthLayoutProps {
  title: string;
  subtitleText: string;
  subtitleLinkLabel: string;
  subtitleLinkTo: string;
  error?: string | null;
  children: ReactNode;
}

export function AuthLayout({
  title,
  subtitleText,
  subtitleLinkLabel,
  subtitleLinkTo,
  error,
  children,
}: AuthLayoutProps) {
  return (
    <Center mih="100svh" px="md" py="xl" component="main">
      <Container size={440} w="100%" p={0}>
        <Stack gap="xs" align="center" mb="lg">
          <Badge variant="light" color="violet" size="md" radius="sm">
            ft_transcendence
          </Badge>
          <Title order={1} size="h2" ta="center" fw={700}>
            {title}
          </Title>
          <Text c="dimmed" size="sm" ta="center">
            {subtitleText}{" "}
            <Anchor component={Link} to={subtitleLinkTo} size="sm" fw={500}>
              {subtitleLinkLabel}
            </Anchor>
          </Text>
        </Stack>

        <Paper withBorder shadow="md" p="xl" radius="lg">
          {error ? (
            <Alert
              color="red"
              variant="light"
              radius="md"
              mb="md"
              role="alert"
              title="Authentication error"
            >
              {error}
            </Alert>
          ) : null}

          {children}
        </Paper>

        {IS_MOCK_AUTH ? (
          <Box mt="md">
            <Text size="xs" c="dimmed" ta="center">
              Mock auth enabled — try{" "}
              <Text span ff="monospace" fw={500}>
                {DEMO_ACCOUNT.email}
              </Text>{" "}
              /{" "}
              <Text span ff="monospace" fw={500}>
                {DEMO_ACCOUNT.password}
              </Text>
            </Text>
          </Box>
        ) : null}
      </Container>
    </Center>
  );
}
