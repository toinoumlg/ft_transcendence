import {
  presetStreamChunkSchema,
  type PresetStreamChunk,
  type PresetStreamRequest,
  type VideoTagEntry,
} from "@ft_transcendence/shared";

const API_BASE = "";

export async function fetchVideoTags(videoId: string): Promise<VideoTagEntry[]> {
  const res = await fetch(`${API_BASE}/api/ai/tags/${encodeURIComponent(videoId)}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch tags (${res.status})`);
  }
  const data = (await res.json()) as { tags?: VideoTagEntry[] };
  return data.tags ?? [];
}

export async function postVideoTags(entries: VideoTagEntry[]): Promise<VideoTagEntry[]> {
  const res = await fetch(`${API_BASE}/api/ai/tags`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entries),
  });
  if (!res.ok) {
    throw new Error(`Failed to post tags (${res.status})`);
  }
  const data = (await res.json()) as { tags?: VideoTagEntry[] };
  return data.tags ?? [];
}

export async function streamPresetFromPrompt(
  payload: PresetStreamRequest,
  onChunk: (chunk: PresetStreamChunk) => void,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/ai/presets/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(`Stream request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const rawEvent of events) {
      const line = rawEvent
        .split("\n")
        .find((l) => l.startsWith("data:"));
      if (!line) continue;

      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;

      const parsed = presetStreamChunkSchema.safeParse(JSON.parse(jsonStr));
      if (parsed.success) {
        onChunk(parsed.data);
      }
    }
  }
}