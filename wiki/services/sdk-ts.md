# TypeScript SDK

**Role:** Client library for TypeScript/Node.js applications  
**Location:** `packages/sdk-ts/src/index.ts`  
**Published To:** npm (as `@nexus/sdk-ts`)  
**Status:** MVP - core features working

## Purpose

The TypeScript SDK makes it easy for Node.js and browser-based apps to integrate with NEXUS without writing raw HTTP code.

## Installation

```bash
npm install @nexus/sdk-ts
```

## Usage

### Basic: Emit an Event

```typescript
import { NexusClient } from "@nexus/sdk-ts";

const client = new NexusClient("http://localhost:8102"); // Event Gateway URL

await client.emit({
  type: "event.system.alert",
  metadata: {
    workspace_id: "my-workspace",
    app_id: "my-app",
    correlation_id: "evt-" + Date.now(),
    timestamp: new Date().toISOString(),
    source: "adapter",
    payload_version: "v1",
  },
  payload: {
    level: "warning",
    message: "Something happened in my app",
    details: { custom_field: "value" },
  },
});
```

### In a CI Pipeline

```typescript
import { NexusClient } from "@nexus/sdk-ts";

const nexus = new NexusClient(process.env.NEXUS_GATEWAY_URL || "http://localhost:8102");

async function notifyBuildStatus(passed: boolean) {
  await nexus.emit({
    type: "event.system.alert",
    metadata: {
      workspace_id: "ci",
      app_id: "github-actions",
      correlation_id: process.env.GITHUB_RUN_ID,
      timestamp: new Date().toISOString(),
      source: "adapter",
      payload_version: "v1",
    },
    payload: {
      level: passed ? "info" : "error",
      message: passed ? "Build passed" : "Build failed",
      details: { commit: process.env.GITHUB_SHA },
    },
  });
}

// In your CI job:
notifyBuildStatus(testsPassed);
```

## API Reference

### NexusClient Constructor

```typescript
constructor(gatewayUrl: string)
```

**Parameters:**

- `gatewayUrl` - Full URL to Event Gateway (e.g., "http://localhost:8102")

**Example:**

```typescript
const client = new NexusClient("http://localhost:8102");
```

### emit(envelope)

Emit an event to the gateway.

```typescript
async emit(envelope: NexusEnvelope): Promise<void>
```

**Parameters:**

- `envelope` - Complete NexusEnvelope (type, metadata, payload)

**Returns:** Promise that resolves on success, rejects on error

**Throws:** Error if envelope validation fails or HTTP request fails

**Example:**

```typescript
try {
  await client.emit({...});
} catch (err) {
  console.error("Failed to emit event:", err.message);
}
```

## Implementation Details

```typescript
import { NexusEnvelopeSchema, type NexusEnvelope } from "@nexus/contracts";

export class NexusClient {
  constructor(private readonly gatewayUrl: string) {}

  async emit(envelope: NexusEnvelope): Promise<void> {
    // 1. Validate envelope locally (fail fast)
    const parsed = NexusEnvelopeSchema.parse(envelope);

    // 2. Send to gateway
    const response = await fetch(`${this.gatewayUrl}/v1/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed),
    });

    // 3. Check response
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to emit event: ${response.status} ${text}`);
    }
  }
}
```

**Key Pattern:** Local validation + error handling

## Best Practices

✅ **Do:**

- Validate `correlation_id` is unique per event
- Use `timestamp: new Date().toISOString()`
- Set `source: "adapter"` for external integrations
- Handle errors gracefully (retry with backoff)
- Use environment variables for gateway URL

❌ **Don't:**

- Use client time for timestamps (use server time)
- Emit events in tight loops without batching
- Hard-code gateway URL in code
- Ignore network errors

## Future Extensions

- **Batching:** Send multiple events in one request
- **Retries:** Automatic retry with exponential backoff
- **Queueing:** Offline data accumulation
- **Subscriptions:** Receive events via WebSocket
- **Type-safe builders:** Helper functions for common event types

---

**See Also:** SDK-Py | Contracts | Event Gateway
