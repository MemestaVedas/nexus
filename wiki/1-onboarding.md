# 🚀 NEXUS Onboarding Guide

Welcome to NEXUS! This guide will get you from zero to productive in ~30 minutes.

## What is NEXUS?

NEXUS is a **local-first personal command center** that unifies your tools and workflows through a shared event and action layer. Instead of context-switching between apps, you send commands to NEXUS, which routes them intelligently.

**Key Idea:** One consistent interface for commands → Intelligent routing → Unified results

Think of it as a personal AI coordinator that knows how to talk to all your tools.

## Tech Stack at a Glance

| Component            | Technology                          | Purpose                         |
| -------------------- | ----------------------------------- | ------------------------------- |
| **Backend Services** | Node.js + Express, Python + FastAPI | API servers for services        |
| **Frontend**         | React 19 + Vite                     | Desktop overlay/command palette |
| **SDK Clients**      | TypeScript, Python                  | Integration libraries           |
| **Schemas**          | Zod (validation)                    | Unified data contracts          |
| **Storage**          | JSON files (JSONL)                  | Local-first data persistence    |

**Current Status:** MVP (v0.1.0) - Core services working, ready for extension

## Prerequisites

Before starting, ensure you have:

- **Node.js** v20+ (`node --version`)
- **Python** 3.9+ (`python --version`)
- **npm** (`npm --version`)
- **Git** (for version control)
- **VS Code** or favorite editor
- **Terminal** (PowerShell, bash, or zsh)

## Setup Checklist (15 minutes)

### Step 1: Clone and Install

```bash
# Navigate to project directory
cd d:\Kushal\projects\nexus

# Install root dependencies
npm install

# This also installs workspace dependencies due to monorepo setup
```

**What just happened:** npm installed dependencies for all workspaces (services, packages, apps).

### Step 2: Python Environment Setup

```bash
# Navigate to Platform Core service
cd services\platform-core

# Create virtual environment
python -m venv .venv

# Activate virtual environment (Windows)
.venv\Scripts\activate

# Activate (macOS/Linux)
source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

**What just happened:** Created an isolated Python environment with FastAPI and dependencies.

### Step 3: Start Services (5 separate terminals)

Open 5 terminal windows/tabs from the project root:

**Terminal 1: Platform Core (Python)**

```bash
cd services\platform-core
.venv\Scripts\activate
uvicorn app.main:app --reload --port 8101
```

Expected output: `Uvicorn running on http://127.0.0.1:8101`

**Terminal 2: Event Gateway**

```bash
npm run dev -w @nexus/event-gateway
```

Expected output: `[event-gateway] listening on :8102`

**Terminal 3: Orchestrator**

```bash
npm run dev -w @nexus/orchestrator
```

Expected output: `[orchestrator] listening on :8103`

**Terminal 4: Desktop Overlay**

```bash
npm run dev -w @nexus/desktop-overlay
```

Expected output: `Local: http://localhost:5177/`

**Terminal 5: Just keep open for tests**
Remaining terminal for running curl commands.

### Step 4: Verify Everything Works (5 minutes)

In Terminal 5, run these health checks:

```bash
# Check Platform Core
curl http://localhost:8101/health

# Check Event Gateway
curl http://localhost:8102/health

# Check Orchestrator
curl http://localhost:8103/health
```

Expected response (all three):

```json
{ "ok": true, "service": "[service-name]" }
```

### Step 5: Send Your First Command

Still in Terminal 5:

```bash
curl -X POST http://localhost:8103/v1/actions/execute `
  -H "Content-Type: application/json" `
  -d '{
    "type": "action.request",
    "metadata": {
      "workspace_id": "local-dev",
      "app_id": "onboarding",
      "correlation_id": "test-001",
      "timestamp": "2026-03-31T00:00:00.000Z",
      "source": "user",
      "payload_version": "v1"
    },
    "payload": {
      "domain": "build",
      "command": "check build status",
      "args": {}
    }
  }'
```

Expected response:

```json
{
  "routed": {
    "confidence": 0.92,
    "targetWorker": "build",
    "reason": "build keyword matched"
  },
  "result": "..."
}
```

✅ **You've successfully sent a command!**

### Step 6: Send Your First Event

```bash
curl -X POST http://localhost:8102/v1/events `
  -H "Content-Type: application/json" `
  -d '{
    "type": "event.system.alert",
    "metadata": {
      "workspace_id": "local-dev",
      "app_id": "onboarding",
      "correlation_id": "evt-001",
      "timestamp": "2026-03-31T00:00:00.000Z",
      "source": "user",
      "payload_version": "v1"
    },
    "payload": {
      "level": "info",
      "message": "My first NEXUS event!",
      "details": {}
    }
  }'
```

Expected response:

```json
{
  "accepted": true,
  "id": "[uuid]",
  "received_at": "[timestamp]"
}
```

✅ **You've successfully sent an event!**

## First-Time Troubleshooting

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::8102`

**Solution:**

```bash
# Kill process on port (Windows)
netstat -ano | findstr :8102
taskkill /PID [PID] /F

# Or macOS/Linux:
lsof -ti:8102 | xargs kill -9
```

Then restart the service.

### Python Virtual Environment Not Activated

**Problem:** `python: command not found` or ModuleNotFoundError

**Solution:**

```bash
# Make sure you're in services/platform-core
cd services\platform-core

# Activate venv first
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # macOS/Linux

# Then run uvicorn
uvicorn app.main:app --reload --port 8101
```

### npm Workspaces Not Found

**Problem:** `npm: error: no workspace found`

**Solution:**

- Make sure you're running commands from **project root**
- Check workspace names in `package.json`
- Use exactly: `npm run dev -w @nexus/event-gateway`

### CORS or Connection Errors

**Problem:** `Failed to fetch` from Desktop Overlay

**Solution:** Make sure all services are running (check Terminals 1-4). The Desktop Overlay needs all services available.

## Next Steps

Now that you have NEXUS running locally:

1. **Understand the architecture** → Read Architecture Overview
2. **Learn how data flows** → Read Data Flow Guide
3. **Explore each service** → Start with Service Guides
4. **Try extending it** → Read Integration Guide

## Quick Command Reference

| Task                   | Command                                | Terminal                |
| ---------------------- | -------------------------------------- | ----------------------- |
| Start all services     | `npm run dev` (from root)              | Terminal 1-4            |
| Check service health   | `curl http://localhost:[port]/health`  | Terminal 5              |
| View events in gateway | `curl http://localhost:8102/v1/events` | Terminal 5              |
| Stop a service         | `Ctrl+C`                               | That service's terminal |
| Restart service        | Stop (Ctrl+C) then run dev command     | That service's terminal |

## Important Files for Beginners

- **Root README:** `README.md` - Project overview
- **Root package.json:** `package.json` - Workspace configuration
- **Service entry points:** `services/*/src/index.ts` (Node) or `app/main.py` (Python)
- **Shared schemas:** `packages/contracts/src/index.ts` - Data validation rules

---

**Next Section:** Architecture Overview

**Questions?** Check Troubleshooting or FAQ

### FAQ

**Q: Why are there so many services?**
A: Each service has a specific responsibility (identity, event validation, routing). This separation allows them to be scaled and modified independently.

**Q: Can I run just one or two services?**
A: For development, it's best to run all of them to test full flows. But individual services have health checks.

**Q: How do I add a new domain?**
A: See Integration Guide - "Adding a New Domain" section.

**Q: Where does data get stored?**
A: Locally in `data/` folders within services (JSONL format - one JSON object per line).
