# Orchestrator Service

**Role:** Intent routing and action execution  
**Language:** TypeScript | Express.js  
**Port:** 8103  
**Status:** MVP - core features working

## Purpose

The Orchestrator is NEXUS's "brain." When a user sends a command, the Orchestrator:

1. **Validates** the command schema
2. **Routes** the intent to the appropriate worker (build, media, voice, productivity)
3. **Calculates confidence** to determine if the routing is correct
4. **Executes** the worker if confident, or **asks for clarification** if unsure
5. **Returns** the result

Think of it as intelligent command dispatch with confidence scoring.

## Key Responsibilities

- **Command Validation:** Check ActionRequest schema
- **Intent Routing:** Map commands to domains
- **Confidence Scoring:** Determine routing certainty
- **Worker Execution:** Run domain-specific logic
- **Clarification Handling:** Ask user when unsure
- **Result Aggregation:** Gather results and return to user

## API Endpoints

### GET /health

**Purpose:** Service health check

**Request:**

```bash
curl http://localhost:8103/health
```

**Response (200 OK):**

```json
{ "ok": true, "service": "orchestrator" }
```

---

### POST /v1/actions/execute

**Purpose:** Execute a command/action

**Request:**

```bash
curl -X POST http://localhost:8103/v1/actions/execute `
  -H "Content-Type: application/json" `
  -d '{
    "type": "action.request",
    "metadata": {
      "workspace_id": "local-dev",
      "app_id": "desktop-overlay",
      "correlation_id": "cmd-2026-0331-001",
      "timestamp": "2026-03-31T15:30:00.000Z",
      "source": "user",
      "payload_version": "v1"
    },
    "payload": {
      "domain": "build",
      "command": "build my-app with debug flags",
      "args": {"project": "my-app", "flags": ["--debug"]}
    }
  }'
```

**Success Response (200 OK):**

```json
{
  "routed": {
    "confidence": 0.92,
    "targetWorker": "build",
    "reason": "domain matched"
  },
  "result": {
    "status": "executing",
    "output": "Building my-app...",
    "build_id": "build-123"
  }
}
```

**Clarification Response (202 Accepted):**

```json
{
  "clarification_required": true,
  "reason": "fallback productivity route",
  "message": "Command confidence is low. Please clarify your intent."
}
```

**Error Response (400 Bad Request):**

```json
{
  "error": "Invalid action.request envelope",
  "issues": [...]
}
```

## Code Patterns

### Intent Router Pattern

```typescript
// orchestrator/src/router.ts
import type { ActionRequest } from "@nexus/contracts";

export type RoutedIntent = {
  confidence: number;
  targetWorker: "media" | "build" | "voice" | "productivity";
  reason: string;
};

export function routeIntent(action: ActionRequest): RoutedIntent {
  const command = action.payload.command.toLowerCase();
  const domain = action.payload.domain;

  // Exact domain match (highest confidence)
  if (domain === "build" || command.includes("build")) {
    return {
      confidence: 0.92,
      targetWorker: "build",
      reason: "build keyword matched",
    };
  }

  if (domain === "media" || command.includes("anime") || command.includes("manga")) {
    return {
      confidence: 0.9,
      targetWorker: "media",
      reason: "media keyword matched",
    };
  }

  if (domain === "voice" || command.includes("transcribe")) {
    return {
      confidence: 0.88,
      targetWorker: "voice",
      reason: "voice keyword matched",
    };
  }

  // Fallback with low confidence
  return {
    confidence: 0.55,
    targetWorker: "productivity",
    reason: "fallback productivity route",
  };
}
```

**Key Pattern:** Explicit scoring logic, clear reasons, decreasing confidence scores.

### Worker Execution Pattern

```typescript
// orchestrator/src/workers.ts
import type { ActionRequest } from "@nexus/contracts";

export async function runWorker(
  domain: string,
  action: ActionRequest
): Promise<Record<string, any>> {
  switch (domain) {
    case "build":
      return await executeBuildWorker(action);

    case "media":
      return await executeMediaWorker(action);

    case "voice":
      return await executeVoiceWorker(action);

    case "productivity":
    default:
      return await executeProductivityWorker(action);
  }
}

async function executeBuildWorker(action: ActionRequest) {
  const project = action.payload.args.project || "default";
  return {
    status: "success",
    worker: "build",
    project,
    output: `Building ${project}...`,
    build_id: `build-${Date.now()}`,
  };
}
```

