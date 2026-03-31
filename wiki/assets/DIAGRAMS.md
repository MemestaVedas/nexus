# NEXUS System Diagrams

## System Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        NEXUS Architecture                         │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│   Desktop Overlay (React/Vite, Port 5177)                        │
│   └─> User sends commands                                         │
│                                                                   │
│           ↓                                                        │
│                                                                   │
│   Orchestrator (Express/TS, Port 8103)                           │
│   └─> Routes intent to worker                                    │
│   └─> Calculates confidence score                                │
│                                                                   │
│           ↓                                                        │
│                                                                   │
│   ┌───────────────────┬──────────────────┬──────────────────┐   │
│   │                   │                  │                  │   │
│   │ Platform Core     │ Event Gateway    │ Domain Workers   │   │
│   │ (FastAPI/Python)  │ (Express/TS)     │                  │   │
│   │ Port 8101         │ Port 8102        │ (in Orchestrator)│   │
│   │                   │                  │                  │   │
│   │ • User profile    │ • Event validate │ • Build          │   │
│   │ • Settings        │ • Event storage  │ • Media          │   │
│   │ • Workspace info  │ • Event query    │ • Voice          │   │
│   │                   │                  │ • Productivity   │   │
│   └───────────────────┴──────────────────┴──────────────────┘   │
│                                                                   │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │         Contracts (Zod Schemas, TypeScript)            │   │
│   │         • Shared data definitions                       │   │
│   │         • Used by all services for validation           │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │         SDKs (Client Libraries)                         │   │
│   │         • TypeScript SDK (npm: @nexus/sdk-ts)           │   │
│   │         • Python SDK (pip: nexus-sdk)                   │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

## Command Execution Flow

```
Step 1: User Input
        │
        └─> "build my-app" (via Desktop Overlay)

Step 2: Send to Orchestrator
        │
        └─> POST /v1/actions/execute

Step 3: Parse & Validate
        │
        ├─> Validate against ActionRequestSchema
        └─> Extract: domain, command, args

Step 4: Route Intent
        │
        ├─> Keyword matching: "build" → build worker
        ├─> Calculate confidence score
        └─> Check if confidence > 0.6

Step 5: Route Decision
        │
        ├─ If confidence < 0.6 → Ask for clarification (202)
        │
        └─ If confidence ≥ 0.6 → Execute worker (200)

Step 6: Execute Worker
        │
        ├─> Call Platform Core if identity check needed
        ├─> Execute domain-specific logic
        └─> Return result

Step 7: Response
        │
        └─> 200 OK + result

Total Latency: ~100-200ms
```

## Event Flow

```
External App emits event
        │
        └─> POST /v1/events (Event Gateway)

Event Gateway validates
        │
        ├─> Check schema (Zod validation)
        ├─ Valid → Continue
        └─ Invalid → 400 Bad Request (error details)

Append to storage
        │
        └─> Write to data/events.jsonl (JSONL format)

Immediate response (async)
        │
        └─> 202 Accepted + event ID

Future processing (extensible)
        │
        └─> Event replayers, workflows, subscriptions
            (to be implemented)

Total Latency: ~20-50ms
```

## Service Dependency Graph

```
Desktop Overlay
        │
        ├──────> Orchestrator
        │
        └──────────────────> Event Gateway
                                   │
                                   └──> Contracts (shared)

Orchestrator
        │
        ├──────> Platform Core (for user checks)
        │
        └─────> Contracts (shared)

Platform Core
        │
        └──────> Contracts (shared)

All Services Use
        │
        └──────> Contracts (Zod validation)

SDKs (TypeScript, Python)
        │
        └──────> Contracts (for types)
            └──> HTTP calls to Event Gateway / Orchestrator
```

---

**Legend:**

- Solid arrows: Direct communication / Data flow
- Service boxes show responsibilities
- All services validate via Contracts schemas

**Referenced in:** Architecture Guide, Data Flow Guide, Onboarding
