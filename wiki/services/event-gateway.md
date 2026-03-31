# Event Gateway Service

**Role:** Centralized event validation, storage, and retrieval  
**Language:** TypeScript | Express.js  
**Port:** 8102  
**Status:** MVP - core features working

## Purpose

Event Gateway is the hub for all events in the system. Every event (whether from external apps, system alerts, or integrations) flows through the gateway for validation and storage. It provides:

- **Centralized validation** (all events must match Contracts)
- **Append-only storage** (audit trail, easy replay)
- **Historical query** (retrieve events by time or limit)
- **Future extensibility** (filtering, subscriptions, webhooks)

## Key Responsibilities

- **Validate Events:** Check all events against NexusEnvelopeSchema
- **Store Events:** Append to data/events.jsonl
- **Query Events:** Retrieve event history
- **Return Confirmation:** 202 Accepted for async processing

## API Endpoints

### GET /health

**Purpose:** Service health check

**Request:**

```bash
curl http://localhost:8102/health
```

**Response (200 OK):**

```json
{ "ok": true, "service": "event-gateway" }
```

---

### POST /v1/events

**Purpose:** Emit/record an event

**Request:**

```bash
curl -X POST http://localhost:8102/v1/events `
  -H "Content-Type: application/json" `
  -d '{
    "type": "event.system.alert",
    "metadata": {
      "workspace_id": "local-dev",
      "app_id": "ci-pipeline",
      "correlation_id": "evt-2026-0331-100",
      "timestamp": "2026-03-31T15:00:00.000Z",
      "source": "adapter",
      "payload_version": "v1"
    },
    "payload": {
      "level": "warning",
      "message": "Build test suite failed",
      "details": {"branch": "main", "failed_count": 3}
    }
  }'
```

**Request Body Schema:**

```typescript
{
  type: string;
  metadata: Metadata;
  payload: Record;
}
```

**Response (202 Accepted):**

```json
{
  "accepted": true,
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "received_at": "2026-03-31T15:00:01.000Z"
}
```

**Response (400 Bad Request):**

```json
{
  "error": "Invalid event envelope",
  "issues": [...]
}
```

---

### GET /v1/events

**Purpose:** Retrieve event history

**Request:**

```bash
# Get last 100 events (default)
curl http://localhost:8102/v1/events

# Get last 10 events
curl "http://localhost:8102/v1/events?limit=10"

# Get last 1000 events
curl "http://localhost:8102/v1/events?limit=1000"
```

**Query Parameters:**

| Parameter | Type   | Default | Notes                   |
| --------- | ------ | ------- | ----------------------- |
| `limit`   | number | 100     | Max 1000, last N events |

**Response (200 OK):**

```json
{
  "count": 5,
  "items": [...]
}
```

## Code Patterns

### EventStore Pattern

```typescript
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type StoredEnvelope = {
  id: string;
  received_at: string;
  envelope: any;
};

export class EventStore {
  private readonly storePath: string;

  constructor(storePath?: string) {
    this.storePath = storePath ?? path.join(process.cwd(), "data", "events.jsonl");
    const dir = path.dirname(this.storePath);
    fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.storePath)) {
      fs.writeFileSync(this.storePath, "", "utf8");
    }
  }

  append(envelope: any): StoredEnvelope {
    const item: StoredEnvelope = {
      id: randomUUID(),
      received_at: new Date().toISOString(),
      envelope,
    };
    fs.appendFileSync(this.storePath, `${JSON.stringify(item)}\n`, "utf8");
    return item;
  }

  list(limit = 100): StoredEnvelope[] {
    const raw = fs.readFileSync(this.storePath, "utf8").trim();
    if (!raw) return [];

    return raw
      .split("\n")
      .filter(Boolean)
      .slice(-limit)
      .map((line) => JSON.parse(line) as StoredEnvelope);
  }
}
```

**Key Points:**

- **Append-only:** Only writing to end of file (thread-safe)
- **JSONL format:** One JSON object per line
- **UUID per event:** Global unique ID for tracking
- **Timestamp on receipt:** Server time, not client time

