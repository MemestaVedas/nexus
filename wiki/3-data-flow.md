# 📊 NEXUS Data Flow Guide

This guide shows how data moves through NEXUS with real examples. Use this to understand the lifecycle of commands and events.

## Command Execution Lifecycle

### Step 1: User Issues a Command

**Source:** Desktop Overlay (React)

```json
{
  "type": "action.request",
  "metadata": {
    "workspace_id": "local-dev",
    "app_id": "desktop-overlay",
    "correlation_id": "cmd-2026-0331-001",
    "timestamp": "2026-03-31T14:23:45.000Z",
    "source": "user",
    "payload_version": "v1"
  },
  "payload": {
    "domain": "build",
    "command": "check build status for my-project",
    "args": { "project": "my-project" }
  }
}
```

**Field Breakdown:**

| Field             | Value                 | Why                                                   |
| ----------------- | --------------------- | ----------------------------------------------------- |
| `type`            | `"action.request"`    | Signal this is a command, not an event                |
| `correlation_id`  | `"cmd-2026-0331-001"` | Trace this command end-to-end                         |
| `timestamp`       | ISO 8601              | Consistent time format (not server time)              |
| `source`          | `"user"`              | Came from actual user, not system                     |
| `payload_version` | `"v1"`                | Schema version (future: can be v2, v3)                |
| `domain`          | `"build"`             | Future domain for action (will route to build worker) |

### Step 2: Orchestrator Receives Command

**Endpoint:** `POST http://localhost:8103/v1/actions/execute`

**Validation & Parsing:**

```typescript
// In orchestrator/src/index.ts
const parsed = ActionRequestSchema.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({
    error: "Invalid action.request",
    issues: parsed.error.issues,
  });
}
```

**Result:** Command is validated against Contracts schema. If valid, continues to routing.

### Step 3: Intent Router Makes a Decision

**Routing Logic:**

```typescript
// In orchestrator/src/router.ts
export function routeIntent(action: ActionRequest): RoutedIntent {
  const command = action.payload.command.toLowerCase();

  // Check if domain is explicitly set
  if (action.payload.domain === "build") {
    return { confidence: 0.92, targetWorker: "build", reason: "domain matched" };
  }

  // Check if command text contains keywords
  if (command.includes("build")) {
    return { confidence: 0.85, targetWorker: "build", reason: "keyword match" };
  }

  // Fallback with lower confidence
  return { confidence: 0.55, targetWorker: "productivity", reason: "fallback" };
}
```

**Router Output:**

```json
{
  "confidence": 0.92,
  "targetWorker": "build",
  "reason": "domain matched"
}
```

### Step 4a: Confidence Check - LOW (< 60%)

If confidence is low, ask user to clarify:

**Response:**

```json
{
  "status": 202,
  "body": {
    "clarification_required": true,
    "reason": "productivity keyword matched",
    "message": "Command confidence is low. Please clarify your intent."
  }
}
```

**User would resubmit with explicit domain:**

```json
{
  "domain": "build",
  "command": "check build status"
}
```

### Step 4b: Confidence Check - HIGH (≥ 60%)

Execute the worker:

**Code:**

```typescript
// In orchestrator/src/index.ts
const routed = routeIntent(parsed.data);
if (routed.confidence < 0.6) {
  // Ask for clarification (see 4a)
} else {
  const result = await runWorker(routed.targetWorker, parsed.data);
  return res.status(200).json({ routed, result });
}
```

### Step 5: Worker Executes

**Example: Build Worker**

```typescript
// orchestrator/src/workers.ts (conceptual)
export async function runWorker(domain: string, action: ActionRequest) {
  if (domain === "build") {
    return {
      status: "success",
      output: "Building my-project... 87% complete",
      next_action: "poll for completion",
    };
  }
}
```

### Step 6: Result Returns to User

**Final Response:**

```json
{
  "status": 200,
  "body": {
    "routed": {
      "confidence": 0.92,
      "targetWorker": "build",
      "reason": "domain matched"
    },
    "result": {
      "status": "success",
      "output": "Building my-project... 87% complete"
    }
  }
}
```

**Latency:** ~100-200ms (includes network round-trip)

---

## Event Lifecycle

### Step 1: Application Emits Event

**Source:** External application (via SDK or direct HTTP)

```json
{
  "type": "event.system.alert",
  "metadata": {
    "workspace_id": "local-dev",
    "app_id": "ci-pipeline",
    "correlation_id": "evt-2026-0331-042",
    "timestamp": "2026-03-31T14:25:00.000Z",
    "source": "adapter",
    "payload_version": "v1"
  },
  "payload": {
    "level": "warning",
    "message": "Build failing on branch main",
    "details": {
      "branch": "main",
      "failing_tests": 3,
      "error_log": "..."
    }
  }
}
```

**Field Notes:**

- `type` = `"event.*"` prefix (signals event, not command)
- `source` = `"adapter"` (came from external integration)
- `correlation_id` = Unique per event (enables tracing)

### Step 2: Event Gateway Receives Event

**Endpoint:** `POST http://localhost:8102/v1/events`

**Validation:**

```typescript
// In event-gateway/src/index.ts
const parsed = NexusEnvelopeSchema.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({
    error: "Invalid event envelope",
    issues: parsed.error.issues,
  });
}
```

### Step 3: Schema Validation

Contracts define valid event types:

```typescript
// packages/contracts/src/index.ts
export const NexusEnvelopeSchema = z.union([
  ActionRequestSchema,
  z.object({
    type: z.literal("event.system.alert"),
    metadata: MetadataSchema,
    payload: z.object({
      level: z.enum(["info", "warning", "error"]),
      message: z.string(),
      details: z.record(z.unknown()),
    }),
  }),
  // ... other event types
]);
```

