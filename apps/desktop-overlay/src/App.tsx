import { useMemo, useState } from "react";

type ExecuteResponse = {
  routed?: {
    confidence: number;
    targetWorker: string;
    reason: string;
  };
  result?: {
    payload: {
      status: string;
      message: string;
      data?: Record<string, unknown>;
    };
  };
  clarification_required?: boolean;
  message?: string;
};

const ORCHESTRATOR_URL = "http://localhost:8103";

export function App() {
  const [command, setCommand] = useState("check build status");
  const [workspaceId, setWorkspaceId] = useState("local-dev");
  const [response, setResponse] = useState<ExecuteResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const payload = useMemo(
    () => ({
      type: "action.request",
      metadata: {
        workspace_id: workspaceId,
        app_id: "nexus.desktop-overlay",
        correlation_id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        source: "desktop",
        payload_version: "v1",
      },
      payload: {
        domain: command.includes("build")
          ? "build"
          : command.includes("anime")
            ? "media"
            : "productivity",
        command,
        args: {},
      },
    }),
    [command, workspaceId]
  );

  async function runCommand() {
    setLoading(true);
    try {
      const res = await fetch(`${ORCHESTRATOR_URL}/v1/actions/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as ExecuteResponse;
      setResponse(body);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="card">
        <h1>NEXUS Command Overlay</h1>
        <p>Send a typed command to the orchestrator.</p>
        <label>
          Workspace
          <input value={workspaceId} onChange={(e) => setWorkspaceId(e.target.value)} />
        </label>
        <label>
          Command
          <input value={command} onChange={(e) => setCommand(e.target.value)} />
        </label>
        <button onClick={runCommand} disabled={loading}>
          {loading ? "Running..." : "Execute"}
        </button>
      </section>

      <section className="card">
        <h2>Last Response</h2>
        <pre>{response ? JSON.stringify(response, null, 2) : "No response yet"}</pre>
      </section>
    </main>
  );
}