### Express Service Template

```typescript
import express from "express";
import { NexusEnvelopeSchema } from "@nexus/contracts";
import { EventStore } from "./store";

const app = express();
const store = new EventStore();
const port = Number(process.env.PORT ?? 8102);

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "event-gateway" });
});

app.post("/v1/events", (req, res) => {
  const parsed = NexusEnvelopeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid event envelope",
      issues: parsed.error.issues,
    });
  }

  const saved = store.append(parsed.data);
  return res.status(202).json({
    accepted: true,
    id: saved.id,
    received_at: saved.received_at,
  });
});

app.get("/v1/events", (req, res) => {
  const limit = Number(req.query.limit ?? 100);
  const events = store.list(limit);
  res.json({ count: events.length, items: events });
});

app.listen(port, () => {
  console.log(`[event-gateway] listening on :${port}`);
});
```

**Key Pattern:** Validation at boundary, minimal logic, delegate to store.

## Configuration

### Environment Variables

| Variable    | Default             | Purpose               |
| ----------- | ------------------- | --------------------- |
| `PORT`      | `8102`              | Port to listen on     |
| `DATA_PATH` | `data/events.jsonl` | Where to store events |

## Common Tasks

### Task: Query Events by Correlation ID

Currently no direct filter API. Manual approach:

```bash
# Get all events
curl http://localhost:8102/v1/events?limit=1000 > events.json

# Parse with jq to find correlation_id
cat events.json | jq '.items[] | select(.envelope.metadata.correlation_id == "cmd-001")'
```

### Task: Backup Events

```bash
# Copy events file
cp services\event-gateway\data\events.jsonl services\event-gateway\data\events.backup.jsonl

# Archive old events
$events = Get-Content services\event-gateway\data\events.jsonl | Select-Object -Last 1000
$events | Out-File events-2026-Q1.jsonl
```

### Task: Clear Event History (Development Only)

```bash
# Delete events file
rm services\event-gateway\data\events.jsonl

# Service auto-creates it on next POST /v1/events
```

## Debugging

### Inspect Raw Events

```bash
# Read last 5 events
Get-Content services\event-gateway\data\events.jsonl -Tail 5

# Pretty-print last event
Get-Content services\event-gateway\data\events.jsonl -Tail 1 | ConvertFrom-Json | ConvertTo-Json

# Count total events
(Get-Content services\event-gateway\data\events.jsonl).Length
```

### Send a Test Event

```bash
curl -X POST http://localhost:8102/v1/events `
  -H "Content-Type: application/json" `
  -d '{
    "type": "event.system.alert",
    "metadata": {
      "workspace_id": "test",
      "app_id": "test",
      "correlation_id": "test-123",
      "timestamp": "2026-03-31T00:00:00.000Z",
      "source": "user",
      "payload_version": "v1"
    },
    "payload": {
      "level": "info",
      "message": "Test event",
      "details": {}
    }
  }'
```

## Storage Format Details

**File:** `data/events.jsonl`

Each line is a complete JSON object (one event):

```jsonl
{"id":"uuid-1","received_at":"2026-03-31T15:00:01Z","envelope":{"type":"event.system.alert",...}}
{"id":"uuid-2","received_at":"2026-03-31T15:00:02Z","envelope":{...}}
```

**Why JSONL?**

- Stream-friendly (process line-by-line)
- Text format (version controllable, diffable)
- Audit trail (append-only)
- Easy to migrate to database (import rows)

## Design Notes

**Why 202 Accepted?**

- Event is stored immediately
- Application doesn't wait for processing
- Processing can be async (future: workers, webhooks)
- Non-blocking for callers

**Why append-only?**

- True audit trail (can't accidentally delete events)
- Easy to replay history
- Scales to high-volume systems
- Perfect for local-first

**Why no DELETE endpoint?**

- Keep full history for auditing
- Encourages archival instead of deletion
- Prevents accidental data loss

---

**See Also:** Orchestrator | Contracts | Data Flow
