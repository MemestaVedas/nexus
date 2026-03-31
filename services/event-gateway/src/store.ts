import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { NexusEnvelope } from "@nexus/contracts";

export type StoredEnvelope = {
  id: string;
  received_at: string;
  envelope: NexusEnvelope;
};

export class EventStore {
  private readonly storePath: string;

  constructor(storePath?: string) {
    this.storePath = storePath ?? path.join(process.cwd(), "data", "events.jsonl");
    const dir = path.dirname(this.storePath);
    fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.storePath)) {
      fs.writeFileSync(this.storePath, "", "utf8");
    }
  }

  append(envelope: NexusEnvelope): StoredEnvelope {
    const item: StoredEnvelope = {
      id: randomUUID(),
      received_at: new Date().toISOString(),
      envelope,
    };
    fs.appendFileSync(this.storePath, `${JSON.stringify(item)}\n`, "utf8");
    return item;
  }

  list(limit = 100): StoredEnvelope[] {
    const raw = fs.readFileSync(this.storePath, "utf8").trim();
    if (!raw) {
      return [];
    }

    return raw
      .split("\n")
      .filter(Boolean)
      .slice(-limit)
      .map((line) => JSON.parse(line) as StoredEnvelope);
  }
}
