import { NexusEnvelopeSchema, type NexusEnvelope } from "@nexus/contracts";

export class NexusClient {
  constructor(private readonly gatewayUrl: string) {}

  async emit(envelope: NexusEnvelope): Promise<void> {
    const parsed = NexusEnvelopeSchema.parse(envelope);
    const response = await fetch(`${this.gatewayUrl}/v1/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to emit event: ${response.status} ${text}`);
    }
  }
}
