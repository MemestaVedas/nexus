# Common Workflows & Recipes

Real-world examples for typical developer tasks.

## Workflow 1: Add a New Domain (Step-by-Step)

**Goal:** Create a "deployment" domain for CI/CD.

**Time:** ~15 minutes

**Steps:**

1. **Add to Contracts** (1 min)

   ```typescript
   // packages/contracts/src/index.ts
   domain: z.enum([..., "deployment"])
   ```

2. **Add Router Rule** (2 min)

   ```typescript
   // services/orchestrator/src/router.ts
   if (domain === "deployment" || command.includes("deploy")) {
     return { confidence: 0.9, targetWorker: "deployment", reason: "..." };
   }
   ```

3. **Add Worker** (5 min)

   ```typescript
   // services/orchestrator/src/workers.ts
   async function executeDeploymentWorker(action) {
     return { status: "deploying", deployment_id: "..." };
   }

   case "deployment": return await executeDeploymentWorker(action);
   ```

4. **Test** (5 min)

   ```bash
   npm run build -w @nexus/contracts
   npm run build -w @nexus/orchestrator

   # Terminal: Restart orchestrator

   # Terminal: Test command
   curl -X POST http://localhost:8103/v1/actions/execute `
     -d '{\"payload\":{\"domain\":\"deployment\",...}}'
   ```

**Result:** New domain working!

---

## Workflow 2: Add an Event Listener (Monitoring)

**Goal:** Listen for build failures and get notified.

**Time:** ~10 minutes

**Steps:**

1. **Emit build failure event** (CI system)

   ```typescript
   const nexus = new NexusClient("http://localhost:8102");

   if (buildFailed) {
     await nexus.emit({
       type: "event.system.alert",
       metadata: { app_id: "ci-system", ... },
       payload: { level: "error", message: "Build failed" }
     });
   }
   ```

2. **Query events** (Local monitoring)

   ```bash
   curl http://localhost:8102/v1/events?limit=100 | ConvertFrom-Json |
     Select-Object -ExpandProperty items |
     Where-Object { $_.envelope.payload.level -eq "error" }
   ```

3. **Set up monitoring** (Future)
   ```typescript
   nexus.subscribe((event) => {
     if (event.payload.level === "error") {
       sendSlackAlert(event.payload.message);
     }
   });
   ```

---

## Workflow 3: Debug a Failed Command

**Goal:** Understand why a command failed.

**Time:** ~5 minutes

**Steps:**

1. **Send command with logging**

   ```bash
   curl -X POST http://localhost:8103/v1/actions/execute `
     -d '{..."correlation_id":"debug-001",...}' -v
   ```

2. **Check Orchestrator logs**

   ```
   Look at Terminal 3 (orchestrator) for:
   [debug-001] Received action
   [debug-001] Routing: [domain] (confidence: 0.XX)
   [debug-001] Executing: [worker]
   ```

3. **Verify routing**

   ```bash
   # Test with ambiguous command
   curl -X POST http://localhost:8103/v1/actions/execute `
     -d '{..."command":"do something"...}'

   # Should get 202 Accepted with clarification_required
   ```

4. **Add temporary logging**
   ```typescript
   // In orchestrator/src/router.ts
   console.log(`[routing] command="${command}"`);
   console.log(`[routing] matched: ${targetDomain}`);
   ```

---

## Workflow 4: Integrate with Slack

**Goal:** Emit events from Slack, execute commands from Slack.

**Time:** ~30 minutes

**Steps:**

1. **Create Slack Adapter** (10 min)

   ```typescript
   import { Slack } from "@slack/bolt";
   import { NexusClient } from "@nexus/sdk-ts";

   const app = new Slack.App({...});
   const nexus = new NexusClient("http://localhost:8102");

   app.event("message", async ({ event }) => {
     if (event.text.startsWith("@nexus")) {
       await nexus.emit({
         type: "event.system.alert",
         metadata: { app_id: "slack", ... },
         payload: {
           level: "info",
           message: event.text,
           details: { channel: event.channel }
         }
       });
     }
   });
   ```

2. **Deploy Slack Adapter** (10 min)

   ```bash
   npm install @slack/bolt
   npm run dev -w @nexus/slack-adapter
   ```

3. **Get events from Slack** (5 min)
   ```bash
   curl http://localhost:8102/v1/events | ConvertFrom-Json |
     Select-Object -ExpandProperty items |
     Where-Object { $_.envelope.metadata.app_id -eq "slack" }
   ```

---

## Workflow 5: Set Workspace Settings

**Goal:** Configure settings for a team workspace.

**Time:** ~5 minutes

**Steps:**

1. **Set workspace settings**

   ```bash
   curl -X PUT http://localhost:8101/v1/workspaces/team-marketing/settings `
     -H "Content-Type: application/json" `
     -d '{
       "settings": {
         "theme": "light",
         "language": "fr",
         "timezone": "Europe/Paris",
         "slack_channel": "#marketing"
       }
     }'
   ```

2. **Verify settings**

   ```bash
   curl http://localhost:8101/v1/workspaces/team-marketing/settings
   ```

3. **Use in commands**
   ```bash
   curl -X POST http://localhost:8103/v1/actions/execute `
     -d '{
       "metadata": {
         "workspace_id": "team-marketing",
         ...
       },
       ...
     }'
   ```

---

## Troubleshooting Common Issues

**Q: Command not getting routed to my domain**
A: Check `services/orchestrator/src/router.ts` for your domain. Verify confidence is > 0.6. Add logging to see routing decision.

**Q: Events not persisting**
A: Check `data/events.jsonl` exists. Verify gateway responds with 202. Check permissions on data/ folder.

**Q: "Cannot find module" errors**
A: Run `npm install` and `npm run build` from project root. Make sure workspaces are set up correctly.

**Q: Service won't start (port in use)**
A: Kill process on port. See Troubleshooting for details.

---

**See Also:** Integration Guide | Service Guides | Troubleshooting
