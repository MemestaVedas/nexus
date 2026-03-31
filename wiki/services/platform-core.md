# Platform Core Service

**Role:** Identity and workspace settings management  
**Language:** Python 3.9+ | FastAPI  
**Port:** 8101  
**Status:** MVP - core features working

## Purpose

Platform Core maintains user identity and workspace-scoped settings. It's the source of truth for "who am I" and "what are my preferences in this workspace?" It enables NEXUS to be workspace-aware and multi-tenant ready.

## Key Responsibilities

- **User Profiles:** Retrieve current user information
- **Workspace Settings:** Get/update settings per workspace
- **Identity Validation:** Verify user requests are authorized
- **Settings Persistence:** Store settings locally (data/settings.json)

## API Endpoints

### GET /health

**Purpose:** Service health check

**Request:**

```bash
curl http://localhost:8101/health
```

**Response (200 OK):**

```json
{ "ok": true, "service": "platform-core" }
```

---

### GET /v1/profile

**Purpose:** Retrieve current user profile

**Request:**

```bash
curl http://localhost:8101/v1/profile
```

**Response (200 OK):**

```json
{
  "user_id": "user-123",
  "username": "alice",
  "email": "alice@example.com",
  "created_at": "2026-01-15T00:00:00Z"
}
```

**Senior Dev Note:** Currently returns empty profile. Integrate with actual identity provider (OAuth2, SAML, etc.).

---

### GET /v1/workspaces/{workspace_id}/settings

**Purpose:** Retrieve settings for a workspace

**Request:**

```bash
curl http://localhost:8101/v1/workspaces/local-dev/settings
```

**Response (200 OK):**

```json
{
  "workspace_id": "local-dev",
  "settings": {
    "theme": "dark",
    "language": "en",
    "build_tool": "npm",
    "api_key": "sk-xxx"
  },
  "updated_at": "2026-03-31T12:00:00Z"
}
```

**Response (200, first access):**

```json
{
  "workspace_id": "new-workspace",
  "settings": {},
  "updated_at": null
}
```

---

### PUT /v1/workspaces/{workspace_id}/settings

**Purpose:** Create or update workspace settings

**Request:**

```bash
curl -X PUT http://localhost:8101/v1/workspaces/local-dev/settings `
  -H "Content-Type: application/json" `
  -d '{
    "settings": {
      "theme": "light",
      "language": "es",
      "build_tool": "yarn"
    }
  }'
```

**Request Body Schema:**

```typescript
{
  settings: Record<string, any>; // Any JSON object
}
```

**Response (200 OK):**

```json
{
  "workspace_id": "local-dev",
  "settings": {
    "theme": "light",
    "language": "es",
    "build_tool": "yarn"
  },
  "updated_at": "2026-03-31T14:30:00Z"
}
```

## Code Patterns

### SettingsStore Pattern

```python
from pathlib import Path
import json
from datetime import datetime

class SettingsStore:
    def __init__(self, path: str | None = None):
        self.path = Path(path or "data/settings.json")
        self.path.parent.mkdir(parents=True, exist_ok=True)
        if not self.path.exists():
            self.path.write_text("{}")

    def _load(self) -> dict[str, dict]:
        """Load all workspaces from file"""
        raw = self.path.read_text().strip() or "{}"
        return json.loads(raw)

    def _save(self, data: dict[str, dict]) -> None:
        """Persist all workspaces to file"""
        self.path.write_text(json.dumps(data, indent=2))

    def get_workspace(self, workspace_id: str) -> dict:
        """Retrieve workspace settings (or empty if not found)"""
        all_data = self._load()
        return all_data.get(workspace_id, {})

    def update_workspace(self, workspace_id: str, settings: dict) -> dict:
        """Update workspace settings"""
        all_data = self._load()
        record = {
            "workspace_id": workspace_id,
            "settings": settings,
            "updated_at": datetime.utcnow().isoformat(),
        }
        all_data[workspace_id] = record
        self._save(all_data)
        return record
```

