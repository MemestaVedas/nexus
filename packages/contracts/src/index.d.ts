import { z } from "zod";
export declare const IsoDateTime: z.ZodString;
export declare const MetadataSchema: z.ZodObject<
  {
    workspace_id: z.ZodString;
    app_id: z.ZodString;
    correlation_id: z.ZodString;
    timestamp: z.ZodString;
    source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
    payload_version: z.ZodLiteral<"v1">;
  },
  "strip",
  z.ZodTypeAny,
  {
    workspace_id: string;
    app_id: string;
    correlation_id: string;
    timestamp: string;
    source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
    payload_version: "v1";
  },
  {
    workspace_id: string;
    app_id: string;
    correlation_id: string;
    timestamp: string;
    source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
    payload_version: "v1";
  }
>;
export declare const ActionRequestSchema: z.ZodObject<
  {
    type: z.ZodLiteral<"action.request">;
    metadata: z.ZodObject<
      {
        workspace_id: z.ZodString;
        app_id: z.ZodString;
        correlation_id: z.ZodString;
        timestamp: z.ZodString;
        source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
        payload_version: z.ZodLiteral<"v1">;
      },
      "strip",
      z.ZodTypeAny,
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      },
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      }
    >;
    payload: z.ZodObject<
      {
        domain: z.ZodEnum<["media", "build", "voice", "productivity"]>;
        command: z.ZodString;
        args: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
      },
      "strip",
      z.ZodTypeAny,
      {
        domain: "media" | "build" | "voice" | "productivity";
        command: string;
        args: Record<string, any>;
      },
      {
        domain: "media" | "build" | "voice" | "productivity";
        command: string;
        args?: Record<string, any> | undefined;
      }
    >;
  },
  "strip",
  z.ZodTypeAny,
  {
    type: "action.request";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      domain: "media" | "build" | "voice" | "productivity";
      command: string;
      args: Record<string, any>;
    };
  },
  {
    type: "action.request";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      domain: "media" | "build" | "voice" | "productivity";
      command: string;
      args?: Record<string, any> | undefined;
    };
  }
>;
export declare const ActionResultSchema: z.ZodObject<
  {
    type: z.ZodLiteral<"action.result">;
    metadata: z.ZodObject<
      {
        workspace_id: z.ZodString;
        app_id: z.ZodString;
        correlation_id: z.ZodString;
        timestamp: z.ZodString;
        source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
        payload_version: z.ZodLiteral<"v1">;
      },
      "strip",
      z.ZodTypeAny,
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      },
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      }
    >;
    payload: z.ZodObject<
      {
        status: z.ZodEnum<["success", "failed", "deferred"]>;
        message: z.ZodString;
        data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
      },
      "strip",
      z.ZodTypeAny,
      {
        status: "success" | "failed" | "deferred";
        message: string;
        data?: Record<string, any> | undefined;
      },
      {
        status: "success" | "failed" | "deferred";
        message: string;
        data?: Record<string, any> | undefined;
      }
    >;
  },
  "strip",
  z.ZodTypeAny,
  {
    type: "action.result";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      status: "success" | "failed" | "deferred";
      message: string;
      data?: Record<string, any> | undefined;
    };
  },
  {
    type: "action.result";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      status: "success" | "failed" | "deferred";
      message: string;
      data?: Record<string, any> | undefined;
    };
  }
>;
export declare const AppActivityEventSchema: z.ZodObject<
  {
    type: z.ZodLiteral<"event.app.activity">;
    metadata: z.ZodObject<
      {
        workspace_id: z.ZodString;
        app_id: z.ZodString;
        correlation_id: z.ZodString;
        timestamp: z.ZodString;
        source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
        payload_version: z.ZodLiteral<"v1">;
      },
      "strip",
      z.ZodTypeAny,
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      },
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      }
    >;
    payload: z.ZodObject<
      {
        activity: z.ZodString;
        details: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
      },
      "strip",
      z.ZodTypeAny,
      {
        activity: string;
        details: Record<string, any>;
      },
      {
        activity: string;
        details?: Record<string, any> | undefined;
      }
    >;
  },
  "strip",
  z.ZodTypeAny,
  {
    type: "event.app.activity";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      activity: string;
      details: Record<string, any>;
    };
  },
  {
    type: "event.app.activity";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      activity: string;
      details?: Record<string, any> | undefined;
    };
  }
