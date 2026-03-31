# Python SDK

**Role:** Client library for Python applications  
**Location:** `packages/sdk-py/nexus_sdk/`  
**Published To:** PyPI (as `nexus-sdk`)  
**Status:** MVP - core features working

## Purpose

The Python SDK makes it easy for Python applications to emit events and interact with NEXUS.

## Installation

```bash
pip install nexus-sdk
```

or from source:

```bash
cd packages\sdk-py
pip install -e .
```

## Usage

### Basic: Emit an Event

```python
from nexus_sdk import NexusClient
from datetime import datetime
import time

client = NexusClient("http://localhost:8102")  # Event Gateway URL

client.emit({
    "type": "event.system.alert",
    "metadata": {
        "workspace_id": "my-workspace",
        "app_id": "my-app",
        "correlation_id": f"evt-{int(time.time())}",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "source": "adapter",
        "payload_version": "v1"
    },
    "payload": {
        "level": "warning",
        "message": "Something in my Python app",
        "details": {"custom": "data"}
    }
})
```

## Implementation Details

```python
from nexus_sdk.client import NexusClient

client = NexusClient(gateway_url: str)
```

Reference implementation should mirror TypeScript SDK:

- Validate envelope locally
- POST to gateway
- Handle errors appropriately

## Best Practices

✅ **Do:**

- Use `datetime.utcnow()` for timestamps
- Generate unique `correlation_id` per event
- Handle network exceptions gracefully
- Use environment variables for gateway URL

❌ **Don't:**

- Send bare `time.time()` (use ISO 8601)
- Emit in tight loops without buffering
- Ignore connection errors

---

**See Also:** SDK-TS | Contracts
