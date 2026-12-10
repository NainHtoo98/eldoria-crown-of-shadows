from __future__ import annotations
from dataclasses import dataclass, asdict
from typing import Dict, List, Optional


@dataclass
class Quest:
    id: str
    title: str
    description: str
    objective_type: str  # "kill" | "collect"
    target_id: str
    required_count: int
    reward_xp: int
    reward_gold: int
    reward_item: Optional[str] = None
    current_count: int = 0
    accepted: bool = False
    completed: bool = False
    turned_in: bool = False

    def is_ready_to_turn_in(self) -> bool:
        return self.accepted and self.completed and not self.turned_in

    def progress_label(self) -> str:
        return f"{min(self.current_count, self.required_count)}/{self.required_count}"


def build_default_quests() -> Dict[str, Quest]:
    return {
        "slime_pest": Quest(
            id="slime_pest",
            title="Clear the Meadow",
            description="Defeat 4 Meadow Slimes in Whispering Woods.",
            objective_type="kill",
            target_id="slime",
            required_count=4,
            reward_xp=75,
            reward_gold=50,
            reward_item="potion",
        ),
        "wolf_pack": Quest(
            id="wolf_pack",
            title="Timberland Threat",
            description="Defeat 3 Timber Wolves prowling the deep woods.",
            objective_type="kill",
            target_id="wolf",
            required_count=3,
            reward_xp=140,
            reward_gold=100,
            reward_item="elixir",
        ),
        "shadow_warden": Quest(
            id="shadow_warden",
            title="Crown of Shadows",
            description="Defeat the Shadow Warden inside Obsidian Ruin.",
            objective_type="kill",
            target_id="boss",
            required_count=1,
            reward_xp=320,
            reward_gold=250,
            reward_item="runeblade",
        ),
    }


class QuestManager:
    def __init__(self) -> None:
        self.quests: Dict[str, Quest] = build_default_quests()

    def accept_quest(self, quest_id: str) -> Optional[Quest]:
        quest = self.quests.get(quest_id)
        if not quest or quest.accepted:
            return None
        quest.accepted = True
        return quest

    def record_event(self, objective_type: str, target_id: str, amount: int = 1) -> List[Quest]:
        newly_completed: List[Quest] = []
        for quest in self.quests.values():
            if not quest.accepted or quest.completed:
                continue
            if quest.objective_type == objective_type and quest.target_id == target_id:
                quest.current_count = min(quest.required_count, quest.current_count + amount)
                if quest.current_count >= quest.required_count:
                    quest.completed = True
                    newly_completed.append(quest)
        return newly_completed

    def turn_in_quest(self, quest_id: str, player) -> Optional[str]:
        quest = self.quests.get(quest_id)
        if not quest or not quest.is_ready_to_turn_in():
            return None
        quest.turned_in = True
        player.inventory.gold += quest.reward_gold
        leveled = player.gain_xp(quest.reward_xp)
        reward_msg = f"Quest complete! +{quest.reward_xp} XP, +{quest.reward_gold}g"
        if quest.reward_item:
            player.inventory.add_item(quest.reward_item, 1)
            reward_msg += f", +{quest.reward_item.replace('_', ' ').title()}"
        if leveled:
            reward_msg += f" | Level {player.level}!"
        return reward_msg

    def active_quests(self) -> List[Quest]:
        return [q for q in self.quests.values() if q.accepted and not q.turned_in]

    def all_quests(self) -> List[Quest]:
        return list(self.quests.values())

    def to_dict(self) -> dict:
        return {qid: asdict(q) for qid, q in self.quests.items()}

    @classmethod
    def from_dict(cls, data: dict) -> "QuestManager":
        qm = cls()
        for qid, qdata in data.items():
            if qid in qm.quests:
                q = qm.quests[qid]
                q.current_count = int(qdata.get("current_count", 0))
                q.accepted = bool(qdata.get("accepted", False))
                q.completed = bool(qdata.get("completed", False))
                q.turned_in = bool(qdata.get("turned_in", False))
        return qm
