import express from "express";
import { NexusEnvelopeSchema } from "@nexus/contracts";
import { EventStore } from "./store";

const app = express();
const store = new EventStore();
const port = Number(process.env.PORT ?? 8102);

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "event-gateway" });
});

app.post("/v1/events", (req, res) => {
  const parsed = NexusEnvelopeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid event envelope",
      issues: parsed.error.issues,
    });
  }

  const saved = store.append(parsed.data);
  return res.status(202).json({
    accepted: true,
    id: saved.id,
    received_at: saved.received_at,
  });
});

app.get("/v1/events", (req, res) => {
  const limit = Number(req.query.limit ?? 100);
  const events = store.list(limit);
  res.json({ count: events.length, items: events });
});

app.listen(port, () => {
  console.log(`[event-gateway] listening on :${port}`);
});
