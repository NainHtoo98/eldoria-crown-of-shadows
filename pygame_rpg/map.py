from __future__ import annotations
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple
import pygame

TILE_SIZE = 48
SOLID_TILES = {"T", "~", "#", "H", "D"}


@dataclass
class Portal:
    tile_x: int
    tile_y: int
    target_map: str
    spawn_x: int
    spawn_y: int
    label: str


@dataclass
class Shrine:
    tile_x: int
    tile_y: int
    label: str = "Healing Shrine"


MAP_LAYOUTS: Dict[str, dict] = {
    "village": {
        "name": "Willowbrook Village",
        "grid": [
            "TTTTTTTTTTTTTTTTTTTTTT",
            "T....HHHH..HHHH......T",
            "T....H..H..H..H......T",
            "T....HDHH..HHDH......T",
            "T..:::::::..:::::..S.T",
            "T..:................TT",
            "T..:....~~~~~~~~~....T",
            "T..:::::=.......=::::P",
            "T.......~~~~~~~~~....T",
            "T....................T",
            "T..HHHH......TTTT....T",
            "T..H..H......T..T....T",
            "T..HDHH..............T",
            "T....................T",
            "TTTTTTTTTTTTTTTTTTTTTT",
        ],
        "portals": [
            Portal(21, 7, "woods", 2, 7, "To Whispering Woods"),
        ],
        "shrines": [Shrine(19, 4)],
    },
    "woods": {
        "name": "Whispering Woods",
        "grid": [
            "TTTTTTTTTTTTTTTTTTTTTT",
            "T..T.......TT........T",
            "T......TT......TT....T",
            "T..~~~...............T",
            "T..~~~...TTTT........T",
            "T............T.......T",
            "T....................T",
            "P:::::......::::::...P",
            "T....................T",
            "T.....TT.........TT..T",
            "T.............~~~....T",
            "T....TTTT.....~~~....T",
            "T....................T",
            "T........TT..........T",
            "TTTTTTTTTTTTTTTTTTTTTT",
        ],
        "portals": [
            Portal(0, 7, "village", 19, 7, "To Willowbrook Village"),
            Portal(21, 7, "ruins", 2, 7, "To Obsidian Ruin"),
        ],
        "shrines": [],
    },
    "ruins": {
        "name": "Obsidian Ruin",
        "grid": [
            "######################",
            "#FFFF#FFFFFFFFFF#FFFF#",
            "#FFFF#FFFFFFFFFF#FFFF#",
            "#FFFFFFFFFFFFFFFFFFFF#",
            "#FF##FFFFFFFFFFFF##FF#",
            "#FFFFFFFFFFFFFFFFFFFF#",
            "#FFFFFFFFFFSFFFFFFFFF#",
            "P::::FFFFFFFFFFFFFFFF#",
            "#FFFFFFFFFFFFFFFFFFFF#",
            "#FF##FFFFFFFFFFFF##FF#",
            "#FFFFFFFFFFFFFFFFFFFF#",
            "#FFFF#FFFFFFFFFF#FFFF#",
            "#FFFF#FFFFFFFFFF#FFFF#",
            "#FFFFFFFFFFFFFFFFFFFF#",
            "######################",
        ],
        "portals": [
            Portal(0, 7, "woods", 19, 7, "To Whispering Woods"),
        ],
        "shrines": [Shrine(11, 6, "Sanctuary Shrine")],
    },
}


