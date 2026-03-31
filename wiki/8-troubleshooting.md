# Troubleshooting Guide

Solutions to common NEXUS development issues.

## Service Won't Start

### Issue: Port Already in Use

**Error:** `EADDRINUSE: address already in use :::8102`

**Solution (Windows):**

```bash
# Find process on port 8102
netstat -ano | findstr :8102

# Kill process
taskkill /PID [PID] /F

# Restart service
npm run dev -w @nexus/event-gateway
```

**Solution (macOS/Linux):**

```bash
# Find and kill
lsof -ti:8102 | xargs kill -9

# Restart
npm run dev -w @nexus/event-gateway
```

---

### Issue: Module Not Found

**Error:** `Error: Cannot find module '@nexus/contracts'`

**Cause:** Dependencies not installed or workspace not built.

**Solution:**

```bash
# Install all dependencies
npm install

# Build contracts
npm run build -w @nexus/contracts

# Retry starting service
npm run dev -w @nexus/event-gateway
```

---

### Issue: Python Virtual Environment Not Activated

**Error:** `ModuleNotFoundError: No module named 'fastapi'`

**Solution:**

```bash
cd services\platform-core

# Activate virtual environment (Windows)
.venv\Scripts\activate

# Activate (macOS/Linux)
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start service
uvicorn app.main:app --reload --port 8101
```

---

## Commands Failing

### Issue: Command Routes to Wrong Worker

**Symptom:** Build command goes to productivity instead.

**Debug:**

```bash
# 1. Check router logic
code services\orchestrator\src\router.ts

# 2. Add logging
# console.log(`[router] domain="${domain}", command="${command}"`);

# 3. Restart orchestrator (Ctrl+C, npm run dev)

# 4. Send command and check terminal output
```

**Solution:**

- Increase confidence for your domain pattern
- Add keyword matching to improve detection
- Explicitly set domain in request

---

### Issue: Clarification Required (Low Confidence)

**Response:** `clarification_required: true`

**Cause:** Command too ambiguous (confidence < 0.6)

**Solution:**

1. **Be more specific:** "build my-app" instead of "build"
2. **Set domain explicitly:** Include `"domain": "build"` in request
3. **Adjust threshold:** Lower `CONFIDENCE_THRESHOLD` in orchestrator (risky!)

---

### Issue: "Invalid action.request envelope"

**Error:** 400 Bad Request with validation issues

**Cause:** Missing or invalid fields in request

**Common Issues:**

```json
// ❌ Missing metadata.app_id
{"type":"action.request","metadata":{"workspace_id":"..."}}

// ✅ Complete metadata
{"type":"action.request","metadata":{
  "workspace_id":"local-dev",
  "app_id":"test",
  "correlation_id":"cmd-123",
  "timestamp":"2026-03-31T00:00:00.000Z",
  "source":"user",
  "payload_version":"v1"
}}
```

**Solution:** Check error.issues array for specific field errors.

---

## Events Not Persisting

### Issue: 202 Accepted but Events Missing

**Symptom:** POST /v1/events returns 202, but GET /v1/events shows 0 events

**Debug:**

```bash
# 1. Check events file exists
Test-Path services\event-gateway\data\events.jsonl

# 2. Check file permissions
# File should be readable/writable by service user

# 3. Check folder exists
New-Item -ItemType Directory -Force -Path services\event-gateway\data

# 4. Restart gateway
npm run dev -w @nexus/event-gateway
```

**Solution:**

```bash
# If file corrupted, delete and recreate
Remove-Item services\event-gateway\data\events.jsonl
# Service will auto-create on next POST

# If permission issue
icacls services\event-gateway\data\events.jsonl /grant Everyone:F
```

---

### Issue: Invalid Event Envelope Schema

**Error:** 400 Bad Request when emitting event

**Cause:** Event doesn't match NexusEnvelopeSchema

**Common Issues:**

```json
// ❌ Invalid payload.level
{"type":"event.system.alert","payload":{"level":"critical"}}

// ✅ Valid level values
{"type":"event.system.alert","payload":{"level":"info"}}
```

**Solution:** Check contract schema for valid enum values.

