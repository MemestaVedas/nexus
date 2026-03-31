# 🏗️ NEXUS Architecture Overview

NEXUS is built on an **event-driven architecture** with clear service boundaries. This document explains the design, why we made these choices, and how to extend it.

## The Big Picture

NEXUS connects commands and events through a series of specialized services:

```
User sends command → Orchestrator routes → Worker executes → Result returned
      ↓                    ↓                    ↓                 ↓
  Desktop Overlay    Intent Router         Domain Logic      Client sees result
                  Calculates confidence
                      & validation
```

## Core Services (MVP)

### 1. Platform Core (Python/FastAPI)

**Responsibility:** Identity, workspace, and settings management

**Key Features:**

- User profile retrieval
- Workspace-scoped settings
- Local identity validation
- Extensible settings store

**Ports:** `8101`

**Key Patterns:**

```python
# FastAPI service structure
@app.get("/health")
def health() -> dict:
    return {"ok": True, "service": "platform-core"}

@app.get("/v1/profile")
def get_profile() -> UserProfile:
    # Query or create user profile
    return UserProfile()

# SettingsStore pattern: filesystem JSON
store = SettingsStore()  # Uses data/settings.json
store.get_workspace("workspace-id")
store.update_workspace("workspace-id", {"key": "value"})
```

**When to call it:**

- Need current user information
- Need/update workspace settings
- Validating user identity

**Design Decision:** Why Python + FastAPI?

- Rapid async API development
- Easy to add ML/NLP features later
- Familiar to data science team
- Can run on lightweight hardware (Raspberry Pi, etc.)

---

### 2. Event Gateway (Express/TypeScript)

**Responsibility:** Centralized event validation, storage, and retrieval

**Key Features:**

- Validates all events against Contracts schema
- Stores events in append-only JSONL format
- Provides event history API
- Foundation for auth, filtering, replay features

**Ports:** `8102`

**Key Patterns:**

```typescript
// Express service structure
app.post("/v1/events", (req, res) => {
  // Validate using Zod schema
  const parsed = NexusEnvelopeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid event", issues: parsed.error.issues });
  }

  // Store and respond
  const saved = store.append(parsed.data);
  return res.status(202).json({ accepted: true, id: saved.id });
});

// EventStore pattern: append-only file
export class EventStore {
  append(envelope: NexusEnvelope): StoredEnvelope {
    const item = { id: randomUUID(), received_at: now(), envelope };
    fs.appendFileSync(this.storePath, JSON.stringify(item) + "\n");
    return item;
  }
}
```

**When to call it:**

- Recording any system event
- Retrieving event history
- Auditing user actions

**Design Decision:** Why append-only JSONL?

- Simple, no database setup
- Version control friendly (git can handle JSONL)
- Easy to replay and debug
- Scalable to external storage (S3, database) without API changes
- Natural audit trail

---

### 3. Orchestrator (Express/TypeScript)

**Responsibility:** Intent recognition, routing, and action execution

**Key Features:**

- Parses user commands
- Calculates routing confidence
- Executes workers for specific domains
- Provides fallback for unclear intents

**Ports:** `8103`

**Key Patterns:**

```typescript
// Intent routing pattern
export function routeIntent(action: ActionRequest): RoutedIntent {
  const command = action.payload.command.toLowerCase();

  if (action.payload.domain === "build" || command.includes("build")) {
    return {
      confidence: 0.92,
      targetWorker: "build",
      reason: "build keyword matched",
    };
  }

  return {
    confidence: 0.55,
    targetWorker: "productivity",
    reason: "fallback route",
  };
}

// Worker pattern
import { runWorker } from "./workers";

const result = await runWorker(routed.targetWorker, parsed.data);
return res.json({ routed, result });
```

**When to call it:**

- User sends a command
- Need action executed
- Confidence score too low (ask user for clarification)

**Design Decision:** Why separate router and workers?

- Routes can evolve independently from domain logic
- Easy to add ML-based routing later
- Domain-specific workers can be extracted to separate services
- Confidence scoring allows graceful degradation

---

### 4. Contracts (TypeScript Zod Schemas)

**Responsibility:** Shared data definitions and validation

**Key Features:**

- Single source of truth for data shapes
- Zod runtime validation
- Usable by all services
- TypeScript type inference

**Key Pattern:**

