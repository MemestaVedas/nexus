from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class UserProfile(BaseModel):
    user_id: str = "local-user"
    handle: str = "memestavedas"
    display_name: str = "MemestaVedas"


class WorkspaceSettings(BaseModel):
    workspace_id: str
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    settings: dict[str, Any] = Field(default_factory=dict)


class UpdateSettingsRequest(BaseModel):
    settings: dict[str, Any]
