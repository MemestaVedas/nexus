import express from "express";
import { ActionRequestSchema } from "@nexus/contracts";
import { routeIntent } from "./router";
import { runWorker } from "./workers";

const app = express();
const port = Number(process.env.PORT ?? 8103);

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "orchestrator" });
});

app.post("/v1/actions/execute", async (req, res) => {
  const parsed = ActionRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: "Invalid action.request envelope", issues: parsed.error.issues });
  }

  const routed = routeIntent(parsed.data);
  if (routed.confidence < 0.6) {
    return res.status(202).json({
      clarification_required: true,
      reason: routed.reason,
      message: "Command confidence is low. Please clarify your intent.",
    });
  }

  const result = await runWorker(routed.targetWorker, parsed.data);
  return res.status(200).json({ routed, result });
});

app.listen(port, () => {
  console.log(`[orchestrator] listening on :${port}`);
});
