from __future__ import annotations
from typing import Dict, List
import pygame
from inventory import Inventory
from map import TILE_SIZE


def create_player_sprites() -> Dict[str, List[pygame.Surface]]:
    """Generates directional pixel-art sprites for the player character."""
    directions = ["down", "up", "left", "right"]
    sprites: Dict[str, List[pygame.Surface]] = {}

    for d in directions:
        frames: List[pygame.Surface] = []
        for step in range(3):
            surf = pygame.Surface((40, 40), pygame.SRCALPHA)
            leg_offset = 0 if step == 1 else (3 if step == 0 else -3)

            # Shadow
            pygame.draw.ellipse(surf, (0, 0, 0, 90), (8, 32, 24, 6))
            # Cloak / Tunic
            pygame.draw.rect(surf, (44, 128, 92), (11, 16, 18, 14), border_radius=4)
            # Belt
            pygame.draw.rect(surf, (132, 86, 44), (11, 24, 18, 3))
            # Boots
            pygame.draw.rect(surf, (68, 46, 32), (12, 29 + max(0, leg_offset), 6, 6))
            pygame.draw.rect(surf, (68, 46, 32), (22, 29 + max(0, -leg_offset), 6, 6))
            # Head
            pygame.draw.circle(surf, (238, 198, 162), (20, 12), 8)
            # Hair / Hood
            pygame.draw.arc(surf, (76, 48, 34), (11, 3, 18, 14), 0, 3.14, 4)

            # Eyes indicating facing
            if d == "down":
                pygame.draw.rect(surf, (30, 30, 40), (16, 12, 2, 3))
                pygame.draw.rect(surf, (30, 30, 40), (22, 12, 2, 3))
            elif d == "left":
                pygame.draw.rect(surf, (30, 30, 40), (14, 12, 2, 3))
            elif d == "right":
                pygame.draw.rect(surf, (30, 30, 40), (24, 12, 2, 3))

            frames.append(surf)
        sprites[d] = frames
    return sprites


