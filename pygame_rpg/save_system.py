from __future__ import annotations
import json
import os
from typing import Any, Dict, List, Optional

SAVE_FILE = "savegame.json"


def save_game(
    player,
    quest_manager,
    current_map_id: str,
    defeated_bosses: List[str],
    filepath: str = SAVE_FILE,
) -> bool:
    payload: Dict[str, Any] = {
        "version": 1,
        "current_map_id": current_map_id,
        "defeated_bosses": defeated_bosses,
        "player": player.to_dict(),
        "quests": quest_manager.to_dict(),
    }
    try:
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2)
        return True
    except OSError:
        return False


def load_game(filepath: str = SAVE_FILE) -> Optional[Dict[str, Any]]:
    if not os.path.exists(filepath):
        return None
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
        if not isinstance(data, dict) or "player" not in data:
            return None
        return data
    except (OSError, json.JSONDecodeError):
        return None


def has_save(filepath: str = SAVE_FILE) -> bool:
    return os.path.exists(filepath)