>;
export declare const SystemAlertEventSchema: z.ZodObject<
  {
    type: z.ZodLiteral<"event.system.alert">;
    metadata: z.ZodObject<
      {
        workspace_id: z.ZodString;
        app_id: z.ZodString;
        correlation_id: z.ZodString;
        timestamp: z.ZodString;
        source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
        payload_version: z.ZodLiteral<"v1">;
      },
      "strip",
      z.ZodTypeAny,
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      },
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      }
    >;
    payload: z.ZodObject<
      {
        level: z.ZodEnum<["info", "warning", "error"]>;
        message: z.ZodString;
        details: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
      },
      "strip",
      z.ZodTypeAny,
      {
        message: string;
        details: Record<string, any>;
        level: "info" | "warning" | "error";
      },
      {
        message: string;
        level: "info" | "warning" | "error";
        details?: Record<string, any> | undefined;
      }
    >;
  },
  "strip",
  z.ZodTypeAny,
  {
    type: "event.system.alert";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      message: string;
      details: Record<string, any>;
      level: "info" | "warning" | "error";
    };
  },
  {
    type: "event.system.alert";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      message: string;
      level: "info" | "warning" | "error";
      details?: Record<string, any> | undefined;
    };
  }
>;
export declare const VoiceTranscriptEventSchema: z.ZodObject<
  {
    type: z.ZodLiteral<"event.voice.transcript">;
    metadata: z.ZodObject<
      {
        workspace_id: z.ZodString;
        app_id: z.ZodString;
        correlation_id: z.ZodString;
        timestamp: z.ZodString;
        source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
        payload_version: z.ZodLiteral<"v1">;
      },
      "strip",
      z.ZodTypeAny,
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      },
      {
        workspace_id: string;
        app_id: string;
        correlation_id: string;
        timestamp: string;
        source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
        payload_version: "v1";
      }
    >;
    payload: z.ZodObject<
      {
        transcript: z.ZodString;
        confidence: z.ZodOptional<z.ZodNumber>;
        language: z.ZodOptional<z.ZodString>;
      },
      "strip",
      z.ZodTypeAny,
      {
        transcript: string;
        confidence?: number | undefined;
        language?: string | undefined;
      },
      {
        transcript: string;
        confidence?: number | undefined;
        language?: string | undefined;
      }
    >;
  },
  "strip",
  z.ZodTypeAny,
  {
    type: "event.voice.transcript";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      transcript: string;
      confidence?: number | undefined;
      language?: string | undefined;
    };
  },
  {
    type: "event.voice.transcript";
    metadata: {
      workspace_id: string;
      app_id: string;
      correlation_id: string;
      timestamp: string;
      source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
      payload_version: "v1";
    };
    payload: {
      transcript: string;
      confidence?: number | undefined;
      language?: string | undefined;
    };
  }
