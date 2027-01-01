import * as z from "zod";

export const sceneTagSchema = z.enum([
    "calm",
    "dialogue",
    "action",
    "chase",
    "explosion",
    "weather",
]);

export const hapticPatternSchema = z.enum([
    "off",
    "pulse",
    "impact",
    "rumble",
    "wave",
]);

// Adapté à la manette PS4 (moteur gauche lourd / moteur droit léger)
export const hapticMotorsSchema = z.object({
    strong: z.number().min(0).max(1),
    weak: z.number().min(0).max(1),
});

export const hapticFrameSchema = z.object({
    videoId: z.string().trim().min(1),
    tMs: z.number().int().nonnegative(),
    sceneTag: sceneTagSchema,
    confidence: z.number().min(0).max(1),
    intensity: z.number().min(0).max(1),
    pattern: hapticPatternSchema,
    durationMs: z.number().int().min(10).max(1000).default(100),
    motors: hapticMotorsSchema,
});

export const videoTagEntrySchema = z.object({
    videoId: z.string().trim().min(1),
    tMs: z.number().int().nonnegative(),
    tag: sceneTagSchema,
    confidence: z.number().min(0).max(1),
});

export const presetStreamRequestSchema = z.object({
    videoId: z.string().trim().min(1),
    prompt: z
        .string()
        .trim()
        .min(3, "Describe the haptic vibe in at least 3 characters.")
        .max(500, "Prompt must be 500 characters or fewer."),
    baseIntensity: z.number().min(0).max(1).default(0.6),
    antiDialogueGating: z.boolean().default(true),
});

export const hapticPresetSchema = z.object({
    name: z.string().trim().min(1).max(80),
    maxIntensity: z.number().min(0).max(1),
    attackMs: z.number().int().min(0).max(2000),
    releaseMs: z.number().int().min(20).max(5000),
    tagMultipliers: z.record(sceneTagSchema, z.number().min(0).max(2)),
});

export const presetStreamChunkSchema = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("delta"),
        text: z.string(),
    }),
    z.object({
        type: z.literal("preset"),
        preset: hapticPresetSchema,
    }),
    z.object({
        type: z.literal("error"),
        message: z.string(),
    }),
    z.object({
        type: z.literal("done"),
    }),
]);

export type SceneTag = z.infer<typeof sceneTagSchema>;
export type HapticPattern = z.infer<typeof hapticPatternSchema>;
export type HapticMotors = z.infer<typeof hapticMotorsSchema>;
export type HapticFrame = z.infer<typeof hapticFrameSchema>;
export type VideoTagEntry = z.infer<typeof videoTagEntrySchema>;
export type PresetStreamRequest = z.infer<typeof presetStreamRequestSchema>;
export type HapticPreset = z.infer<typeof hapticPresetSchema>;
export type PresetStreamChunk = z.infer<typeof presetStreamChunkSchema>;