**Key Pattern:** JSON file as settings store with read-modify-write cycle.

### FastAPI Service Template

```python
from fastapi import FastAPI
from .store import SettingsStore

app = FastAPI(title="NEXUS Platform Core", version="0.1.0")
store = SettingsStore()

@app.get("/health")
def health() -> dict:
    return {"ok": True, "service": "platform-core"}

@app.get("/v1/profile")
def get_profile() -> dict:
    return {
        "user_id": "user-local",
        "username": "user",
        "email": "user@local"
    }

@app.get("/v1/workspaces/{workspace_id}/settings")
def get_workspace_settings(workspace_id: str) -> dict:
    settings = store.get_workspace(workspace_id)
    return {
        "workspace_id": workspace_id,
        "settings": settings.get("settings", {}),
        "updated_at": settings.get("updated_at")
    }

@app.put("/v1/workspaces/{workspace_id}/settings")
def update_workspace_settings(workspace_id: str, body: dict) -> dict:
    return store.update_workspace(workspace_id, body["settings"])
```

**Key Pattern:** Dependency injection of SettingsStore, model validation, response types.

## Configuration

### Environment Variables

| Variable    | Default              | Purpose                 |
| ----------- | -------------------- | ----------------------- |
| `PORT`      | `8101`               | Port to listen on       |
| `DATA_PATH` | `data/settings.json` | Where to store settings |

**Usage:**

```bash
PORT=8101 DATA_PATH=/custom/path uvicorn app.main:app --reload
```

## Common Tasks

### Task: Add a New Setting Type

**File:** `services/platform-core/app/models.py`

```python
from pydantic import BaseModel

class WorkspaceSettings(BaseModel):
    workspace_id: str
    settings: dict
    updated_at: datetime | None = None

    # Add new validated field:
    # api_key: str | None = None
    # feature_flags: dict = {}
```

Then update SettingsStore to handle the new field.

### Task: Reset Workspace Settings

```bash
# Delete workspace from store
curl -X DELETE http://localhost:8101/v1/workspaces/local-dev/settings

# Or manually edit data/settings.json and remove the workspace key
```

## Debugging

### View All Stored Settings

```bash
# Read the file directly (from project root)
cat services\platform-core\data\settings.json
```

### Test Integration with Orchestrator

```bash
# 1. Set a workspace setting
curl -X PUT http://localhost:8101/v1/workspaces/test-ws/settings `
  -H "Content-Type: application/json" `
  -d '{\"settings\": {\"theme\": \"dark\"}}'

# 2. Verify it persisted
curl http://localhost:8101/v1/workspaces/test-ws/settings

# 3. Use workspace_id in a command to Orchestrator
curl -X POST http://localhost:8103/v1/actions/execute `
  -d '{\"metadata\": {\"workspace_id\": \"test-ws\", ...}, ...}'
```

## Testing

```bash
# Run service tests (if added)
cd services\platform-core
pytest

# Manual health check
curl http://localhost:8101/health
```

## Design Notes

**Why JSON file instead of a database?**

- Zero setup (no Docker, no PostgreSQL)
- Version control friendly
- Local-first philosophy
- Easy to migrate to real DB later (swap SettingsStore implementation)

**Why Pydantic models?**

- Automatic validation and serialization
- Type hints reduce bugs
- OpenAPI schema generation (future SwaggerUI)

**Why async FastAPI?**

- Ready for SQL queries and external calls
- Better than Flask for high concurrency
- Matches async/await patterns in orchestrator

## Extensibility

### Integrating with Real Auth

1. Replace `get_profile()` with OAuth2:

```python
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.get("/v1/profile")
def get_profile(token: str = Depends(oauth2_scheme)):
    user = verify_token(token)  # Your auth logic
    return user
```

2. Settings store stays the same.

### Adding Workspace Permissions

Extend models:

```python
class WorkspaceSettings(BaseModel):
    workspace_id: str
    settings: dict
    permissions: list[str] = ["read", "write"]  # Add this
```

---

**See Also:** Orchestrator | Data Flow | API Reference
