# Integration Guide: Extending NEXUS

This guide covers adding new domains, creating custom workers, and integrating external systems.

## Adding a New Domain (Command Type)

### Example: Add "scheduling" Domain

**Step 1: Update Contracts**

File: `packages/contracts/src/index.ts`

```typescript
export const ActionRequestSchema = z.object({
  type: z.literal("action.request"),
  metadata: MetadataSchema,
  payload: z.object({
    domain: z.enum([
      "build",
      "media",
      "voice",
      "productivity",
      "scheduling", // Add here
    ]),
    command: z.string(),
    args: z.record(z.unknown()),
  }),
});
```

**Step 2: Update Router**

File: `services/orchestrator/src/router.ts`

```typescript
export function routeIntent(action: ActionRequest): RoutedIntent {
  const command = action.payload.command.toLowerCase();

  // ... existing routes ...

  // Add scheduling route
  if (
    action.payload.domain === "scheduling" ||
    command.includes("schedule") ||
    command.includes("calendar")
  ) {
    return {
      confidence: 0.85,
      targetWorker: "scheduling",
      reason: "scheduling keyword matched",
    };
  }

  return {
    /* fallback */
  };
}
```

**Step 3: Implement Worker**

File: `services/orchestrator/src/workers.ts`

```typescript
async function executeSchedulingWorker(action: ActionRequest) {
  const { command, args } = action.payload;

  if (command.includes("schedule meeting")) {
    return {
      status: "success",
      worker: "scheduling",
      action: "meeting_scheduled",
      meeting_id: `meeting-${Date.now()}`,
      time: args.time
    };
  }

  return {
    status: "error",
    message: "Unknown scheduling command"
  };
}

// Add to runWorker switch:
case "scheduling":
  return await executeSchedulingWorker(action);
```

**Step 4: Test**

```bash
curl -X POST http://localhost:8103/v1/actions/execute `
  -H "Content-Type: application/json" `
  -d '{
    "type": "action.request",
    "metadata": {
      "workspace_id": "local-dev",
      "app_id": "test",
      "correlation_id": "test-scheduling",
      "timestamp": "2026-03-31T00:00:00Z",
      "source": "user",
      "payload_version": "v1"
    },
    "payload": {
      "domain": "scheduling",
      "command": "schedule meeting tomorrow at 2pm",
      "args": {"time": "2pm", "date": "tomorrow"}
    }
  }'
```

---

## Adding a Custom Event Type

### Example: Add "event.calendar.scheduled"

**Step 1: Add to Contracts**

File: `packages/contracts/src/index.ts`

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

// Add to union
export const NexusEnvelopeSchema = z.union([
  ActionRequestSchema,
  SystemAlertSchema,
  CalendarEventSchema, // Add here
]);
```

**Step 2: Emit from Application**

```typescript
import { NexusClient } from "@nexus/sdk-ts";

const client = new NexusClient("http://localhost:8102");

await client.emit({
  type: "event.calendar.scheduled",
  metadata: {
    workspace_id: "my-workspace",
    app_id: "calendar-app",
    correlation_id: "evt-321",
    timestamp: new Date().toISOString(),
    source: "adapter",
    payload_version: "v1",
  },
  payload: {
    event_id: "evt-123",
    title: "Team Standup",
    start_time: "2026-04-01T10:00:00Z",
    attendees: ["alice@example.com", "bob@example.com"],
  },
});
```

**Step 3: Query Events**

```bash
curl http://localhost:8102/v1/events?limit=100
```

Gateway automatically validates your new event type!

---

## Integrating External Systems

### CI Pipeline Integration (GitHub Actions)

**Goal:** Notify NEXUS when CI pipeline completes.

**Step 1: Create GitHub Action**

File: `.github/workflows/notify-nexus.yml`

```yaml
name: Notify NEXUS
on: [push]

jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - name: Run tests
        run: npm test

      - name: Notify NEXUS
        uses: actions/github-script@v7
        if: always()
        with:
          script: |
            const https = require('https');
            const payload = JSON.stringify({
              type: "event.system.alert",
              metadata: {
                workspace_id: "ci",
                app_id: "github-actions",
                correlation_id: context.runId,
                timestamp: new Date().toISOString(),
                source: "adapter",
                payload_version: "v1"
              },
              payload: {
                level: job.status === 'success' ? 'info' : 'error',
                message: `CI ${job.status}`,
                details: {
                  workflow: context.workflow,
                  commit: context.sha
                }
              }
            });

            const req = https.request({
              hostname: 'localhost',
              port: 8102,
              path: '/v1/events',
              method: 'POST',
              headers: {'Content-Type': 'application/json'}
            });
            req.write(payload);
            req.end();
```

---

### Slack Integration

**Goal:** Emit events from Slack messages.

**Use External Adapter:** Build a service that:

1. Listens to Slack events
2. Transforms to NexusEnvelope
3. Posts to Event Gateway

```typescript
// adapter-slack.ts
import { Slack } from "@slack/bolt";
import { NexusClient } from "@nexus/sdk-ts";

const app = new Slack.App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET
});

const nexus = new NexusClient("http://localhost:8102");

app.event("message", async ({ event }) => {
  if (event.text.startsWith("@nexus")) {
    await nexus.emit({
      type: "event.system.alert",
      metadata: {
        app_id: "slack",
        correlation_id: event.ts,
        ...
      },
      payload: {
        level: "info",
        message: `Slack mention: ${event.text}`,
        details: { user: event.user }
      }
    });
  }
});

app.start();
```

---

## Testing Your Integration

### Manual Testing

```bash
# 1. Test new domain command
curl -X POST http://localhost:8103/v1/actions/execute `
  -d '{...}'

# 2. Test new event type
curl -X POST http://localhost:8102/v1/events `
  -d '{...}'

# 3. Verify events were stored
curl http://localhost:8102/v1/events
```

### Automated Testing

```typescript
import { describe, it, expect } from "vitest";
import { NexusClient } from "@nexus/sdk-ts";

describe("Custom Integration", () => {
  const client = new NexusClient("http://localhost:8102");

  it("should emit custom event", async () => {
    const result = await client.emit({
      type: "event.custom",
      metadata: {...},
      payload: {...}
    });
    expect(result).toBeDefined();
  });
});
```

---

**See Also:** Architecture | Service Guides | API Reference
