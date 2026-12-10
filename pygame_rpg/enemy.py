from __future__ import annotations
from typing import Dict, List, Optional
import pygame
from map import TILE_SIZE


def create_enemy_sprites() -> Dict[str, pygame.Surface]:
    sprites: Dict[str, pygame.Surface] = {}

    # Slime
    slime = pygame.Surface((34, 34), pygame.SRCALPHA)
    pygame.draw.ellipse(slime, (0, 0, 0, 80), (4, 26, 26, 6))
    pygame.draw.ellipse(slime, (64, 196, 112), (4, 10, 26, 20))
    pygame.draw.ellipse(slime, (116, 234, 152), (8, 12, 14, 10))
    pygame.draw.circle(slime, (20, 30, 30), (12, 19), 2)
    pygame.draw.circle(slime, (20, 30, 30), (22, 19), 2)
    sprites["slime"] = slime

    # Timber Wolf
    wolf = pygame.Surface((38, 38), pygame.SRCALPHA)
    pygame.draw.ellipse(wolf, (0, 0, 0, 80), (4, 28, 30, 6))
    pygame.draw.rect(wolf, (118, 124, 138), (6, 15, 24, 14), border_radius=6)
    pygame.draw.circle(wolf, (142, 148, 162), (28, 16), 8)
    pygame.draw.polygon(wolf, (94, 98, 112), [(23, 10), (26, 3), (29, 10)])
    pygame.draw.circle(wolf, (240, 86, 72), (30, 15), 2)
    sprites["wolf"] = wolf

    # Ruin Knight
    knight = pygame.Surface((40, 40), pygame.SRCALPHA)
    pygame.draw.ellipse(knight, (0, 0, 0, 90), (6, 32, 28, 6))
    pygame.draw.rect(knight, (86, 92, 112), (10, 14, 20, 18), border_radius=4)
    pygame.draw.rect(knight, (124, 132, 154), (12, 5, 16, 12), border_radius=3)
    pygame.draw.rect(knight, (235, 76, 76), (15, 10, 10, 3))
    sprites["knight"] = knight

    # Shadow Warden Boss
    boss = pygame.Surface((52, 52), pygame.SRCALPHA)
    pygame.draw.ellipse(boss, (0, 0, 0, 110), (6, 42, 40, 8))
    pygame.draw.rect(boss, (58, 34, 88), (10, 16, 32, 26), border_radius=6)
    pygame.draw.circle(boss, (84, 48, 124), (26, 14), 11)
    pygame.draw.polygon(boss, (245, 186, 62), [(16, 6), (20, 0), (26, 5), (32, 0), (36, 6)])
    pygame.draw.circle(boss, (255, 82, 108), (22, 14), 2)
    pygame.draw.circle(boss, (255, 82, 108), (30, 14), 2)
    sprites["boss"] = boss

    return sprites


ENEMY_SPRITES: Optional[Dict[str, pygame.Surface]] = None


def get_enemy_sprite(kind: str) -> pygame.Surface:
    global ENEMY_SPRITES
    if ENEMY_SPRITES is None:
        ENEMY_SPRITES = create_enemy_sprites()
    return ENEMY_SPRITES[kind]


