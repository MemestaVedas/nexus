import { z } from "zod";

export const IsoDateTime = z.string().datetime();

export const MetadataSchema = z.object({
  workspace_id: z.string().min(1),
  app_id: z.string().min(1),
  correlation_id: z.string().min(1),
  timestamp: IsoDateTime,
  source: z.enum(["desktop", "adapter", "gateway", "orchestrator", "user"]),
  payload_version: z.literal("v1"),
});

export const ActionRequestSchema = z.object({
  type: z.literal("action.request"),
  metadata: MetadataSchema,
  payload: z.object({
    domain: z.enum(["media", "build", "voice", "productivity"]),
    command: z.string().min(1),
    args: z.record(z.any()).default({}),
  }),
});

export const ActionResultSchema = z.object({
  type: z.literal("action.result"),
  metadata: MetadataSchema,
  payload: z.object({
    status: z.enum(["success", "failed", "deferred"]),
    message: z.string(),
    data: z.record(z.any()).optional(),
  }),
});

export const AppActivityEventSchema = z.object({
  type: z.literal("event.app.activity"),
  metadata: MetadataSchema,
  payload: z.object({
    activity: z.string().min(1),
    details: z.record(z.any()).default({}),
  }),
});

export const SystemAlertEventSchema = z.object({
  type: z.literal("event.system.alert"),
  metadata: MetadataSchema,
  payload: z.object({
    level: z.enum(["info", "warning", "error"]),
    message: z.string().min(1),
    details: z.record(z.any()).default({}),
  }),
});

export const VoiceTranscriptEventSchema = z.object({
  type: z.literal("event.voice.transcript"),
  metadata: MetadataSchema,
  payload: z.object({
    transcript: z.string().min(1),
    confidence: z.number().min(0).max(1).optional(),
    language: z.string().optional(),
  }),
});

export const NexusEnvelopeSchema = z.discriminatedUnion("type", [
  ActionRequestSchema,
  ActionResultSchema,
  AppActivityEventSchema,
  SystemAlertEventSchema,
  VoiceTranscriptEventSchema,
]);

export type Metadata = z.infer<typeof MetadataSchema>;
export type ActionRequest = z.infer<typeof ActionRequestSchema>;
export type ActionResult = z.infer<typeof ActionResultSchema>;
export type AppActivityEvent = z.infer<typeof AppActivityEventSchema>;
export type SystemAlertEvent = z.infer<typeof SystemAlertEventSchema>;
export type VoiceTranscriptEvent = z.infer<typeof VoiceTranscriptEventSchema>;
export type NexusEnvelope = z.infer<typeof NexusEnvelopeSchema>;
