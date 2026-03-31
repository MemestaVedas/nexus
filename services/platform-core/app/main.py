from fastapi import FastAPI

from .models import UpdateSettingsRequest, UserProfile
from .store import SettingsStore

app = FastAPI(title="NEXUS Platform Core", version="0.1.0")
store = SettingsStore()


@app.get("/health")
def health() -> dict:
    return {"ok": True, "service": "platform-core"}


@app.get("/v1/profile", response_model=UserProfile)
def get_profile() -> UserProfile:
    return UserProfile()


@app.get("/v1/workspaces/{workspace_id}/settings")
def get_workspace_settings(workspace_id: str):
    return store.get_workspace(workspace_id)


@app.put("/v1/workspaces/{workspace_id}/settings")
def update_workspace_settings(workspace_id: str, req: UpdateSettingsRequest):
    return store.update_workspace(workspace_id, req.settings)