class Enemy:
    def __init__(
        self,
        enemy_id: str,
        name: str,
        kind: str,
        map_id: str,
        tile_x: int,
        tile_y: int,
        max_hp: int,
        damage: int,
        speed: float,
        aggro_range: float,
        xp_reward: int,
        gold_reward: int,
        drop_item: Optional[str] = None,
        is_boss: bool = False,
    ) -> None:
        self.enemy_id = enemy_id
        self.name = name
        self.kind = kind
        self.map_id = map_id
        self.spawn_x = float(tile_x * TILE_SIZE + 8)
        self.spawn_y = float(tile_y * TILE_SIZE + 8)
        self.x = self.spawn_x
        self.y = self.spawn_y
        self.size = 44 if is_boss else 30

        self.max_hp = max_hp
        self.hp = max_hp
        self.damage = damage
        self.speed = speed
        self.aggro_range = aggro_range
        self.xp_reward = xp_reward
        self.gold_reward = gold_reward
        self.drop_item = drop_item
        self.is_boss = is_boss

        self.alive = True
        self.attack_cooldown = 0.0
        self.hit_flash = 0.0
        self.respawn_timer = 0.0
        self.knockback_vx = 0.0
        self.knockback_vy = 0.0

    @property
    def rect(self) -> pygame.Rect:
        return pygame.Rect(int(self.x), int(self.y), self.size, self.size)

    def take_damage(self, amount: int, source_x: float, source_y: float) -> bool:
        if not self.alive:
            return False
        self.hp = max(0, self.hp - amount)
        self.hit_flash = 0.16

        dx = self.rect.centerx - source_x
        dy = self.rect.centery - source_y
        dist = max(1.0, (dx * dx + dy * dy) ** 0.5)
        self.knockback_vx = (dx / dist) * 240.0
        self.knockback_vy = (dy / dist) * 240.0

        if self.hp <= 0:
            self.alive = False
            if not self.is_boss:
                self.respawn_timer = 14.0
            return True
        return False

    def update(self, dt: float, player, game_map) -> int:
        if not self.alive:
            if not self.is_boss and self.respawn_timer > 0:
                self.respawn_timer -= dt
                if self.respawn_timer <= 0:
                    self.x = self.spawn_x
                    self.y = self.spawn_y
                    self.hp = self.max_hp
                    self.alive = True
            return 0

        if self.attack_cooldown > 0:
            self.attack_cooldown = max(0.0, self.attack_cooldown - dt)
        if self.hit_flash > 0:
            self.hit_flash = max(0.0, self.hit_flash - dt)

        # Apply knockback decay
        if abs(self.knockback_vx) > 4 or abs(self.knockback_vy) > 4:
            self._move_axis(self.knockback_vx * dt, self.knockback_vy * dt, game_map)
            self.knockback_vx *= 0.82
            self.knockback_vy *= 0.82

        # Chase player AI
        px, py = player.rect.center
        ex, ey = self.rect.center
        dx = px - ex
        dy = py - ey
        dist = (dx * dx + dy * dy) ** 0.5

        if dist <= self.aggro_range and dist > 4:
            vx = (dx / dist) * self.speed * dt
            vy = (dy / dist) * self.speed * dt
            self._move_axis(vx, vy, game_map)

        # Attack player if overlapping or adjacent
        if self.rect.colliderect(player.rect) and self.attack_cooldown <= 0:
            dealt = player.take_damage(self.damage)
            self.attack_cooldown = 0.95
            return dealt
        return 0

    def _move_axis(self, dx: float, dy: float, game_map) -> None:
        nx = self.x + dx
        if not game_map.is_blocked(pygame.Rect(int(nx), int(self.y), self.size, self.size)):
            self.x = nx
        ny = self.y + dy
        if not game_map.is_blocked(pygame.Rect(int(self.x), int(ny), self.size, self.size)):
            self.y = ny

    def draw(self, surface: pygame.Surface, cam_x: int, cam_y: int) -> None:
        if not self.alive:
            return
        sprite = get_enemy_sprite(self.kind)
        draw_x = int(self.x - 4 - cam_x)
        draw_y = int(self.y - 4 - cam_y)
        surface.blit(sprite, (draw_x, draw_y))

        # Health bar above enemy
        bar_w = self.size + 6
        bar_x = int(self.x - 3 - cam_x)
        bar_y = int(self.y - 10 - cam_y)
        pygame.draw.rect(surface, (28, 30, 40), (bar_x, bar_y, bar_w, 5))
        ratio = max(0.0, self.hp / self.max_hp)
        fill_color = (239, 68, 68) if not self.is_boss else (245, 158, 11)
        pygame.draw.rect(surface, fill_color, (bar_x, bar_y, int(bar_w * ratio), 5))


def create_world_enemies(defeated_bosses: List[str]) -> Dict[str, List[Enemy]]:
    woods_enemies = [
        Enemy("slime_1", "Meadow Slime", "slime", "woods", 6, 4, 34, 8, 78, 220, 28, 14, "slime_gel"),
        Enemy("slime_2", "Meadow Slime", "slime", "woods", 8, 9, 34, 8, 78, 220, 28, 14, "slime_gel"),
        Enemy("slime_3", "Meadow Slime", "slime", "woods", 12, 3, 34, 8, 78, 220, 28, 14, "slime_gel"),
        Enemy("wolf_1", "Timber Wolf", "wolf", "woods", 15, 6, 56, 13, 128, 260, 48, 24, "wolf_fang"),
        Enemy("wolf_2", "Timber Wolf", "wolf", "woods", 17, 11, 56, 13, 128, 260, 48, 24, "wolf_fang"),
    ]

    ruins_enemies = [
        Enemy("knight_1", "Ruin Knight", "knight", "ruins", 8, 4, 88, 18, 102, 260, 75, 38, "potion"),
        Enemy("knight_2", "Ruin Knight", "knight", "ruins", 8, 10, 88, 18, 102, 260, 75, 38, "potion"),
    ]
    if "boss_warden" not in defeated_bosses:
        ruins_enemies.append(
            Enemy(
                "boss_warden",
                "Shadow Warden",
                "boss",
                "ruins",
                16,
                7,
                190,
                25,
                118,
                320,
                220,
                160,
                "shadow_crest",
                is_boss=True,
            )
        )

    return {
        "village": [],
        "woods": woods_enemies,
        "ruins": ruins_enemies,
    }
