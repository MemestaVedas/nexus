# Complete API Reference

All NEXUS service endpoints documented with examples and error cases.

## Platform Core (Port 8101)

### GET /health

Health check.

```bash
curl http://localhost:8101/health
```

**Response:**

```json
{ "ok": true, "service": "platform-core" }
```

---

### GET /v1/profile

Get current user profile.

```bash
curl http://localhost:8101/v1/profile
```

**Response:**

```json
{
  "user_id": "user-123",
  "username": "alice",
  "email": "alice@example.com",
  "created_at": "2026-01-15T00:00:00Z"
}
```

---

### GET /v1/workspaces/{workspace_id}/settings

Get workspace settings.

```bash
curl http://localhost:8101/v1/workspaces/my-workspace/settings
```

**Response:**

```json
{
  "workspace_id": "my-workspace",
  "settings": {
    "theme": "dark",
    "language": "en"
  },
  "updated_at": "2026-03-31T12:00:00Z"
}
```

---

### PUT /v1/workspaces/{workspace_id}/settings

Update workspace settings.

```bash
curl -X PUT http://localhost:8101/v1/workspaces/my-workspace/settings `
  -H "Content-Type: application/json" `
  -d '{\"settings\": {\"theme\": \"light\"}}'
```

**Response:**

```json
{
  "workspace_id": "my-workspace",
  "settings": { "theme": "light" },
  "updated_at": "2026-03-31T14:30:00Z"
}
```

---

## Event Gateway (Port 8102)

### GET /health

```bash
curl http://localhost:8102/health
```

**Response:**

```json
{ "ok": true, "service": "event-gateway" }
```

---

### POST /v1/events

Emit an event.

```bash
curl -X POST http://localhost:8102/v1/events `
  -H "Content-Type: application/json" `
  -d '{
    "type": "event.system.alert",
    "metadata": {
      "workspace_id": "local-dev",
      "app_id": "my-app",
      "correlation_id": "evt-123",
      "timestamp": "2026-03-31T15:00:00Z",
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

**Response (202 Accepted):**

```json
{
  "accepted": true,
  "id": "uuid-12345",
  "received_at": "2026-03-31T15:00:01Z"
}
```

---

### GET /v1/events

Get event history.

```bash
# Default: last 100 events
curl http://localhost:8102/v1/events

# Specific limit
curl "http://localhost:8102/v1/events?limit=10"
```

**Response:**

```json
{
  "count": 10,
  "items": [
    {
      "id": "uuid-1",
      "received_at": "2026-03-31T15:00:01Z",
      "envelope": {
        "type": "event.system.alert",
        "metadata": {...},
        "payload": {...}
      }
    }
  ]
}
```

---

## Orchestrator (Port 8103)

### GET /health

```bash
curl http://localhost:8103/health
```

**Response:**

```json
{ "ok": true, "service": "orchestrator" }
```

---

### POST /v1/actions/execute

Execute a command.

```bash
curl -X POST http://localhost:8103/v1/actions/execute `
  -H "Content-Type: application/json" `
  -d '{
    "type": "action.request",
    "metadata": {
      "workspace_id": "local-dev",
      "app_id": "test",
      "correlation_id": "cmd-123",
      "timestamp": "2026-03-31T15:30:00Z",
      "source": "user",
      "payload_version": "v1"
    },
    "payload": {
      "domain": "build",
      "command": "build my-app",
      "args": {}
    }
  }'
```

**Response (200 OK - Executed):**

```json
{
  "routed": {
    "confidence": 0.92,
    "targetWorker": "build",
    "reason": "domain matched"
  },
  "result": {
    "status": "success",
    "output": "Build completed"
  }
}
```

**Response (202 - Clarification Required):**

```json
{
  "clarification_required": true,
  "reason": "fallback fallback route",
  "message": "Command confidence is low. Please clarify your intent."
}
```

**Response (400 - Invalid Schema):**

```json
{
  "error": "Invalid action.request envelope",
  "issues": [...]
}
```

---

## Error Reference

| Status | Meaning      | Typical Cause                                |
| ------ | ------------ | -------------------------------------------- |
| 200    | OK           | Successful action execution                  |
| 202    | Accepted     | Event accepted async OR clarification needed |
| 400    | Bad Request  | Invalid schema/validation error              |
| 401    | Unauthorized | Invalid/missing authentication (future)      |
| 404    | Not Found    | Resource not found                           |
| 500    | Server Error | Service error                                |

---

**See Also:** Data Flow | Service Guides
