# Contributing to NEXUS

Welcome! We're excited to have contributors help improve NEXUS. This guide will help you get started.

## Getting Started

1. **Read the Wiki** — Start with [wiki/README.md](wiki/README.md) for architecture overview
2. **Set up locally** — Follow [wiki/1-onboarding.md](wiki/1-onboarding.md)
3. **Pick an issue** — or create one describing what you want to work on

## Development Process

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

**Branch naming:** Use `feature/`, `fix/`, `docs/`, or `refactor/` prefix

### 2. Make Changes

Follow these standards:

- **Code quality:**
  - Run `npm run lint:fix` to auto-fix linting issues
  - Run `npm run format` to format code with Prettier
  - Check `.eslintrc.json` and `.prettierrc.json` for style rules
- **Commit messages:** Clear, present tense ("Add X feature" not "Added")
- **Commit messages:** Follow conventional commits format (see below)
- **Testing:** Add tests for new features
- **Documentation:** Update wiki if behavior changes

### 3. Keep Commits Discrete

One logical change per commit:

```bash
✅ Good:
  - "Add scheduling domain to orchestrator"
  - "Update API reference documentation"
  - "Fix event validation edge case"

❌ Avoid:
  - "Update everything" (too broad)
  - "WIP" (work-in-progress commits should be squashed)
```

### 4. Before Submitting

Run full quality checks before creating a pull request:

```bash
# 1. Format code
npm run format
npm run lint:fix

# 2. Build all projects
npm run build

# 3. Run tests
npm run test

# 4. Check formatting is compliant
npm run format:check
```

Or use the Makefile shortcut:

```bash
make format
make lint-fix
make build
make test
```

### 5. Submit Pull Request

- Reference related issues: "Closes #123"
- Describe what changed and why
- Link to relevant wiki sections if adding features
- Ensure CI pipeline passes (GitHub Actions runs automatically)

## Code Quality Standards

NEXUS enforces consistent code quality across the monorepo using ESLint and Prettier.

### Configuration Files

- `.eslintrc.json` - ESLint rules for TypeScript code
- `.prettierrc.json` - Code formatting preferences (100 char line width, 2-space indent)
- `.editorconfig` - Cross-editor consistency settings
- `.prettierignore` - Patterns to exclude from formatting

### Quick Commands

```bash
# Check code quality
npm run lint
npm run format:check

# Auto-fix issues
npm run lint:fix
npm run format

# TypeScript/JavaScript with workspace
npm run lint -w @nexus/orchestrator
npm run build -w @nexus/orchestrator
```

### Python

```bash
cd services/platform-core

# Type checking
mypy app/

# Format
black app/

# Lint
pylint app/

# Test
pytest
```

## Adding a New Feature

### Example: Add a New Domain

See [wiki/5-integration-guide.md](wiki/5-integration-guide.md) for detailed steps.

- [ ] Implement worker
- [ ] Add tests
- [ ] Update relevant wiki sections

### Example: Add a New Event Type

See [wiki/5-integration-guide.md](wiki/5-integration-guide.md#adding-a-custom-event-type).

Quick checklist:

- [ ] Add schema to Contracts
- [ ] Export from `NexusEnvelopeSchema` union
- [ ] Test with Event Gateway
- [ ] Document in wiki

## Documentation

All changes should update relevant wiki sections:

- Adding feature → Update [wiki/5-integration-guide.md](wiki/5-integration-guide.md)
- Bug fix → Consider updating [wiki/8-troubleshooting.md](wiki/8-troubleshooting.md)
- API change → Update [wiki/4-api-reference.md](wiki/4-api-reference.md)
- Service logic → Update relevant service guide in [wiki/services/](wiki/services/)

**Wiki Writing Style:**

- Explain "why" before "what"
- Include code examples
- Define technical terms on first mention
- Link related sections using "See Also"

## Testing

### Unit Tests

```bash
# TypeScript
npm test -w @nexus/orchestrator

# Python
pytest services/platform-core/tests/
```

### Integration Testing

Use curl commands (see [wiki/4-api-reference.md](wiki/4-api-reference.md)):

```bash
# Test new domain
curl -X POST http://localhost:8103/v1/actions/execute -d '{...}'

# Test new event type
curl -X POST http://localhost:8102/v1/events -d '{...}'
```

### Manual Testing

1. Start all services (see [wiki/1-onboarding.md](wiki/1-onboarding.md))
2. Test via Desktop Overlay or curl
3. Check logs for errors
4. Verify event storage with `curl http://localhost:8102/v1/events`

## Troubleshooting

**Tests failing?** → See [wiki/8-troubleshooting.md](wiki/8-troubleshooting.md)

**Services won't start?** → See [wiki/8-troubleshooting.md#service-wont-start](wiki/8-troubleshooting.md#service-wont-start)

**Questions?** → Open an issue with detailed description

## Code Review Guidelines

We review for:

1. **Correctness** — Does it work as intended?
2. **Quality** — Is code clear, tested, documented?
3. **Consistency** — Follows project patterns?
4. **Extensibility** — Can others build on this?

## Commit Message Template

```
[type]: Brief description (50 chars max)

Longer explanation if needed (wrap at 72 chars)

Closes #123
See wiki/5-integration-guide.md for details
```

**Types:** `feat:` `fix:` `docs:` `refactor:` `test:` `chore:`

## Questions?

- **Architecture?** → Read [wiki/2-architecture.md](wiki/2-architecture.md)
- **How to extend?** → Read [wiki/5-integration-guide.md](wiki/5-integration-guide.md)
- **Common workflows?** → Read [wiki/6-common-workflows.md](wiki/6-common-workflows.md)
- **Stuck?** → Open an issue with details and we'll help

---

**Thank you for contributing to NEXUS!**
