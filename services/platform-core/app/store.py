from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path

from .models import WorkspaceSettings


class SettingsStore:
    def __init__(self, path: str | None = None) -> None:
        self.path = Path(path or "data/settings.json")
        self.path.parent.mkdir(parents=True, exist_ok=True)
        if not self.path.exists():
            self.path.write_text("{}", encoding="utf-8")

    def _load(self) -> dict[str, dict]:
        raw = self.path.read_text(encoding="utf-8").strip() or "{}"
        return json.loads(raw)

    def _save(self, data: dict[str, dict]) -> None:
        self.path.write_text(json.dumps(data, indent=2), encoding="utf-8")

    def get_workspace(self, workspace_id: str) -> WorkspaceSettings:
        all_data = self._load()
        existing = all_data.get(workspace_id)
        if existing is None:
            return WorkspaceSettings(workspace_id=workspace_id, settings={})
        return WorkspaceSettings(**existing)

    def update_workspace(self, workspace_id: str, settings: dict) -> WorkspaceSettings:
        all_data = self._load()
        record = WorkspaceSettings(
            workspace_id=workspace_id,
            settings=settings,
            updated_at=datetime.utcnow(),
        )
        all_data[workspace_id] = record.model_dump(mode="json")
        self._save(all_data)
        return record
