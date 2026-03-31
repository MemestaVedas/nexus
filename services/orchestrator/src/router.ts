import type { ActionRequest } from "@nexus/contracts";

export type RoutedIntent = {
  confidence: number;
  targetWorker: "media" | "build" | "voice" | "productivity";
  reason: string;
};

export function routeIntent(action: ActionRequest): RoutedIntent {
  const command = action.payload.command.toLowerCase();

  if (action.payload.domain === "build" || command.includes("build")) {
    return { confidence: 0.92, targetWorker: "build", reason: "build keyword matched" };
  }

  if (action.payload.domain === "media" || command.includes("anime") || command.includes("manga")) {
    return { confidence: 0.9, targetWorker: "media", reason: "media keyword matched" };
  }

  if (
    action.payload.domain === "voice" ||
    command.includes("transcribe") ||
    command.includes("dictate")
  ) {
    return { confidence: 0.88, targetWorker: "voice", reason: "voice keyword matched" };
  }

  return {
    confidence: 0.55,
    targetWorker: "productivity",
    reason: "fallback productivity route",
  };
}
