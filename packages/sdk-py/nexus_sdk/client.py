from __future__ import annotations

from typing import Any

import requests


class NexusClient:
    def __init__(self, gateway_url: str) -> None:
        self.gateway_url = gateway_url.rstrip("/")

    def emit(self, envelope: dict[str, Any]) -> dict[str, Any]:
        response = requests.post(
            f"{self.gateway_url}/v1/events",
            json=envelope,
            headers={"Content-Type": "application/json"},
            timeout=10,
        )
        response.raise_for_status()
        return response.json()
