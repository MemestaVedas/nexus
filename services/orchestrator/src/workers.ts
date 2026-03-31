import type { ActionRequest, ActionResult } from "@nexus/contracts";
import { ActionResultSchema } from "@nexus/contracts";

function baseResult(
  request: ActionRequest,
  status: "success" | "failed" | "deferred",
  message: string
): ActionResult {
  return ActionResultSchema.parse({
    type: "action.result",
    metadata: {
      ...request.metadata,
      source: "orchestrator",
      timestamp: new Date().toISOString(),
    },
    payload: {
      status,
      message,
      data: {
        command: request.payload.command,
        args: request.payload.args,
      },
    },
  });
}

export async function runWorker(
  worker: "media" | "build" | "voice" | "productivity",
  request: ActionRequest
): Promise<ActionResult> {
  switch (worker) {
    case "media":
      return baseResult(
        request,
        "deferred",
        "Media adapter bridge not yet connected. Stub executed."
      );
    case "build":
      return baseResult(
        request,
        "deferred",
        "Buildwatch adapter bridge not yet connected. Stub executed."
      );
    case "voice":
      return baseResult(
        request,
        "deferred",
        "Flow-ON adapter bridge not yet connected. Stub executed."
      );
    case "productivity":
    default:
      return baseResult(request, "success", "Productivity fallback worker handled the command.");
  }
}