def build_tile_surfaces() -> Dict[str, pygame.Surface]:
    tiles: Dict[str, pygame.Surface] = {}

    def make_surf(base_color: Tuple[int, int, int]) -> pygame.Surface:
        s = pygame.Surface((TILE_SIZE, TILE_SIZE))
        s.fill(base_color)
        return s

    # Grass '.'
    grass = make_surf((62, 118, 66))
    for x, y in [(8, 10), (28, 18), (16, 36), (38, 34)]:
        pygame.draw.rect(grass, (78, 138, 76), (x, y, 4, 4))
    tiles["."] = grass

    # Dirt path ':'
    path = make_surf((148, 116, 82))
    for x, y in [(6, 12), (24, 8), (34, 28), (14, 34)]:
        pygame.draw.rect(path, (128, 98, 68), (x, y, 5, 4))
    tiles[":"] = path

    # Bridge '='
    bridge = make_surf((118, 82, 48))
    for y in range(0, TILE_SIZE, 12):
        pygame.draw.line(bridge, (84, 56, 32), (0, y), (TILE_SIZE, y), 2)
    pygame.draw.rect(bridge, (92, 62, 36), (0, 0, TILE_SIZE, 4))
    pygame.draw.rect(bridge, (92, 62, 36), (0, TILE_SIZE - 4, TILE_SIZE, 4))
    tiles["="] = bridge

    # Water '~'
    water = make_surf((38, 98, 152))
    pygame.draw.arc(water, (96, 165, 224), (6, 10, 18, 8), 0, 3.14, 2)
    pygame.draw.arc(water, (96, 165, 224), (22, 28, 18, 8), 0, 3.14, 2)
    tiles["~"] = water

    # Tree 'T'
    tree = make_surf((62, 118, 66))
    pygame.draw.rect(tree, (92, 60, 38), (18, 28, 12, 18))
    pygame.draw.circle(tree, (32, 76, 42), (24, 22), 18)
    pygame.draw.circle(tree, (44, 98, 52), (22, 18), 14)
    tiles["T"] = tree

    # House Wall 'H'
    house = make_surf((168, 152, 128))
    pygame.draw.rect(house, (124, 62, 52), (0, 0, TILE_SIZE, 18))
    pygame.draw.rect(house, (96, 84, 70), (0, 18, TILE_SIZE, TILE_SIZE - 18), 2)
    tiles["H"] = house

    # House Door 'D'
    door = make_surf((168, 152, 128))
    pygame.draw.rect(door, (96, 58, 36), (14, 14, 20, 34))
    pygame.draw.circle(door, (230, 190, 80), (29, 32), 2)
    tiles["D"] = door

    # Stone Floor 'F'
    floor = make_surf((58, 62, 76))
    pygame.draw.rect(floor, (46, 50, 62), (0, 0, TILE_SIZE, TILE_SIZE), 2)
    pygame.draw.line(floor, (46, 50, 62), (24, 0), (24, 24), 1)
    pygame.draw.line(floor, (46, 50, 62), (0, 24), (48, 24), 1)
    tiles["F"] = floor

    # Stone Wall '#'
    wall = make_surf((34, 38, 48))
    pygame.draw.rect(wall, (74, 80, 96), (2, 2, TILE_SIZE - 4, 20))
    pygame.draw.rect(wall, (22, 24, 32), (0, 0, TILE_SIZE, TILE_SIZE), 2)
    tiles["#"] = wall

    # Shrine 'S'
    shrine = make_surf((62, 118, 66))
    pygame.draw.rect(shrine, (186, 196, 212), (10, 14, 28, 26), border_radius=4)
    pygame.draw.circle(shrine, (56, 212, 168), (24, 22), 7)
    tiles["S"] = shrine

    # Portal 'P'
    portal = make_surf((48, 42, 72))
    pygame.draw.circle(portal, (130, 96, 226), (24, 24), 16)
    pygame.draw.circle(portal, (206, 184, 255), (24, 24), 8)
    tiles["P"] = portal

    return tiles


class GameMap:
    def __init__(self, map_id: str) -> None:
        self.map_id = map_id
        data = MAP_LAYOUTS[map_id]
        self.name: str = data["name"]
        self.grid: List[str] = data["grid"]
        self.rows: int = len(self.grid)
        self.cols: int = len(self.grid[0])
        self.width: int = self.cols * TILE_SIZE
        self.height: int = self.rows * TILE_SIZE
        self.portals: List[Portal] = data["portals"]
        self.shrines: List[Shrine] = data["shrines"]
        self.tile_surfaces = build_tile_surfaces()

    def tile_at(self, tx: int, ty: int) -> str:
        if 0 <= ty < self.rows and 0 <= tx < self.cols:
            return self.grid[ty][tx]
        return "#"

    def is_blocked(self, rect: pygame.Rect) -> bool:
        left = rect.left // TILE_SIZE
        right = (rect.right - 1) // TILE_SIZE
        top = rect.top // TILE_SIZE
        bottom = (rect.bottom - 1) // TILE_SIZE

        for ty in range(top, bottom + 1):
            for tx in range(left, right + 1):
                if self.tile_at(tx, ty) in SOLID_TILES:
                    return True
        return False

    def get_portal_at(self, rect: pygame.Rect) -> Optional[Portal]:
        cx = rect.centerx // TILE_SIZE
        cy = rect.centery // TILE_SIZE
        for portal in self.portals:
            if abs(portal.tile_x - cx) <= 0 and abs(portal.tile_y - cy) <= 0:
                return portal
        return None

    def get_nearby_shrine(self, rect: pygame.Rect) -> Optional[Shrine]:
        for shrine in self.shrines:
            sx = shrine.tile_x * TILE_SIZE + TILE_SIZE // 2
            sy = shrine.tile_y * TILE_SIZE + TILE_SIZE // 2
            if ((rect.centerx - sx) ** 2 + (rect.centery - sy) ** 2) ** 0.5 <= TILE_SIZE * 1.4:
                return shrine
        return None

    def draw(self, surface: pygame.Surface, cam_x: int, cam_y: int) -> None:
        for ty, row in enumerate(self.grid):
            for tx, ch in enumerate(row):
                tile_img = self.tile_surfaces.get(ch, self.tile_surfaces["."])
                surface.blit(tile_img, (tx * TILE_SIZE - cam_x, ty * TILE_SIZE - cam_y))
