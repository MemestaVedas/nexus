# NEXUS

**NEXUS** is a local-first personal command center that unifies your tools and workflows through a shared event and action layer. Instead of context-switching between apps, you send commands to NEXUS, which routes them intelligently.

## Quick Start

👶 **New to NEXUS?** → [Onboarding Guide](wiki/1-onboarding.md) (15 mins)  
🏗️ **Want Architecture?** → [System Design](wiki/2-architecture.md) (20 mins)  
📚 **Full Documentation** → [Wiki Home (Start Here!)](wiki/README.md)

## System Overview

```
┌─────────────────────────────────────────┐
│      You (Desktop Overlay)              │
│   "Build my-app"                        │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│   ORCHESTRATOR (Intent Router)          │
│   • Parse command                       │
│   • Route to domain (build, media...)   │
│   • Verify confidence (< 60%? ask)      │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│   DOMAIN WORKER (build, media, etc.)    │
│   • Execute action                      │
│   • Fetch user context if needed        │
│   • Return result                       │
└─────────────┬───────────────────────────┘
              │
              ▼
        Result back to you
```

## Core Services

| Service             | Role                       | Tech               |
| ------------------- | -------------------------- | ------------------ |
| **Platform Core**   | Identity & settings        | Python/FastAPI     |
| **Event Gateway**   | Event validation & storage | Node.js/Express    |
| **Orchestrator**    | Intent routing & execution | Node.js/Express    |
| **Desktop Overlay** | Command palette UI         | React/Vite         |
| **Contracts**       | Shared schemas             | TypeScript/Zod     |
| **SDKs**            | Client libraries           | TypeScript, Python |

## Quick Start (30 mins)

### Prerequisites

- Node.js v20+
- Python 3.9+
- npm

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Python environment (Platform Core)
cd services\platform-core
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cd ..\..

# 3. Start services (5 terminals)
npm run dev -w @nexus/event-gateway      # Terminal 2
npm run dev -w @nexus/orchestrator       # Terminal 3
npm run dev -w @nexus/desktop-overlay    # Terminal 4
# Terminal 1: cd services\platform-core && .venv\Scripts\activate && uvicorn app.main:app --reload --port 8101

# 4. Test
curl http://localhost:8101/health
curl http://localhost:8102/health
curl http://localhost:8103/health
```

### First Command

```bash
curl -X POST http://localhost:8103/v1/actions/execute `
  -H "Content-Type: application/json" `
  -d '{
    "type": "action.request",
    "metadata": {
      "workspace_id": "local-dev",
      "app_id": "manual-test",
      "correlation_id": "test-1",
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
    "targetWorker": "build"
  },
  "result": {...}
}
```

✅ You've opened NEXUS!

## Service Ports & Endpoints

| Service         | Port   | Health                | Purpose                           |
| --------------- | ------ | --------------------- | --------------------------------- |
| Platform Core   | `8101` | `GET /health`         | User identity, workspace settings |
| Event Gateway   | `8102` | `GET /health`         | Event validation, storage         |
| Orchestrator    | `8103` | `GET /health`         | Command routing, action execution |
| Desktop Overlay | `5177` | http://localhost:5177 | UI command palette                |

## Documentation

### 🚀 Getting Started

- [Onboarding Guide](wiki/1-onboarding.md) — Setup & first-time checks
- [Architecture Overview](wiki/2-architecture.md) — System design & concepts
- [Data Flow Guide](wiki/3-data-flow.md) — How commands and events move

### 📖 Service Guides

- [Platform Core](wiki/services/platform-core.md) — User & settings management
- [Event Gateway](wiki/services/event-gateway.md) — Event validation & storage
- [Orchestrator](wiki/services/orchestrator.md) — Intent routing & execution
- [Contracts](wiki/services/contracts.md) — Shared schemas
- [SDKs](wiki/services/sdk-ts.md) — TypeScript & Python client libraries

### 🔧 Developer Resources

- [API Reference](wiki/4-api-reference.md) — All endpoints documented
- [Integration Guide](wiki/5-integration-guide.md) — Add domains, extend NEXUS
- [Common Workflows](wiki/6-common-workflows.md) — Real-world examples

### ⚙️ Operations

- [Development Guide](wiki/7-development.md) — Local dev practices
- [Troubleshooting](wiki/8-troubleshooting.md) — Common issues & fixes
- [Deployment](wiki/9-deployment.md) — Production setup

**[→ Full Wiki Index](wiki/README.md)**

## Project Structure

```
nexus/
├── wiki/                    # Complete documentation (START HERE!)
├── apps/
│   └── desktop-overlay/     # React UI (port 5177)
├── services/
│   ├── platform-core/       # Python FastAPI (port 8101)
│   ├── event-gateway/       # Express.js (port 8102)
│   └── orchestrator/        # Express.js (port 8103)
└── packages/
    ├── contracts/           # Shared Zod schemas
    ├── sdk-ts/              # TypeScript client
    └── sdk-py/              # Python client
```

## Contributing

When making changes:

1. ✅ All tests pass: `npm test` + `pytest`
2. ✅ Linting passes: `npm run lint`
3. ✅ Builds succeed: `npm run build`
4. ✅ Commit includes discrete changes (one feature per commit)
5. ✅ Update documentation if adding features

## Status

**MVP (v0.1.0)** — Core services working, ready to extend

- [x] Command routing
- [x] Event validation & storage
- [x] Multiple domains support
- [x] TypeScript and Python SDKs
- [ ] ML-based routing
- [ ] Event subscriptions & webhooks
- [ ] Authentication & multi-user
- [ ] Cloud backend support

## Troubleshooting

**Port already in use?**

```bash
# Kill process on port 8102 (Windows)
netstat -ano | findstr :8102
taskkill /PID [PID] /F
```

**Service won't start?**

```bash
npm install
npm run build
# Check service terminal for errors
```

**Questions?** → [Troubleshooting Guide](wiki/8-troubleshooting.md)

## License

MIT

---

**Start with the [Wiki](wiki/README.md) — it has everything you need!**
