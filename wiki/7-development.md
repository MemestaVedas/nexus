# Local Development Guide

Best practices for developing NEXUS locally.

## Development Environment Setup

### Recommended Tools

- **Editor:** VS Code with TypeScript/Python/REST extensions
- **Terminal:** PowerShell, bash, or zsh
- **HTTP Client:** curl, Postman, or REST Client extension
- **REPL:** Node REPL for TypeScript testing, Python REPL for testing

## Code Quality Standards

### ESLint & Prettier

NEXUS enforces consistent code style across the entire codebase:

**Check code quality:**

```bash
npm run lint
npm run format:check
```

**Auto-fix issues:**

```bash
npm run lint:fix
npm run format
```

**Configuration files:**

- `.eslintrc.json` - ESLint rules for TypeScript
- `.prettierrc.json` - Code formatting preferences
- `.editorconfig` - Editor consistency settings
- `.prettierignore` - Files to exclude from formatting

### Before Committing

Always run the linter and formatter:

```bash
npm run lint:fix
npm run format
git add .
git commit -m "..."
```

## Development Workflow

### 1. Start Services (in separate terminals)

```bash
# Terminal 1: Platform Core (Python)
cd services\platform-core
.venv\Scripts\activate
uvicorn app.main:app --reload --port 8101

# Terminal 2: Event Gateway
npm run dev -w @nexus/event-gateway

# Terminal 3: Orchestrator
npm run dev -w @nexus/orchestrator

# Terminal 4: Desktop Overlay
npm run dev -w @nexus/desktop-overlay

# Terminal 5: Manual testing
# (use for curl commands)
```

### Using Makefile Commands (Alternative)

For quick access to common development tasks:

```bash
make install    # Install dependencies
make dev        # Start all dev servers
make build      # Build all projects
make lint       # Check code quality
make lint-fix   # Fix linting issues
make format     # Format code
make test       # Run tests
make clean      # Clean build artifacts
```

### 2. Make Code Changes

Edit any service source file. Services auto-reload (hot reload enabled).

### 3. Test Changes

**Option A: Curl testing** (Terminal 5)

```bash
curl -X POST http://localhost:8103/v1/actions/execute -d '...'
```

**Option B: Automated tests**

```bash
npm test -w @nexus/orchestrator
pytest services\platform-core\tests\
```

**Option C: Manual integration**

- Open Desktop Overlay at http://localhost:5177
- Send commands through UI
- Check output

### 4. Commit Changes

```bash
git add .
git commit -m "Add [feature]"
```

## Debugging Techniques

### Technique 1: Console Logging

**TypeScript:**

```typescript
console.log(`[router] domain=${domain}, confidence=${confidence}`);
```

**Python:**

```python
import logging
logger = logging.getLogger(__name__)
logger.info(f"Domain: {domain}")
```

Check terminal output where service is running.

### Technique 2: Correlation Tracking

All requests include `correlation_id`. Use this to trace end-to-end:

```bash
# Send request with known ID
correlation_id="debug-trace-001"

# Check logs in each service terminal for this ID
# Terminal 1, 2, 3: Search for [debug-trace-001]
```

### Technique 3: Inspect Files

```bash
# View event storage
Get-Content services\event-gateway\data\events.jsonl -Tail 5 | ConvertFrom-Json | ConvertTo-Json

# View workspace settings
Get-Content services\platform-core\data\settings.json | ConvertFrom-Json | ConvertTo-Json
```

## Code Quality Standards

```bash
# TypeScript/JavaScript
npm run lint -w @nexus/orchestrator

# Python
black services\platform-core\app
```

### Type Safety

```bash
# TypeScript strict mode
npm run build -w @nexus/orchestrator

# Python type checking
mypy services\platform-core
```

### Testing

```bash
# Unit tests
npm test -w @nexus/orchestrator
pytest services\platform-core

# Coverage
npm test -- --coverage
pytest --cov=app services\platform-core
```

## Performance Testing

### Load Testing HTTP Endpoints

```bash
# Using Apache Bench
ab -n 100 -c 10 http://localhost:8102/health

# Or with curl loop
for ($i = 1; $i -le 100; $i++) {
  curl -s http://localhost:8102/health | ConvertFrom-Json
}
```

## Build & Compilation

### Build All Packages

```bash
# From project root
npm run build

# Or individual workspace
npm run build -w @nexus/contracts
npm run build -w @nexus/orchestrator
```

### Python Build

```bash
cd services\platform-core
python -m build
```

## Database/Storage Management

### Clear Event History

```bash
# Archive events
Move-Item services\event-gateway\data\events.jsonl services\event-gateway\data\events.backup.jsonl

# Will be recreated empty on next event
```

### Reset Settings

```bash
# Clear all workspace settings
Remove-Item services\platform-core\data\settings.json

# Will be recreated empty on next access
```

### Backup Data

```bash
# Backup everything
$date = Get-Date -Format "yyyyMMdd"
Compress-Archive -Path services\*/data -DestinationPath "nexus-backup-$date.zip"
```

## Environment Configuration

### .env Files (Development)

Create `.env.local` in each service:

```bash
# services/platform-core/.env.local
PORT=8101
DATA_PATH=./data/settings.json
LOG_LEVEL=DEBUG

# services/event-gateway/.env.local
PORT=8102
DATA_PATH=./data/events.jsonl
```

Load with `dotenv` package in TypeScript or `python-dotenv` in Python.

---

**See Also:** Troubleshooting | Deployment
