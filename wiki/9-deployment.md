# Deployment Guide

How to deploy NEXUS to production or staging environments.

## Deployment Checklist

- [ ] All tests passing (`npm test`, `pytest`)
- [ ] Linting passes (`npm run lint`)
- [ ] Build succeeds (`npm run build`)
- [ ] Environment variables configured
- [ ] Secrets stored securely (not in git)
- [ ] Database migrations applied (if using)
- [ ] Service dependencies documented

## Building for Production

### TypeScript Services

```bash
npm run build -w @nexus/event-gateway
npm run build -w @nexus/orchestrator
npm run build -w @nexus/desktop-overlay

# Output in dist/ folders
dir services\event-gateway\dist\
```

### Python Services

```bash
cd services\platform-core
python -m build

# Output in dist/ folder
dir dist\
```

## Environment Configuration

### Production Environment Variables

**Platform Core:**

```bash
PORT=8101
DATA_PATH=/var/nexus/settings.json
LOG_LEVEL=WARNING
```

**Event Gateway:**

```bash
PORT=8102
DATA_PATH=/var/nexus/events.jsonl
LOG_LEVEL=WARNING
```

**Orchestrator:**

```bash
PORT=8103
CONFIDENCE_THRESHOLD=0.65
LOG_LEVEL=WARNING
```

See each service guide for complete list.

## Docker Deployment (Example)

### Platform Core Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app/

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8101"]
```

### Event Gateway Dockerfile

```dockerfile
FROM node:21-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist/ ./dist/

EXPOSE 8102
CMD ["node", "dist/index.js"]
```

### docker-compose.yml

```yaml
version: "3.9"

services:
  platform-core:
    build: ./services/platform-core
    ports:
      - "8101:8101"
    environment:
      PORT: 8101
      DATA_PATH: /data/settings.json
    volumes:
      - nexus-data:/data

  event-gateway:
    build: ./services/event-gateway
    ports:
      - "8102:8102"
    environment:
      PORT: 8102
      DATA_PATH: /data/events.jsonl
    volumes:
      - nexus-data:/data

  orchestrator:
    build: ./services/orchestrator
    ports:
      - "8103:8103"
    environment:
      PORT: 8103

volumes:
  nexus-data:
```

Deploy with:

```bash
docker-compose up -d
```

## Production Considerations

### Data Storage

**Current:** Local JSON files
**For production:** Migrate to persistent storage:

- PostgreSQL (settings)
- TimescaleDB (events with timestamps)
- S3 (event archives)
- MongoDB (flexible schema)

API contracts stay the same; only swap implementations.

### Security

- [ ] Use HTTPS (SSL/TLS certificates)
- [ ] Add authentication (OAuth2, JWT)
- [ ] Validate all inputs (schemas do this)
- [ ] Rate limiting on endpoints
- [ ] Encrypt sensitive settings
- [ ] Audit logging of all events

### Monitoring & Logging

- Health check endpoints (all services have `/health`)
- Structured logging (JSON formatted)
- Correlation IDs for request tracing
- Metrics collection (latency, error rates)
- Alerts on service failures

### Scaling

**Horizontal (multiple instances):**

- Event Gateway: Partition events by correlation_id or time
- Orchestrator: Stateless, run multiple instances
- Platform Core: Sync settings across instances

**Vertical (single instance):**

- Increase server resources (CPU, RAM)
- Optimize database queries
- Cache frequently accessed settings

## Rollback Procedure

```bash
# Keep previous containers running
docker ps -a

# If new version has issues:
docker-compose down
docker-compose up -d  # Runs last image version

# Or use git + CI/CD:
git checkout v0.1.0
./deploy.sh
```

## Monitoring Deployed Services

```bash
# Health checks
curl https://nexus.example.com/health  # All services
curl https://nexus.example.com:8101/health

# Logs (if Docker)
docker logs nexus-platform-core-1
docker logs nexus-event-gateway-1

# Events query
curl https://nexus.example.com:8102/v1/events?limit=1000 | jq '.count'
```

## Troubleshooting Deployments

**Service won't start:**

- Check environment variables set correctly
- Check port not in use on host
- Check logs for errors

**High latency:**

- Check network connectivity between services
- Monitor CPU/memory usage
- Optimize database queries

**Data loss:**

- Verify persistent volumes mounted
- Check file permissions (Docker user must read/write)
- Archive events regularly

---

**See Also:** Development | Troubleshooting
