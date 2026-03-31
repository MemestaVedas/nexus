# Contracts Package

**Role:** Shared data schemas and validation  
**Language:** TypeScript | Zod  
**Location:** `packages/contracts/src/index.ts`  
**Status:** MVP - core schemas defined

## Purpose

Contracts is the single source of truth for all NEXUS message shapes. Every service that sends or receives messages uses these schemas for validation. This prevents mismatches and ensures type safety.

## Key Types

### Metadata Schema

Every message includes standard metadata:

```typescript
export const MetadataSchema = z.object({
  workspace_id: z.string(),
  app_id: z.string(),
  correlation_id: z.string(),
  timestamp: z.string().datetime(),
  source: z.enum(["desktop", "adapter", "gateway", "orchestrator", "user"]),
  payload_version: z.literal("v1"),
});
```

### ActionRequest (Command)

User commands sent to Orchestrator:

```typescript
export const ActionRequestSchema = z.object({
  type: z.literal("action.request"),
  metadata: MetadataSchema,
  payload: z.object({
    domain: z.enum(["build", "media", "voice", "productivity"]),
    command: z.string(),
    args: z.record(z.unknown()),
  }),
});
```

### Event Schemas

Example event types (extendable):

```typescript
export const SystemAlertSchema = z.object({
  type: z.literal("event.system.alert"),
  metadata: MetadataSchema,
  payload: z.object({
    level: z.enum(["info", "warning", "error"]),
    message: z.string(),
    details: z.record(z.unknown()),
  }),
});
```

## Using Contracts

### TypeScript Service

```typescript
import { ActionRequestSchema, NexusEnvelopeSchema } from "@nexus/contracts";

// Validate incoming request
const parsed = ActionRequestSchema.safeParse(req.body);

if (!parsed.success) {
  // Handle validation error
  const errors = parsed.error.issues;
  res.status(400).json({ error: "Invalid schema", issues: errors });
} else {
  // Use validated data with full type safety
  const action: ActionRequest = parsed.data;
  console.log(action.payload.command); // TypeScript knows this field
}
```

### Python Service

```python
from nexus_sdk import contracts

# Validate (if SDK available, else use jsonschema)
import jsonschema
jsonschema.validate(request_data, contracts.action_request_schema)
```

## Extending Contracts

### Adding a New Domain

**File:** `packages/contracts/src/index.ts`

```typescript
// Update enum
export const ActionRequestSchema = z.object({
  // ...
  payload: z.object({
    domain: z.enum([
      "build",
      "media",
      "voice",
      "productivity",
      "scheduling", // Add new domain
    ]),
    // ...
  }),
});
```

### Adding a New Event Type

```typescript
export const CalendarEventSchema = z.object({
  type: z.literal("event.calendar.scheduled"),
  metadata: MetadataSchema,
  payload: z.object({
    event_id: z.string(),
    title: z.string(),
    start_time: z.string().datetime(),
    attendees: z.array(z.string()),
  }),
});

// Add to union of all envelopes
export const NexusEnvelopeSchema = z.union([
  ActionRequestSchema,
  SystemAlertSchema,
  CalendarEventSchema, // Add here
  // ... other types
]);
```

## Types Runtime + Compile-Time

Zod provides both:

```typescript
// Runtime validation
const parsed = ActionRequestSchema.safeParse(data);

// Compile-time types (auto-inferred from schema)
type ActionRequest = z.infer<typeof ActionRequestSchema>;
type Metadata = z.infer<typeof MetadataSchema>;
```

No need to maintain separate type definitions!

---

**See Also:** Orchestrator | Event Gateway | SDK-TS