```typescript
// Shared schema definition
export const MetadataSchema = z.object({
  workspace_id: z.string(),
  app_id: z.string(),
  correlation_id: z.string(),
  timestamp: z.string().datetime(),
  source: z.enum(["desktop", "adapter", "gateway", "orchestrator", "user"]),
  payload_version: z.literal("v1"),
});

export const ActionRequestSchema = z.object({
  type: z.literal("action.request"),
  metadata: MetadataSchema,
  payload: z.object({
    domain: z.enum(["media", "build", "voice", "productivity"]),
    command: z.string(),
    args: z.record(z.unknown()),
  }),
});

// Validate in any service
import { ActionRequestSchema } from "@nexus/contracts";
const parsed = ActionRequestSchema.safeParse(req.body);
```

**Design Decision:** Why Zod?

- Single schema for validation + TypeScript types
- Better than JSON Schema (more powerful)
- Runtime validation (not just compile-time)
- Clear error messages for debugging

---

### 5 & 6. SDKs (TypeScript & Python)

**Responsibility:** Helper libraries for integrating with NEXUS

**TypeScript SDK Pattern:**

```typescript
import { NexusClient } from "@nexus/sdk-ts";

const client = new NexusClient("http://localhost:8102");

await client.emit({
  type: "event.system.alert",
  metadata: {
    /* ... */
  },
  payload: {
    /* ... */
  },
});
```

**Python SDK:** Similar wrapper for FastAPI/requests

**Design Decision:** Why separate SDKs?

- Applications can integrate without understanding raw HTTP
- SDK can handle retries, batching, queueing
- Easy to publish to npm and PyPI

---

### 7. Desktop Overlay (React/Vite)

**Responsibility:** User-facing command palette and interface

**Architecture:**

- React 19 components
- Vite for fast dev/build
- Communicates with Orchestrator and Event Gateway
- Local-only (no backend needed for overlay)

**Ports:** `5177` (dev), needs port after build

## Data Flow Architecture

### Command Flow (Synchronous)

```
User Input
  → Parse command text
  → Create ActionRequest envelope
  → POST /v1/actions/execute (Orchestrator)
  → routeIntent() calculates confidence
  → If confidence < 60% → ask clarification
  → If confidence ≥ 60% → runWorker(targetDomain)
  → Worker executes (might call other services)
  → Return result to user
```

**Latency:** ~100-200ms (local network)

### Event Flow (Asynchronous)

```
Application Event Occurs
  → Create NexusEnvelope
  → POST /v1/events (Event Gateway)
  → Schema validation
  → Append to data/events.jsonl
  → 202 Accepted immediately (async processing)
  → Future: Event replayers, workflows, etc.
```

**Latency:** ~50ms (local filesystem)

## Extensibility Points

### Adding a New Domain (e.g., "calendar")

1. **Contracts:** Add domain to `ActionRequestSchema.payload.domain` enum
2. **Orchestrator Router:** Add routing rule in `routeIntent()`
3. **Orchestrator Worker:** Create `workers/calendar.ts` with execution logic
4. **Integration:** Expose via SDK

See Integration Guide for step-by-step.

### Adding Event Types

1. **Contracts:** Add new envelope type (e.g., `event.calendar.scheduled`)
2. **Event Gateway:** Auto-validates any compatible envelope
3. **Applications:** Can emit the new event type

### Swap Storage Backend

Current: `data/events.jsonl` (filesystem)

To upgrade: Replace EventStore implementation (keeps API stable):

- PostgreSQL backend
- MongoDB backend
- S3 backend
- Event streaming (Kafka, RabbitMQ)

API consumers don't change.

## Design Principles

| Principle                    | Implementation                                |
| ---------------------------- | --------------------------------------------- |
| **Single Responsibility**    | Each service does one thing well              |
| **Schema-First**             | Contracts define all communication            |
| **Validation at Boundaries** | Zod validates on enter/exit                   |
| **Async-Ready**              | Events use 202 Accepted pattern               |
| **Local-First**              | Data stored locally by default                |
| **Extensible**               | Domain workers, event types, storage backends |
| **Observable**               | correlation_id on all requests                |
| **Stateless**                | Services can be restarted anytime             |

## Glossary

- **Domain:** Category of action (build, media, voice, productivity)
- **Correlation ID:** Traces a command/event through the system
- **Envelope:** Wrapper around payload with metadata
- **Worker:** Service that executes a domain-specific action
- **Confidence Score:** Probability (0-1) that routing is correct
- **Workspace:** Logical grouping of users/settings (local-dev, team-prod, etc.)
- **Metadata:** Common fields on all messages (user, timestamp, source, etc.)

---

**Next:** Understanding Data Flows

**See Also:** API Reference, Service Guides
