import {
  hapticPresetSchema,
  type HapticPreset,
  type PresetStreamChunk,
  type PresetStreamRequest,
  type VideoTagEntry,
} from "@ft_transcendence/shared";

const tagsByVideo = new Map<string, VideoTagEntry[]>();

export function addVideoTags(entries: VideoTagEntry[]): VideoTagEntry[] {
  if (entries.length === 0) return [];
  const videoId = entries[0].videoId;
  const current = tagsByVideo.get(videoId) ?? [];
  const merged = [...current, ...entries].sort((a, b) => a.tMs - b.tMs);
  tagsByVideo.set(videoId, merged);
  return merged;
}

export function getVideoTags(videoId: string): VideoTagEntry[] {
  return tagsByVideo.get(videoId) ?? [];
}

function buildFallbackPreset(req: PresetStreamRequest): HapticPreset {
  const antiDialogue = req.antiDialogueGating ? 0.05 : 0.4;
  return hapticPresetSchema.parse({
    name: `Preset - ${req.prompt.slice(0, 40)}`,
    maxIntensity: Math.min(1, Math.max(0.2, req.baseIntensity)),
    attackMs: 40,
    releaseMs: 280,
    tagMultipliers: {
      calm: 0.1,
      dialogue: antiDialogue,
      action: 1.0,
      chase: 1.15,
      explosion: 1.6,
      weather: 0.45,
    },
  });
}

export async function* streamHapticPreset(
  req: PresetStreamRequest,
): AsyncGenerator<PresetStreamChunk> {
  const apiKey = process.env.LLM_API_KEY;

  if (!apiKey) {
    yield {
      type: "delta",
      text: "No LLM_API_KEY set, using deterministic local preset fallback...\n",
    };
    yield { type: "preset", preset: buildFallbackPreset(req) };
    yield { type: "done" };
    return;
  }

  try {
    const baseUrl = process.env.LLM_BASE_URL ?? "https://api.openai.com/v1";
    const model = process.env.LLM_MODEL ?? "gpt-4o-mini";

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        stream: true,
        messages: [
          {
            role: "system",
            content:
              "You generate 4DX vibration presets. Briefly explain the vibe, then output a JSON object matching {name,maxIntensity,attackMs,releaseMs,tagMultipliers}.",
          },
          {
            role: "user",
            content: JSON.stringify(req),
          },
        ],
      }),
    });

    if (!response.ok || !response.body) {
      yield {
        type: "error",
        message: `LLM upstream error (${response.status})`,
      };
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") continue;

        const parsed = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content ?? "";
        if (delta) {
          fullText += delta;
          yield { type: "delta", text: delta };
        }
      }
    }

    const jsonMatch = fullText.match(/\{[\s\S]*\}/);
    const preset = jsonMatch
      ? hapticPresetSchema.safeParse(JSON.parse(jsonMatch[0]))
      : null;

    yield {
      type: "preset",
      preset: preset?.success ? preset.data : buildFallbackPreset(req),
    };
    yield { type: "done" };
  } catch (err) {
    yield {
      type: "error",
      message: err instanceof Error ? err.message : "Unexpected LLM error",
    };
  }
}