**Key Pattern:** Switch statement for domain routing, async execution, structured output.

### Express Service Template

```typescript
// orchestrator/src/index.ts
import express from "express";
import { ActionRequestSchema } from "@nexus/contracts";
import { routeIntent } from "./router";
import { runWorker } from "./workers";

const app = express();
const port = Number(process.env.PORT ?? 8103);

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "orchestrator" });
});

app.post("/v1/actions/execute", async (req, res) => {
  // 1. Validate schema
  const parsed = ActionRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid action.request envelope",
      issues: parsed.error.issues,
    });
  }

  // 2. Route intent
  const routed = routeIntent(parsed.data);

  // 3. Check confidence
  if (routed.confidence < 0.6) {
    return res.status(202).json({
      clarification_required: true,
      reason: routed.reason,
      message: "Command confidence is low. Please clarify your intent.",
    });
  }

  // 4. Execute worker
  const result = await runWorker(routed.targetWorker, parsed.data);

  // 5. Return result
  return res.status(200).json({ routed, result });
});

app.listen(port, () => {
  console.log(`[orchestrator] listening on :${port}`);
});
```

**Key Workflow:** Validate → Route → Check Confidence → Execute → Return

## Configuration

### Environment Variables

| Variable               | Default | Purpose                         |
| ---------------------- | ------- | ------------------------------- |
| `PORT`                 | `8103`  | Port to listen on               |
| `CONFIDENCE_THRESHOLD` | `0.6`   | Min confidence to execute (60%) |

## Common Tasks

### Task: Add a New Domain

**Step 1:** Update Contracts

```typescript
// packages/contracts/src/index.ts
domain: z.enum(["build", "media", "voice", "productivity", "scheduling"]);
```

**Step 2:** Add routing rule

```typescript
// orchestrator/src/router.ts
if (domain === "scheduling" || command.includes("schedule")) {
  return {
    confidence: 0.85,
    targetWorker: "scheduling",
    reason: "scheduling keyword matched",
  };
}
```

**Step 3:** Implement worker

```typescript
// orchestrator/src/workers.ts
async function executeSchedulingWorker(action: ActionRequest) {
  return { status: "success", scheduled: true };
}
```

**Step 4:** Add to switch statement

```typescript
case "scheduling":
  return await executeSchedulingWorker(action);
```

### Task: Adjust Confidence Threshold

Edit `orchestrator/src/index.ts`:

```typescript
const CONFIDENCE_THRESHOLD = 0.6; // Change this value

if (routed.confidence < CONFIDENCE_THRESHOLD) {
  // Ask for clarification
}
```

Lower threshold = more auto-execution but more mistakes  
Higher threshold = more clarifications but higher accuracy

## Debugging

### Test Routing Without Execution

```bash
# Send low-confidence command to trigger clarification
curl -X POST http://localhost:8103/v1/actions/execute `
  -H "Content-Type: application/json" `
  -d '{
    "type": "action.request",
    "metadata": {...},
    "payload": {
      "domain": "productivity",
      "command": "do something",
      "args": {}
    }
  }'

# Should get 202 with clarification_required: true
```

### Inspect Router Decisions

Add temporary logging in router.ts:

```typescript
export function routeIntent(action: ActionRequest): RoutedIntent {
  const command = action.payload.command.toLowerCase();

  console.log(`[routing] command="${command}"`);
  console.log(`[routing] domain="${action.payload.domain}"`);

  // ... routing logic ...

  console.log(`[routing] decision: ${result.targetWorker} (${result.confidence})`);
  return result;
}
```

Check terminal output when sending commands.

## Design Notes

**Why confidence scoring?**

- Natural language is ambiguous
- Confidence allows graceful degradation
- Enables testing and tuning

**Why separate router and workers?**

- Router logic can evolve independently (add ML, NLP, etc.)
- Workers are domain-specific
- Clear separation of concerns

**Why 202 Accepted for low confidence?**

- User gets immediate response
- System indicates action NOT taken
- User can clarify without re-sending entire request

---

**See Also:** Platform Core | Event Gateway | Data Flow | Integration Guide