---

## Network/Connection Issues

### Issue: Cannot Connect to Service

**Error:** `Failed to fetch` or `Connection refused`

**Symptom:** One of Terminals 1-4 might have exited or crashed.

**Solution:**

```bash
# Check service is running
curl http://localhost:8101/health  # Platform Core
curl http://localhost:8102/health  # Event Gateway
curl http://localhost:8103/health  # Orchestrator
curl http://localhost:5177/       # Desktop Overlay

# If any returns "Connection refused"
# Go to that terminal and restart:
npm run dev -w @nexus/event-gateway
```

---

### Issue: CORS Errors from Desktop Overlay

**Error:** `CORS policy: Cross-Origin Request Blocked`

**Cause:** Services not running or accessible from UI

**Solution:**

```bash
# 1. Verify all services running
curl http://localhost:8101/health
curl http://localhost:8102/health
curl http://localhost:8103/health

# 2. Check Desktop Overlay port
curl http://localhost:5177

# 3. All must respond. If not, start service:
npm run dev -w @nexus/desktop-overlay
```

---

## Build/Compilation Issues

### Issue: TypeScript Build Fails

**Error:** `TS1234: Some error in file`

**Solution:**

```bash
# 1. Check error message
npm run build -w @nexus/orchestrator

# 2. Fix type error in code

# 3. Rebuild
npm run build -w @nexus/orchestrator

# Or ignore and run with tsx (lenient)
npm run dev -w @nexus/orchestrator
```

---

### Issue: Python ImportError

**Error:** `ModuleNotFoundError: No module named 'pydantic'`

**Solution:**

```bash
# Make sure venv activated
source .venv/bin/activate

# Reinstall requirements
pip install -r services\platform-core\requirements.txt

# Verify installation
pip list | grep pydantic
```

---

## Data Issues

### Issue: Workspace Settings Corrupted

**Symptom:** GET /v1/workspaces/{id}/settings returns error

**Solution:**

```bash
# 1. Check file
Get-Content services\platform-core\data\settings.json

# 2. If invalid JSON, fix it or delete
Remove-Item services\platform-core\data\settings.json

# 3. Service will recreate on next access
curl http://localhost:8101/v1/workspaces/test/settings
```

---

### Issue: Events File Growing Too Large

**Symptom:** `services/event-gateway/data/events.jsonl` is huge (>1GB)

**Solution (Development):**

```bash
# Archive old events
$events = Get-Content services\event-gateway\data\events.jsonl -Tail 1000
$events | Out-File events-archive-2026Q1.jsonl

# Start fresh
Remove-Item services\event-gateway\data\events.jsonl
```

---

## Performance Issues

### Issue: Requests Taking >1 Second

**Symptom:** curl commands returning slowly

**Check:**

```bash
# Time a request
Measure-Command { curl http://localhost:8102/health }

# Real < 100ms expected
```

**Usually caused by:**

- Service crashed/not responding
- Firewall/network issues
- File system slow (especially Windows with WSL)

**Solution:**

- Ensure all 5 terminals running services
- Check system CPU/memory
- Try with local host: `curl 127.0.0.1:8102`

---

## Quick Diagnostics

Run this to check system health:

```powershell
# Check services
@("8101", "8102", "8103", "5177") | ForEach-Object {
  $port = $_
  $url = "http://localhost:$port/health"
  try {
    $response = curl -s $url | ConvertFrom-Json
    Write-Host "✅ Port $port: OK"
  } catch {
    Write-Host "❌ Port $port: FAILED"
  }
}

# Check data files
if (Test-Path "services\platform-core\data\settings.json") {
  Write-Host "✅ Platform settings file"
} else {
  Write-Host "❌ Platform settings file missing"
}

if (Test-Path "services\event-gateway\data\events.jsonl") {
  Write-Host "✅ Events file"
} else {
  Write-Host "❌ Events file missing"
}

# Check Node modules
if (Test-Path "node_modules\@nexus\contracts") {
  Write-Host "✅ Contracts installed"
} else {
  Write-Host "❌ Contracts not installed"
}
```

---

**See Also:** Development Guide | API Reference
