from __future__ import annotations
from dataclasses import dataclass, asdict
from typing import Dict, Optional, List


@dataclass
class Item:
    id: str
    name: str
    item_type: str  # "consumable" | "weapon" | "armor" | "loot"
    description: str
    price: int
    heal_amount: int = 0
    attack_bonus: int = 0
    defense_bonus: int = 0
    quantity: int = 1

    def clone(self, quantity: int = 1) -> "Item":
        data = asdict(self)
        data["quantity"] = quantity
        return Item(**data)


ITEM_CATALOG: Dict[str, Item] = {
    "potion": Item(
        id="potion",
        name="Health Potion",
        item_type="consumable",
        description="Restores 35 HP instantly.",
        price=20,
        heal_amount=35,
    ),
    "elixir": Item(
        id="elixir",
        name="Greater Elixir",
        item_type="consumable",
        description="Restores 80 HP instantly.",
        price=45,
        heal_amount=80,
    ),
    "iron_sword": Item(
        id="iron_sword",
        name="Iron Shortsword",
        item_type="weapon",
        description="Forged blade (+5 ATK).",
        price=40,
        attack_bonus=5,
    ),
    "ranger_blade": Item(
        id="ranger_blade",
        name="Ranger Longblade",
        item_type="weapon",
        description="Balanced steel (+11 ATK).",
        price=95,
        attack_bonus=11,
    ),
    "runeblade": Item(
        id="runeblade",
        name="Sunfire Runeblade",
        item_type="weapon",
        description="Ancient relic (+20 ATK).",
        price=210,
        attack_bonus=20,
    ),
    "leather_tunic": Item(
        id="leather_tunic",
        name="Leather Tunic",
        item_type="armor",
        description="Light ranger armor (+3 DEF).",
        price=35,
        defense_bonus=3,
    ),
    "chainmail": Item(
        id="chainmail",
        name="Silver Chainmail",
        item_type="armor",
        description="Tempered links (+7 DEF).",
        price=110,
        defense_bonus=7,
    ),
    "slime_gel": Item(
        id="slime_gel",
        name="Slime Core",
        item_type="loot",
        description="Gelatinous core sold for gold.",
        price=12,
    ),
    "wolf_fang": Item(
        id="wolf_fang",
        name="Timber Wolf Fang",
        item_type="loot",
        description="Sharp fang prized by merchants.",
        price=24,
    ),
    "shadow_crest": Item(
        id="shadow_crest",
        name="Shadow Crest",
        item_type="loot",
        description="Emblem of the fallen Warden.",
        price=150,
    ),
}


class Inventory:
    def __init__(self, gold: int = 50) -> None:
        self.gold: int = gold
        self.items: Dict[str, Item] = {}
        self.equipped_weapon: Optional[str] = None
        self.equipped_armor: Optional[str] = None

    def add_item(self, item_id: str, quantity: int = 1) -> bool:
        template = ITEM_CATALOG.get(item_id)
        if not template or quantity <= 0:
            return False
        if item_id in self.items:
            self.items[item_id].quantity += quantity
        else:
            self.items[item_id] = template.clone(quantity)
        return True

    def remove_item(self, item_id: str, quantity: int = 1) -> bool:
        item = self.items.get(item_id)
        if not item or item.quantity < quantity:
            return False
        item.quantity -= quantity
        if item.quantity <= 0:
            del self.items[item_id]
            if self.equipped_weapon == item_id:
                self.equipped_weapon = None
            if self.equipped_armor == item_id:
                self.equipped_armor = None
        return True

    def count_item(self, item_id: str) -> int:
        return self.items[item_id].quantity if item_id in self.items else 0

    def use_or_equip(self, item_id: str, player) -> str:
        item = self.items.get(item_id)
        if not item:
            return "Item not found."

        if item.item_type == "consumable":
            if player.hp >= player.max_hp:
                return "Health is already full."
            healed = player.heal(item.heal_amount)
            self.remove_item(item_id, 1)
            return f"Used {item.name} (+{healed} HP)."

        if item.item_type == "weapon":
            if self.equipped_weapon == item_id:
                self.equipped_weapon = None
                return f"Unequipped {item.name}."
            self.equipped_weapon = item_id
            return f"Equipped {item.name} (+{item.attack_bonus} ATK)."

        if item.item_type == "armor":
            if self.equipped_armor == item_id:
                self.equipped_armor = None
                return f"Unequipped {item.name}."
            self.equipped_armor = item_id
            return f"Equipped {item.name} (+{item.defense_bonus} DEF)."

        return f"{item.name} can be sold to a merchant."

    def get_attack_bonus(self) -> int:
        if self.equipped_weapon and self.equipped_weapon in self.items:
            return self.items[self.equipped_weapon].attack_bonus
        return 0

    def get_defense_bonus(self) -> int:
        if self.equipped_armor and self.equipped_armor in self.items:
            return self.items[self.equipped_armor].defense_bonus
        return 0

    def list_items(self) -> List[Item]:
        return list(self.items.values())

    def to_dict(self) -> dict:
        return {
            "gold": self.gold,
            "equipped_weapon": self.equipped_weapon,
            "equipped_armor": self.equipped_armor,
            "items": {k: v.quantity for k, v in self.items.items()},
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Inventory":
        inv = cls(gold=int(data.get("gold", 50)))
        for item_id, qty in data.get("items", {}).items():
            inv.add_item(item_id, int(qty))
        weapon = data.get("equipped_weapon")
        armor = data.get("equipped_armor")
        if weapon in inv.items:
            inv.equipped_weapon = weapon
        if armor in inv.items:
            inv.equipped_armor = armor
        return inv