class Player:
    def __init__(self, x: float, y: float) -> None:
        self.x: float = x
        self.y: float = y
        self.width: int = 28
        self.height: int = 28
        self.speed: float = 210.0

        self.level: int = 1
        self.xp: int = 0
        self.xp_to_next: int = 100
        self.max_hp: int = 100
        self.hp: int = 100
        self.base_attack: int = 14
        self.base_defense: int = 2

        self.facing: str = "down"
        self.anim_timer: float = 0.0
        self.anim_frame: int = 1
        self.attack_timer: float = 0.0
        self.attack_cooldown: float = 0.0
        self.invuln_timer: float = 0.0

        self.inventory: Inventory = Inventory(gold=60)
        self.inventory.add_item("potion", 2)
        self.sprites = create_player_sprites()

    @property
    def rect(self) -> pygame.Rect:
        return pygame.Rect(int(self.x), int(self.y), self.width, self.height)

    @property
    def total_attack(self) -> int:
        return self.base_attack + self.inventory.get_attack_bonus()

    @property
    def total_defense(self) -> int:
        return self.base_defense + self.inventory.get_defense_bonus()

    def update(self, dt: float, keys, game_map) -> None:
        if self.attack_timer > 0:
            self.attack_timer = max(0.0, self.attack_timer - dt)
        if self.attack_cooldown > 0:
            self.attack_cooldown = max(0.0, self.attack_cooldown - dt)
        if self.invuln_timer > 0:
            self.invuln_timer = max(0.0, self.invuln_timer - dt)

        dx = 0.0
        dy = 0.0
        if keys[pygame.K_w]:
            dy -= 1.0
        if keys[pygame.K_s]:
            dy += 1.0
        if keys[pygame.K_a]:
            dx -= 1.0
        if keys[pygame.K_d]:
            dx += 1.0

        if dx != 0 or dy != 0:
            length = (dx * dx + dy * dy) ** 0.5
            dx /= length
            dy /= length

            if abs(dx) >= abs(dy):
                self.facing = "right" if dx > 0 else "left"
            else:
                self.facing = "down" if dy > 0 else "up"

            # Axis-separated movement for smooth wall sliding
            new_x = self.x + dx * self.speed * dt
            test_rect = pygame.Rect(int(new_x), int(self.y), self.width, self.height)
            if not game_map.is_blocked(test_rect):
                self.x = new_x

            new_y = self.y + dy * self.speed * dt
            test_rect = pygame.Rect(int(self.x), int(new_y), self.width, self.height)
            if not game_map.is_blocked(test_rect):
                self.y = new_y

            self.anim_timer += dt
            if self.anim_timer >= 0.14:
                self.anim_timer = 0.0
                self.anim_frame = (self.anim_frame + 1) % 3
        else:
            self.anim_frame = 1

    def get_attack_hitbox(self) -> pygame.Rect:
        r = self.rect
        reach = 36
        if self.facing == "up":
            return pygame.Rect(r.centerx - 20, r.top - reach, 40, reach)
        if self.facing == "down":
            return pygame.Rect(r.centerx - 20, r.bottom, 40, reach)
        if self.facing == "left":
            return pygame.Rect(r.left - reach, r.centery - 20, reach, 40)
        return pygame.Rect(r.right, r.centery - 20, reach, 40)

    def trigger_attack(self) -> Optional[pygame.Rect]:
        if self.attack_cooldown > 0:
            return None
        self.attack_timer = 0.18
        self.attack_cooldown = 0.34
        return self.get_attack_hitbox()

    def take_damage(self, raw_damage: int) -> int:
        if self.invuln_timer > 0:
            return 0
        mitigated = max(1, raw_damage - self.total_defense)
        self.hp = max(0, self.hp - mitigated)
        self.invuln_timer = 0.65
        return mitigated

    def heal(self, amount: int) -> int:
        before = self.hp
        self.hp = min(self.max_hp, self.hp + amount)
        return self.hp - before

    def gain_xp(self, amount: int) -> bool:
        self.xp += amount
        leveled_up = False
        while self.xp >= self.xp_to_next:
            self.xp -= self.xp_to_next
            self.level += 1
            self.xp_to_next = int(self.xp_to_next * 1.4)
            self.max_hp += 20
            self.hp = self.max_hp
            self.base_attack += 4
            self.base_defense += 1
            leveled_up = True
        return leveled_up

    def set_tile_pos(self, tx: int, ty: int) -> None:
        self.x = tx * TILE_SIZE + (TILE_SIZE - self.width) / 2
        self.y = ty * TILE_SIZE + (TILE_SIZE - self.height) / 2

    def draw(self, surface: pygame.Surface, cam_x: int, cam_y: int) -> None:
        sprite = self.sprites[self.facing][self.anim_frame]
        draw_x = int(self.x - 6 - cam_x)
        draw_y = int(self.y - 10 - cam_y)

        if self.invuln_timer > 0 and int(self.invuln_timer * 16) % 2 == 0:
            temp = sprite.copy()
            temp.set_alpha(120)
            surface.blit(temp, (draw_x, draw_y))
        else:
            surface.blit(sprite, (draw_x, draw_y))

        if self.attack_timer > 0:
            hitbox = self.get_attack_hitbox()
            slash_rect = hitbox.move(-cam_x, -cam_y)
            pygame.draw.rect(surface, (255, 224, 120), slash_rect, 3, border_radius=8)

    def to_dict(self) -> dict:
        return {
            "x": self.x,
            "y": self.y,
            "level": self.level,
            "xp": self.xp,
            "xp_to_next": self.xp_to_next,
            "max_hp": self.max_hp,
            "hp": self.hp,
            "base_attack": self.base_attack,
            "base_defense": self.base_defense,
            "facing": self.facing,
            "inventory": self.inventory.to_dict(),
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Player":
        p = cls(float(data.get("x", 192)), float(data.get("y", 240)))
        p.level = int(data.get("level", 1))
        p.xp = int(data.get("xp", 0))
        p.xp_to_next = int(data.get("xp_to_next", 100))
        p.max_hp = int(data.get("max_hp", 100))
        p.hp = int(data.get("hp", p.max_hp))
        p.base_attack = int(data.get("base_attack", 14))
        p.base_defense = int(data.get("base_defense", 2))
        p.facing = data.get("facing", "down")
        p.inventory = Inventory.from_dict(data.get("inventory", {}))
        return p
