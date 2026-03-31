"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NexusEnvelopeSchema =
  exports.VoiceTranscriptEventSchema =
  exports.SystemAlertEventSchema =
  exports.AppActivityEventSchema =
  exports.ActionResultSchema =
  exports.ActionRequestSchema =
  exports.MetadataSchema =
  exports.IsoDateTime =
    void 0;
const zod_1 = require("zod");
exports.IsoDateTime = zod_1.z.string().datetime();
exports.MetadataSchema = zod_1.z.object({
  workspace_id: zod_1.z.string().min(1),
  app_id: zod_1.z.string().min(1),
  correlation_id: zod_1.z.string().min(1),
  timestamp: exports.IsoDateTime,
  source: zod_1.z.enum(["desktop", "adapter", "gateway", "orchestrator", "user"]),
  payload_version: zod_1.z.literal("v1"),
});
exports.ActionRequestSchema = zod_1.z.object({
  type: zod_1.z.literal("action.request"),
  metadata: exports.MetadataSchema,
  payload: zod_1.z.object({
    domain: zod_1.z.enum(["media", "build", "voice", "productivity"]),
    command: zod_1.z.string().min(1),
    args: zod_1.z.record(zod_1.z.any()).default({}),
  }),
});
exports.ActionResultSchema = zod_1.z.object({
  type: zod_1.z.literal("action.result"),
  metadata: exports.MetadataSchema,
  payload: zod_1.z.object({
    status: zod_1.z.enum(["success", "failed", "deferred"]),
    message: zod_1.z.string(),
    data: zod_1.z.record(zod_1.z.any()).optional(),
  }),
});
exports.AppActivityEventSchema = zod_1.z.object({
  type: zod_1.z.literal("event.app.activity"),
  metadata: exports.MetadataSchema,
  payload: zod_1.z.object({
    activity: zod_1.z.string().min(1),
    details: zod_1.z.record(zod_1.z.any()).default({}),
  }),
});
exports.SystemAlertEventSchema = zod_1.z.object({
  type: zod_1.z.literal("event.system.alert"),
  metadata: exports.MetadataSchema,
  payload: zod_1.z.object({
    level: zod_1.z.enum(["info", "warning", "error"]),
    message: zod_1.z.string().min(1),
    details: zod_1.z.record(zod_1.z.any()).default({}),
  }),
});
exports.VoiceTranscriptEventSchema = zod_1.z.object({
  type: zod_1.z.literal("event.voice.transcript"),
  metadata: exports.MetadataSchema,
  payload: zod_1.z.object({
    transcript: zod_1.z.string().min(1),
    confidence: zod_1.z.number().min(0).max(1).optional(),
    language: zod_1.z.string().optional(),
  }),
});
exports.NexusEnvelopeSchema = zod_1.z.discriminatedUnion("type", [
  exports.ActionRequestSchema,
  exports.ActionResultSchema,
  exports.AppActivityEventSchema,
  exports.SystemAlertEventSchema,
  exports.VoiceTranscriptEventSchema,
]);
