from __future__ import annotations
from typing import Dict, List, Optional
import pygame
from map import TILE_SIZE


def create_npc_sprite(robe_color: tuple[int, int, int]) -> pygame.Surface:
    surf = pygame.Surface((40, 40), pygame.SRCALPHA)
    pygame.draw.ellipse(surf, (0, 0, 0, 90), (8, 32, 24, 6))
    pygame.draw.rect(surf, robe_color, (10, 15, 20, 18), border_radius=5)
    pygame.draw.circle(surf, (238, 198, 162), (20, 11), 8)
    pygame.draw.rect(surf, (30, 30, 40), (16, 11, 2, 3))
    pygame.draw.rect(surf, (30, 30, 40), (22, 11, 2, 3))
    return surf


class NPC:
    def __init__(
        self,
        npc_id: str,
        name: str,
        role: str,  # "quest" | "shop" | "guide"
        map_id: str,
        tile_x: int,
        tile_y: int,
        robe_color: tuple[int, int, int],
        dialogues: List[str],
        quest_id: Optional[str] = None,
        shop_items: Optional[List[str]] = None,
    ) -> None:
        self.npc_id = npc_id
        self.name = name
        self.role = role
        self.map_id = map_id
        self.x = tile_x * TILE_SIZE + 4
        self.y = tile_y * TILE_SIZE + 4
        self.dialogues = dialogues
        self.quest_id = quest_id
        self.shop_items = shop_items or []
        self.sprite = create_npc_sprite(robe_color)

    @property
    def rect(self) -> pygame.Rect:
        return pygame.Rect(self.x + 6, self.y + 6, 28, 28)

    def draw(self, surface: pygame.Surface, cam_x: int, cam_y: int, font: pygame.font.Font) -> None:
        dx = self.x - cam_x
        dy = self.y - cam_y
        surface.blit(self.sprite, (dx, dy))
        label = font.render(self.name, True, (240, 244, 248))
        surface.blit(label, (dx + 20 - label.get_width() // 2, dy - 16))


def create_npcs() -> Dict[str, List[NPC]]:
    return {
        "village": [
            NPC(
                npc_id="elder_rowan",
                name="Elder Rowan",
                role="quest",
                map_id="village",
                tile_x=6,
                tile_y=4,
                robe_color=(116, 78, 168),
                dialogues=[
                    "Welcome back, ranger. Meadow Slimes have overrun Whispering Woods.",
                    "Head east across the bridge to clear them out, and return to me!",
                ],
                quest_id="slime_pest",
            ),
            NPC(
                npc_id="merchant_lyra",
                name="Merchant Lyra",
                role="shop",
                map_id="village",
                tile_x=13,
                tile_y=4,
                robe_color=(186, 128, 48),
                dialogues=[
                    "Stock up before crossing the east bridge!",
                    "I buy monster drops and sell blades, armor, and potions.",
                ],
                shop_items=["potion", "elixir", "iron_sword", "ranger_blade", "leather_tunic", "chainmail"],
            ),
        ],
        "woods": [
            NPC(
                npc_id="scout_kael",
                name="Scout Kael",
                role="quest",
                map_id="woods",
                tile_x=4,
                tile_y=6,
                robe_color=(52, 114, 146),
                dialogues=[
                    "Careful ahead—Timber Wolves roam the eastern clearing.",
                    "Thin their pack and push into Obsidian Ruin to face the Shadow Warden.",
                ],
                quest_id="wolf_pack",
            ),
        ],
        "ruins": [
            NPC(
                npc_id="chronicler_vey",
                name="Chronicler Vey",
                role="quest",
                map_id="ruins",
                tile_x=3,
                tile_y=6,
                robe_color=(152, 62, 74),
                dialogues=[
                    "The Shadow Warden guards the inner sanctum to the east.",
                    "Defeat the Warden and claim the Sunfire Runeblade!",
                ],
                quest_id="shadow_warden",
            ),
        ],
    }