**If validation fails:**

```json
{
  "status": 400,
  "body": {
    "error": "Invalid event envelope",
    "issues": [{ "code": "invalid_enum_value", "path": ["payload", "level"] }]
  }
}
```

### Step 4: Store Event (Append-Only)

**Storage Format:** `data/events.jsonl`

```jsonl
{"id":"uuid-1","received_at":"2026-03-31T14:25:01Z","envelope":{...event 1...}}
{"id":"uuid-2","received_at":"2026-03-31T14:25:03Z","envelope":{...event 2...}}
{"id":"uuid-3","received_at":"2026-03-31T14:25:05Z","envelope":{...event 3...}}
```

**Code:**

```typescript
// In event-gateway/src/store.ts
export class EventStore {
  append(envelope: NexusEnvelope): StoredEnvelope {
    const item: StoredEnvelope = {
      id: randomUUID(),
      received_at: new Date().toISOString(),
      envelope,
    };
    fs.appendFileSync(this.storePath, `${JSON.stringify(item)}\n`);
    return item;
  }
}
```

### Step 5: Immediate Acknowledgment (202 Accepted)

**Response (sent immediately):**

```json
{
  "status": 202,
  "body": {
    "accepted": true,
    "id": "evt-uuid-12345",
    "received_at": "2026-03-31T14:25:01.000Z"
  }
}
```

**Why 202 Accepted?**

- Application gets immediate confirmation
- Event is stored
- Processing can happen asynchronously (future)
- Non-blocking for the caller

**Latency:** ~20-50ms

### Step 6: Event History Retrieval

**Endpoint:** `GET http://localhost:8102/v1/events?limit=10`

**Response:**

```json
{
  "count": 10,
  "items": [
    {
      "id": "evt-uuid-12345",
      "received_at": "2026-03-31T14:25:01.000Z",
      "envelope": { ... }
    },
    { ... more events ... }
  ]
}
```

---

## Command vs Event Comparison

| Aspect         | Command               | Event                        |
| -------------- | --------------------- | ---------------------------- |
| **Type Field** | `"action.request"`    | `"event.*"`                  |
| **Direction**  | Desktop → Services    | Any App → Gateway            |
| **Purpose**    | Execute action NOW    | Record something happened    |
| **Response**   | 200 OK immediately    | 202 Accepted immediately     |
| **Latency**    | ~100-200ms            | ~20-50ms                     |
| **Processing** | Synchronous (for now) | Asynchronous (future replay) |
| **Example**    | "build my-project"    | "build failed on main"       |

---

## Tracing with Correlation IDs

Every message uses a **unique correlation_id** to trace flows end-to-end.

### Example Trace: Command Execution

```
User sends command:
  correlation_id: "cmd-2026-0331-001"

Orchestrator logs:
  [cmd-2026-0331-001] Received action.request
  [cmd-2026-0331-001] Routing to: build (confidence: 0.92)
  [cmd-2026-0331-001] Executing build worker
  [cmd-2026-0331-001] Worker returned: success

Platform Core logs (if called):
  [cmd-2026-0331-001] User identity check: OK

Final response includes original correlation_id
```

**To debug:** Search logs for the correlation_id to follow the entire request journey.

---

## Common Flow Scenarios

### Scenario 1: Simple Command Route

```
Desktop user says: "build my-app"
  ↓
POST /v1/actions/execute (Orchestrator)
  ↓
routeIntent() → domain="build", confidence=0.92
  ↓
runWorker("build")
  ↓
Return success
```

**Total Time:** ~120ms

### Scenario 2: Ambiguous Command + Clarification

```
Desktop user says: "run tests"
  ↓
POST /v1/actions/execute (Orchestrator)
  ↓
routeIntent() → possibly "productivity", confidence=0.55
  ↓
Return 202: "Clarification required"
  ↓
User says: "run tests for build domain"
  ↓
POST /v1/actions/execute (Orchestrator)
  ↓
routeIntent() → domain="build", confidence=0.88
  ↓
runWorker("build")
  ↓
Return success
```

**Total Time:** ~300ms (includes user think time)

### Scenario 3: Event Recorded + Queried

```
CI Pipeline triggers:
  Event: "build failed"
  ↓
POST /v1/events (Event Gateway)
  ↓
Validate schema
  ↓
Append to data/events.jsonl
  ↓
Return 202 Accepted
  ↓
(Later) Developer queries:
GET /v1/events?limit=100
  ↓
Read events from file
  ↓
Return last 100 events
```

**Event Storage:** ~30ms | **Query:** ~50ms

---

## Error Scenarios

### Bad Request: Invalid Schema

**Sent:**

```json
{
  "type": "action.request",
  "metadata": { "workspace_id": "local-dev" },
  "payload": { "domain": "unknown", "command": "test" }
}
```

**Response (400 Bad Request):**

```json
{
  "error": "Invalid action.request envelope",
  "issues": [
    {
      "code": "too_small",
      "minimum": 1,
      "type": "string",
      "message": "String must contain at least 1 character(s)",
      "path": ["metadata", "app_id"]
    }
  ]
}
```

### Unclear Intent: Low Confidence

**Sent:**

```json
{
  "command": "do something"
}
```

**Response (202 / Clarification):**

```json
{
  "clarification_required": true,
  "reason": "fallback productivity route",
  "message": "Command confidence is low. Please clarify your intent."
}
```

---

**Tip:** Use correlation_id + these flow diagrams to track where your commands/events go!

**Next:** API Reference for complete endpoint documentation

**See Also:** Troubleshooting for common issues