>;
export declare const NexusEnvelopeSchema: z.ZodDiscriminatedUnion<
  "type",
  [
    z.ZodObject<
      {
        type: z.ZodLiteral<"action.request">;
        metadata: z.ZodObject<
          {
            workspace_id: z.ZodString;
            app_id: z.ZodString;
            correlation_id: z.ZodString;
            timestamp: z.ZodString;
            source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
            payload_version: z.ZodLiteral<"v1">;
          },
          "strip",
          z.ZodTypeAny,
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          },
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          }
        >;
        payload: z.ZodObject<
          {
            domain: z.ZodEnum<["media", "build", "voice", "productivity"]>;
            command: z.ZodString;
            args: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
          },
          "strip",
          z.ZodTypeAny,
          {
            domain: "media" | "build" | "voice" | "productivity";
            command: string;
            args: Record<string, any>;
          },
          {
            domain: "media" | "build" | "voice" | "productivity";
            command: string;
            args?: Record<string, any> | undefined;
          }
        >;
      },
      "strip",
      z.ZodTypeAny,
      {
        type: "action.request";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          domain: "media" | "build" | "voice" | "productivity";
          command: string;
          args: Record<string, any>;
        };
      },
      {
        type: "action.request";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          domain: "media" | "build" | "voice" | "productivity";
          command: string;
          args?: Record<string, any> | undefined;
        };
      }
    >,
    z.ZodObject<
      {
        type: z.ZodLiteral<"action.result">;
        metadata: z.ZodObject<
          {
            workspace_id: z.ZodString;
            app_id: z.ZodString;
            correlation_id: z.ZodString;
            timestamp: z.ZodString;
            source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
            payload_version: z.ZodLiteral<"v1">;
          },
          "strip",
          z.ZodTypeAny,
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          },
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          }
        >;
        payload: z.ZodObject<
          {
            status: z.ZodEnum<["success", "failed", "deferred"]>;
            message: z.ZodString;
            data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
          },
          "strip",
          z.ZodTypeAny,
          {
            status: "success" | "failed" | "deferred";
            message: string;
            data?: Record<string, any> | undefined;
          },
          {
            status: "success" | "failed" | "deferred";
            message: string;
            data?: Record<string, any> | undefined;
          }
        >;
      },
      "strip",
      z.ZodTypeAny,
      {
        type: "action.result";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          status: "success" | "failed" | "deferred";
          message: string;
          data?: Record<string, any> | undefined;
        };
      },
      {
        type: "action.result";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          status: "success" | "failed" | "deferred";
          message: string;
          data?: Record<string, any> | undefined;
        };
      }
    >,
    z.ZodObject<
      {
        type: z.ZodLiteral<"event.app.activity">;
        metadata: z.ZodObject<
          {
            workspace_id: z.ZodString;
            app_id: z.ZodString;
            correlation_id: z.ZodString;
            timestamp: z.ZodString;
            source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
            payload_version: z.ZodLiteral<"v1">;
          },
          "strip",
          z.ZodTypeAny,
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          },
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          }
        >;
        payload: z.ZodObject<
          {
            activity: z.ZodString;
            details: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
          },
          "strip",
          z.ZodTypeAny,
          {
            activity: string;
            details: Record<string, any>;
          },
          {
            activity: string;
            details?: Record<string, any> | undefined;
          }
        >;
      },
      "strip",
      z.ZodTypeAny,
      {
        type: "event.app.activity";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          activity: string;
          details: Record<string, any>;
        };
      },
      {
        type: "event.app.activity";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          activity: string;
          details?: Record<string, any> | undefined;
        };
      }
    >,
    z.ZodObject<
      {
        type: z.ZodLiteral<"event.system.alert">;
        metadata: z.ZodObject<
          {
            workspace_id: z.ZodString;
            app_id: z.ZodString;
            correlation_id: z.ZodString;
            timestamp: z.ZodString;
            source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
            payload_version: z.ZodLiteral<"v1">;
          },
          "strip",
          z.ZodTypeAny,
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          },
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          }
        >;
        payload: z.ZodObject<
          {
            level: z.ZodEnum<["info", "warning", "error"]>;
            message: z.ZodString;
            details: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
          },
          "strip",
          z.ZodTypeAny,
          {
            message: string;
            details: Record<string, any>;
            level: "info" | "warning" | "error";
          },
          {
            message: string;
            level: "info" | "warning" | "error";
            details?: Record<string, any> | undefined;
          }
        >;
      },
      "strip",
      z.ZodTypeAny,
      {
        type: "event.system.alert";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          message: string;
          details: Record<string, any>;
          level: "info" | "warning" | "error";
        };
      },
      {
        type: "event.system.alert";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          message: string;
          level: "info" | "warning" | "error";
          details?: Record<string, any> | undefined;
        };
      }
    >,
    z.ZodObject<
      {
        type: z.ZodLiteral<"event.voice.transcript">;
        metadata: z.ZodObject<
          {
            workspace_id: z.ZodString;
            app_id: z.ZodString;
            correlation_id: z.ZodString;
            timestamp: z.ZodString;
            source: z.ZodEnum<["desktop", "adapter", "gateway", "orchestrator", "user"]>;
            payload_version: z.ZodLiteral<"v1">;
          },
          "strip",
          z.ZodTypeAny,
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          },
          {
            workspace_id: string;
            app_id: string;
            correlation_id: string;
            timestamp: string;
            source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
            payload_version: "v1";
          }
        >;
        payload: z.ZodObject<
          {
            transcript: z.ZodString;
            confidence: z.ZodOptional<z.ZodNumber>;
            language: z.ZodOptional<z.ZodString>;
          },
          "strip",
          z.ZodTypeAny,
          {
            transcript: string;
            confidence?: number | undefined;
            language?: string | undefined;
          },
          {
            transcript: string;
            confidence?: number | undefined;
            language?: string | undefined;
          }
        >;
      },
      "strip",
      z.ZodTypeAny,
      {
        type: "event.voice.transcript";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          transcript: string;
          confidence?: number | undefined;
          language?: string | undefined;
        };
      },
      {
        type: "event.voice.transcript";
        metadata: {
          workspace_id: string;
          app_id: string;
          correlation_id: string;
          timestamp: string;
          source: "desktop" | "adapter" | "gateway" | "orchestrator" | "user";
          payload_version: "v1";
        };
        payload: {
          transcript: string;
          confidence?: number | undefined;
          language?: string | undefined;
        };
      }
    >,
  ]
>;
export type Metadata = z.infer<typeof MetadataSchema>;
export type ActionRequest = z.infer<typeof ActionRequestSchema>;
export type ActionResult = z.infer<typeof ActionResultSchema>;
export type AppActivityEvent = z.infer<typeof AppActivityEventSchema>;
export type SystemAlertEvent = z.infer<typeof SystemAlertEventSchema>;
export type VoiceTranscriptEvent = z.infer<typeof VoiceTranscriptEventSchema>;
export type NexusEnvelope = z.infer<typeof NexusEnvelopeSchema>;
