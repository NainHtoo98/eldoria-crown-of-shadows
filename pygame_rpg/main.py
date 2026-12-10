from __future__ import annotations
import math
import os
import struct
import sys
import wave
from typing import Dict, List, Optional

import pygame

from enemy import Enemy, create_world_enemies
from inventory import ITEM_CATALOG
from map import GameMap, TILE_SIZE
from npc import NPC, create_npcs
from player import Player
from quest import QuestManager
from save_system import has_save, load_game, save_game

SCREEN_W = 960
SCREEN_H = 640
FPS = 60


class SoundManager:
    """Synthesizes clean WAV sound effects & chiptune BGM on first launch."""

    def __init__(self, asset_dir: str = "assets/sounds") -> None:
        self.asset_dir = asset_dir
        self.muted = False
        self.sounds: Dict[str, pygame.mixer.Sound] = {}
        self.bgm_loaded = False

        try:
            pygame.mixer.init(frequency=22050, size=-16, channels=1, buffer=512)
            os.makedirs(self.asset_dir, exist_ok=True)
            self._ensure_assets()
            for name in ["slash", "hit", "pickup", "levelup", "coin", "talk"]:
                path = os.path.join(self.asset_dir, f"{name}.wav")
                if os.path.exists(path):
                    snd = pygame.mixer.Sound(path)
                    snd.set_volume(0.35)
                    self.sounds[name] = snd

            bgm_path = os.path.join(self.asset_dir, "bgm.wav")
            if os.path.exists(bgm_path):
                pygame.mixer.music.load(bgm_path)
                pygame.mixer.music.set_volume(0.18)
                pygame.mixer.music.play(-1)
                self.bgm_loaded = True
        except pygame.error:
            pass

    def _write_wav(self, filename: str, samples: List[int], sample_rate: int = 22050) -> None:
        path = os.path.join(self.asset_dir, filename)
        if os.path.exists(path):
            return
        with wave.open(path, "w") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            wf.writeframes(struct.pack(f"<{len(samples)}h", *samples))

    def _tone(self, freq: float, duration: float, wave_type: str = "sine", decay: float = 1.0) -> List[int]:
        sr = 22050
        n = int(sr * duration)
        out: List[int] = []
        for i in range(n):
            t = i / sr
            env = (1.0 - i / n) ** decay
            phase = 2.0 * math.pi * freq * t
            if wave_type == "square":
                val = 1.0 if math.sin(phase) >= 0 else -1.0
            elif wave_type == "triangle":
                val = 2.0 * abs(2.0 * (freq * t - math.floor(freq * t + 0.5))) - 1.0
            else:
                val = math.sin(phase)
            out.append(int(max(-1.0, min(1.0, val * env * 0.6)) * 32767))
        return out

    def _ensure_assets(self) -> None:
        self._write_wav("slash.wav", self._tone(520, 0.11, "triangle", 2.0))
        self._write_wav("hit.wav", self._tone(140, 0.14, "square", 1.8))
        self._write_wav("talk.wav", self._tone(660, 0.05, "sine", 1.5))
        self._write_wav("coin.wav", self._tone(880, 0.08, "sine", 1.2) + self._tone(1174, 0.12, "sine", 1.4))
        self._write_wav("pickup.wav", self._tone(587, 0.08, "triangle", 1.2) + self._tone(880, 0.12, "triangle", 1.3))
        self._write_wav(
            "levelup.wav",
            self._tone(523, 0.1, "triangle", 1.0)
            + self._tone(659, 0.1, "triangle", 1.0)
            + self._tone(784, 0.1, "triangle", 1.0)
            + self._tone(1046, 0.24, "triangle", 1.3),
        )
        # Gentle 8-bar RPG BGM loop
        melody = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23]
        bgm_samples: List[int] = []
        for note in melody:
            bgm_samples.extend(self._tone(note, 0.45, "triangle", 1.4))
        self._write_wav("bgm.wav", bgm_samples)

    def play(self, name: str) -> None:
        if not self.muted and name in self.sounds:
            self.sounds[name].play()

    def toggle_mute(self) -> None:
        self.muted = not self.muted
        if self.bgm_loaded:
            pygame.mixer.music.set_volume(0.0 if self.muted else 0.18)


class FloatingText:
    def __init__(self, text: str, x: float, y: float, color: tuple[int, int, int]) -> None:
        self.text = text
        self.x = x
        self.y = y
        self.color = color
        self.timer = 0.85

    def update(self, dt: float) -> bool:
        self.y -= 28 * dt
        self.timer -= dt
        return self.timer > 0


class Game:
    def __init__(self) -> None:
        pygame.init()
        pygame.display.set_caption("Eldoria: Crown of Shadows (Pygame RPG)")
        self.screen = pygame.display.set_mode((SCREEN_W, SCREEN_H))
        self.clock = pygame.time.Clock()

        self.font_sm = pygame.font.SysFont("consolas", 15)
        self.font_md = pygame.font.SysFont("consolas", 20, bold=True)
        self.font_lg = pygame.font.SysFont("georgia", 38, bold=True)

        self.sound = SoundManager()
        self.state = "TITLE"  # TITLE | PLAYING | DIALOGUE | SHOP | INVENTORY | QUESTS | GAME_OVER | VICTORY
        self.toast_text = ""
        self.toast_timer = 0.0
        self.floating_texts: List[FloatingText] = []

        self.active_npc: Optional[NPC] = None
        self.dialogue_index = 0
        self.shop_tab = "buy"  # "buy" | "sell"
        self.selected_idx = 0

        self.reset_new_game()

    def reset_new_game(self) -> None:
        self.maps: Dict[str, GameMap] = {
            mid: GameMap(mid) for mid in ["village", "woods", "ruins"]
        }
        self.current_map_id = "village"
        self.player = Player(4 * TILE_SIZE + 10, 4 * TILE_SIZE + 10)
        self.quest_manager = QuestManager()
        self.npcs = create_npcs()
        self.defeated_bosses: List[str] = []
        self.enemies = create_world_enemies(self.defeated_bosses)
        self.floating_texts.clear()

    def show_toast(self, msg: str, duration: float = 2.6) -> None:
        self.toast_text = msg
        self.toast_timer = duration

    def load_saved_game(self) -> None:
        data = load_game()
        if not data:
            self.show_toast("No save file found.")
            return
        self.reset_new_game()
        self.current_map_id = data.get("current_map_id", "village")
        self.defeated_bosses = list(data.get("defeated_bosses", []))
        self.player = Player.from_dict(data["player"])
        self.quest_manager = QuestManager.from_dict(data.get("quests", {}))
        self.enemies = create_world_enemies(self.defeated_bosses)
        self.state = "PLAYING"
        self.show_toast("Loaded saved game.")

    def interact(self) -> None:
        current_map = self.maps[self.current_map_id]

        # Portal check
        portal = current_map.get_portal_at(self.player.rect)
        if portal:
            self.current_map_id = portal.target_map
            self.player.set_tile_pos(portal.spawn_x, portal.spawn_y)
            self.sound.play("pickup")
            self.show_toast(f"Entered {self.maps[self.current_map_id].name}")
            return

        # Shrine check
        shrine = current_map.get_nearby_shrine(self.player.rect)
        if shrine:
            healed = self.player.heal(self.player.max_hp)
            self.sound.play("levelup")
            self.show_toast(f"{shrine.label}: Restored {healed} HP!" if healed > 0 else "HP already full.")
            return

        # NPC check
        for npc in self.npcs.get(self.current_map_id, []):
            dist = math.hypot(npc.rect.centerx - self.player.rect.centerx, npc.rect.centery - self.player.rect.centery)
            if dist <= 68:
                self.active_npc = npc
                self.dialogue_index = 0
                self.state = "DIALOGUE"
                self.sound.play("talk")
                return

    def handle_attack(self) -> None:
        hitbox = self.player.trigger_attack()
        if not hitbox:
            return
        self.sound.play("slash")
        for enemy in self.enemies.get(self.current_map_id, []):
            if enemy.alive and hitbox.colliderect(enemy.rect):
                killed = enemy.take_damage(self.player.total_attack, self.player.rect.centerx, self.player.rect.centery)
                self.sound.play("hit")
                self.floating_texts.append(FloatingText(f"-{self.player.total_attack}", enemy.rect.centerx, enemy.y, (252, 165, 165)))
                if killed:
                    self.player.inventory.gold += enemy.gold_reward
                    leveled = self.player.gain_xp(enemy.xp_reward)
                    if enemy.drop_item:
                        self.player.inventory.add_item(enemy.drop_item, 1)
                    self.sound.play("coin")
                    self.quest_manager.record_event("kill", enemy.kind, 1)
                    self.floating_texts.append(FloatingText(f"+{enemy.xp_reward} XP", enemy.rect.centerx, enemy.y - 16, (167, 243, 208)))
                    if leveled:
                        self.sound.play("levelup")
                        self.show_toast(f"Level Up! Reached Level {self.player.level}")
                    if enemy.is_boss:
                        self.defeated_bosses.append(enemy.enemy_id)
                        self.state = "VICTORY"

    def handle_events(self) -> bool:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return False
            if event.type != pygame.KEYDOWN:
                continue

            key = event.key
            if key == pygame.K_m:
                self.sound.toggle_mute()

            if self.state == "TITLE":
                if key in (pygame.K_RETURN, pygame.K_SPACE):
                    self.reset_new_game()
                    self.state = "PLAYING"
                elif key == pygame.K_l and has_save():
                    self.load_saved_game()
                continue

            if self.state in ("GAME_OVER", "VICTORY"):
                if key == pygame.K_r:
                    self.reset_new_game()
                    self.state = "PLAYING"
                elif key == pygame.K_l and has_save():
                    self.load_saved_game()
                continue

            if self.state == "DIALOGUE" and self.active_npc:
                if key in (pygame.K_e, pygame.K_SPACE, pygame.K_RETURN):
                    self.sound.play("talk")
                    if self.dialogue_index + 1 < len(self.active_npc.dialogues):
                        self.dialogue_index += 1
                    else:
                        if self.active_npc.role == "shop":
                            self.state = "SHOP"
                            self.selected_idx = 0
                            self.shop_tab = "buy"
                        else:
                            qid = self.active_npc.quest_id
                            if qid:
                                q = self.quest_manager.quests[qid]
                                if q.is_ready_to_turn_in():
                                    msg = self.quest_manager.turn_in_quest(qid, self.player)
                                    self.sound.play("levelup")
                                    if msg:
                                        self.show_toast(msg)
                                elif not q.accepted:
                                    self.quest_manager.accept_quest(qid)
                                    self.show_toast(f"Quest Accepted: {q.title}")
                            self.state = "PLAYING"
                elif key == pygame.K_ESCAPE:
                    self.state = "PLAYING"
                continue

            if self.state == "SHOP" and self.active_npc:
                items = self.active_npc.shop_items if self.shop_tab == "buy" else [i.id for i in self.player.inventory.list_items()]
                if key == pygame.K_ESCAPE:
                    self.state = "PLAYING"
                elif key in (pygame.K_TAB, pygame.K_LEFT, pygame.K_RIGHT):
                    self.shop_tab = "sell" if self.shop_tab == "buy" else "buy"
                    self.selected_idx = 0
                elif key in (pygame.K_UP, pygame.K_w) and items:
                    self.selected_idx = (self.selected_idx - 1) % len(items)
                elif key in (pygame.K_DOWN, pygame.K_s) and items:
                    self.selected_idx = (self.selected_idx + 1) % len(items)
                elif key in (pygame.K_RETURN, pygame.K_SPACE) and items:
                    item_id = items[self.selected_idx]
                    item = ITEM_CATALOG[item_id]
                    if self.shop_tab == "buy":
                        if self.player.inventory.gold >= item.price:
                            self.player.inventory.gold -= item.price
                            self.player.inventory.add_item(item_id, 1)
                            self.sound.play("coin")
                            self.show_toast(f"Bought {item.name} (-{item.price}g)")
                        else:
                            self.show_toast("Not enough gold!")
                    else:
                        sell_price = max(1, item.price // 2)
                        if self.player.inventory.remove_item(item_id, 1):
                            self.player.inventory.gold += sell_price
                            self.sound.play("coin")
                            self.show_toast(f"Sold {item.name} (+{sell_price}g)")
                            self.selected_idx = max(0, min(self.selected_idx, len(self.player.inventory.list_items()) - 1))
                continue

            if self.state == "INVENTORY":
                inv_items = self.player.inventory.list_items()
                if key in (pygame.K_ESCAPE, pygame.K_i):
                    self.state = "PLAYING"
                elif key in (pygame.K_UP, pygame.K_w) and inv_items:
                    self.selected_idx = (self.selected_idx - 1) % len(inv_items)
                elif key in (pygame.K_DOWN, pygame.K_s) and inv_items:
                    self.selected_idx = (self.selected_idx + 1) % len(inv_items)
                elif key in (pygame.K_RETURN, pygame.K_SPACE) and inv_items:
                    chosen = inv_items[self.selected_idx]
                    msg = self.player.inventory.use_or_equip(chosen.id, self.player)
                    self.sound.play("pickup")
                    self.show_toast(msg)
                    self.selected_idx = max(0, min(self.selected_idx, len(self.player.inventory.list_items()) - 1))
                continue

            if self.state == "QUESTS":
                if key in (pygame.K_ESCAPE, pygame.K_q):
                    self.state = "PLAYING"
                continue

            # PLAYING state
            if key == pygame.K_SPACE:
                self.handle_attack()
            elif key == pygame.K_e:
                self.interact()
            elif key == pygame.K_i:
                self.selected_idx = 0
                self.state = "INVENTORY"
            elif key == pygame.K_q:
                self.state = "QUESTS"
            elif key == pygame.K_F5:
                if save_game(self.player, self.quest_manager, self.current_map_id, self.defeated_bosses):
                    self.sound.play("pickup")
                    self.show_toast("Game saved to savegame.json")
            elif key == pygame.K_F9:
                self.load_saved_game()

        return True

    def update(self, dt: float) -> None:
        if self.toast_timer > 0:
            self.toast_timer = max(0.0, self.toast_timer - dt)
        self.floating_texts = [ft for ft in self.floating_texts if ft.update(dt)]

        if self.state != "PLAYING":
            return

        current_map = self.maps[self.current_map_id]
        keys = pygame.key.get_pressed()
        self.player.update(dt, keys, current_map)

        for enemy in self.enemies.get(self.current_map_id, []):
            dealt = enemy.update(dt, self.player, current_map)
            if dealt > 0:
                self.sound.play("hit")
                self.floating_texts.append(FloatingText(f"-{dealt}", self.player.rect.centerx, self.player.y, (248, 113, 113)))
                if self.player.hp <= 0:
                    self.state = "GAME_OVER"

    def draw(self) -> None:
        self.screen.fill((15, 23, 42))

        if self.state == "TITLE":
            title = self.font_lg.render("ELDORIA: CROWN OF SHADOWS", True, (245, 196, 81))
            sub = self.font_md.render("WASD Move | SPACE Attack | E Interact | I Inventory | Q Quests | F5/F9 Save/Load", True, (203, 213, 225))
            start_lbl = self.font_md.render("Press ENTER to Start New Adventure", True, (16, 185, 129))
            self.screen.blit(title, (SCREEN_W // 2 - title.get_width() // 2, 200))
            self.screen.blit(sub, (SCREEN_W // 2 - sub.get_width() // 2, 275))
            self.screen.blit(start_lbl, (SCREEN_W // 2 - start_lbl.get_width() // 2, 350))
            if has_save():
                load_lbl = self.font_md.render("Press L to Load Saved Game", True, (248, 250, 252))
                self.screen.blit(load_lbl, (SCREEN_W // 2 - load_lbl.get_width() // 2, 390))
            pygame.display.flip()
            return

        current_map = self.maps[self.current_map_id]
        cam_x = max(0, min(current_map.width - SCREEN_W, int(self.player.rect.centerx - SCREEN_W // 2)))
        cam_y = max(0, min(current_map.height - SCREEN_H, int(self.player.rect.centery - SCREEN_H // 2)))

        current_map.draw(self.screen, cam_x, cam_y)
        for npc in self.npcs.get(self.current_map_id, []):
            npc.draw(self.screen, cam_x, cam_y, self.font_sm)
        for enemy in self.enemies.get(self.current_map_id, []):
            enemy.draw(self.screen, cam_x, cam_y)
        self.player.draw(self.screen, cam_x, cam_y)

        for ft in self.floating_texts:
            txt = self.font_sm.render(ft.text, True, ft.color)
            self.screen.blit(txt, (int(ft.x - cam_x - txt.get_width() // 2), int(ft.y - cam_y)))

        self._draw_hud(current_map.name)

        if self.state == "DIALOGUE" and self.active_npc:
            self._draw_dialogue()
        elif self.state == "SHOP" and self.active_npc:
            self._draw_shop()
        elif self.state == "INVENTORY":
            self._draw_inventory()
        elif self.state == "QUESTS":
            self._draw_quests()
        elif self.state == "GAME_OVER":
            self._draw_end_overlay("YOU HAVE FALLEN", (239, 68, 68))
        elif self.state == "VICTORY":
            self._draw_end_overlay("VICTORY! SHADOW WARDEN DEFEATED", (245, 196, 81))

        pygame.display.flip()

    def _draw_hud(self, map_name: str) -> None:
        hud = pygame.Surface((SCREEN_W, 54), pygame.SRCALPHA)
        hud.fill((15, 23, 42, 220))
        self.screen.blit(hud, (0, 0))

        # HP Bar
        pygame.draw.rect(self.screen, (51, 65, 85), (16, 14, 180, 12), border_radius=4)
        hp_w = int(180 * (self.player.hp / self.player.max_hp))
        pygame.draw.rect(self.screen, (220, 38, 38), (16, 14, hp_w, 12), border_radius=4)
        hp_txt = self.font_sm.render(f"HP {self.player.hp}/{self.player.max_hp}", True, (248, 250, 252))
        self.screen.blit(hp_txt, (16, 30))

        # XP Bar
        pygame.draw.rect(self.screen, (51, 65, 85), (216, 14, 150, 12), border_radius=4)
        xp_w = int(150 * (self.player.xp / max(1, self.player.xp_to_next)))
        pygame.draw.rect(self.screen, (16, 185, 129), (216, 14, xp_w, 12), border_radius=4)
        lvl_txt = self.font_sm.render(f"LV {self.player.level} ({self.player.xp}/{self.player.xp_to_next} XP)", True, (248, 250, 252))
        self.screen.blit(lvl_txt, (216, 30))

        stats_txt = self.font_sm.render(
            f"ATK {self.player.total_attack}  DEF {self.player.total_defense}  GOLD {self.player.inventory.gold}g",
            True,
            (251, 191, 36),
        )
        self.screen.blit(stats_txt, (400, 18))

        loc_txt = self.font_sm.render(f"{map_name}  [I]Inv [Q]Quest [F5]Save", True, (203, 213, 225))
        self.screen.blit(loc_txt, (SCREEN_W - loc_txt.get_width() - 16, 18))

        if self.toast_timer > 0 and self.toast_text:
            toast = self.font_md.render(self.toast_text, True, (254, 240, 138))
            box = pygame.Rect(SCREEN_W // 2 - toast.get_width() // 2 - 16, 66, toast.get_width() + 32, 34)
            pygame.draw.rect(self.screen, (30, 41, 59), box, border_radius=6)
            pygame.draw.rect(self.screen, (245, 158, 11), box, 1, border_radius=6)
            self.screen.blit(toast, (box.x + 16, box.y + 6))

    def _draw_dialogue(self) -> None:
        box = pygame.Rect(80, SCREEN_H - 165, SCREEN_W - 160, 135)
        pygame.draw.rect(self.screen, (15, 23, 42), box, border_radius=8)
        pygame.draw.rect(self.screen, (245, 158, 11), box, 2, border_radius=8)
        speaker = self.font_md.render(self.active_npc.name, True, (251, 191, 36))
        line = self.font_sm.render(self.active_npc.dialogues[self.dialogue_index], True, (241, 245, 249))
        hint = self.font_sm.render("[E / Space] Continue   [Esc] Close", True, (148, 163, 184))
        self.screen.blit(speaker, (box.x + 24, box.y + 18))
        self.screen.blit(line, (box.x + 24, box.y + 56))
        self.screen.blit(hint, (box.x + 24, box.y + 98))

    def _draw_shop(self) -> None:
        box = pygame.Rect(140, 90, SCREEN_W - 280, SCREEN_H - 160)
        pygame.draw.rect(self.screen, (15, 23, 42), box, border_radius=8)
        pygame.draw.rect(self.screen, (245, 158, 11), box, 2, border_radius=8)
        header = self.font_md.render(f"{self.active_npc.name}'s Shop — Gold: {self.player.inventory.gold}g", True, (251, 191, 36))
        tab_lbl = self.font_sm.render(f"Mode: {self.shop_tab.upper()}  ([TAB] Switch Buy/Sell, [ENTER] Confirm, [ESC] Exit)", True, (148, 163, 184))
        self.screen.blit(header, (box.x + 24, box.y + 20))
        self.screen.blit(tab_lbl, (box.x + 24, box.y + 50))

        items = self.active_npc.shop_items if self.shop_tab == "buy" else [i.id for i in self.player.inventory.list_items()]
        for idx, item_id in enumerate(items[:10]):
            item = ITEM_CATALOG[item_id]
            price = item.price if self.shop_tab == "buy" else max(1, item.price // 2)
            qty_str = f" (x{self.player.inventory.count_item(item_id)})" if self.shop_tab == "sell" else ""
            color = (251, 191, 36) if idx == self.selected_idx else (226, 232, 240)
            prefix = "> " if idx == self.selected_idx else "  "
            row = self.font_sm.render(f"{prefix}{item.name}{qty_str} — {price}g  |  {item.description}", True, color)
            self.screen.blit(row, (box.x + 24, box.y + 92 + idx * 32))

    def _draw_inventory(self) -> None:
        box = pygame.Rect(140, 90, SCREEN_W - 280, SCREEN_H - 160)
        pygame.draw.rect(self.screen, (15, 23, 42), box, border_radius=8)
        pygame.draw.rect(self.screen, (56, 189, 248), box, 2, border_radius=8)
        header = self.font_md.render("Inventory  ([ENTER] Use/Equip, [ESC] Close)", True, (125, 211, 252))
        self.screen.blit(header, (box.x + 24, box.y + 20))

        inv_items = self.player.inventory.list_items()
        if not inv_items:
            empty = self.font_sm.render("Your backpack is empty.", True, (148, 163, 184))
            self.screen.blit(empty, (box.x + 24, box.y + 72))
            return
        for idx, item in enumerate(inv_items[:10]):
            eq = " [EQUIPPED]" if item.id in (self.player.inventory.equipped_weapon, self.player.inventory.equipped_armor) else ""
            color = (251, 191, 36) if idx == self.selected_idx else (226, 232, 240)
            prefix = "> " if idx == self.selected_idx else "  "
            row = self.font_sm.render(f"{prefix}{item.name} x{item.quantity}{eq} — {item.description}", True, color)
            self.screen.blit(row, (box.x + 24, box.y + 72 + idx * 32))

    def _draw_quests(self) -> None:
        box = pygame.Rect(140, 100, SCREEN_W - 280, SCREEN_H - 180)
        pygame.draw.rect(self.screen, (15, 23, 42), box, border_radius=8)
        pygame.draw.rect(self.screen, (16, 185, 129), box, 2, border_radius=8)
        header = self.font_md.render("Quest Log  ([ESC] Close)", True, (110, 231, 183))
        self.screen.blit(header, (box.x + 24, box.y + 20))

        for idx, q in enumerate(self.quest_manager.all_quests()):
            status = "Turned In" if q.turned_in else ("Ready to Turn In" if q.completed else ("Active" if q.accepted else "Not Started"))
            color = (110, 231, 183) if q.completed else (226, 232, 240)
            row1 = self.font_md.render(f"{q.title} [{q.progress_label()}] — {status}", True, color)
            row2 = self.font_sm.render(f"   {q.description} (Reward: {q.reward_xp} XP, {q.reward_gold}g)", True, (148, 163, 184))
            self.screen.blit(row1, (box.x + 24, box.y + 70 + idx * 78))
            self.screen.blit(row2, (box.x + 24, box.y + 98 + idx * 78))

    def _draw_end_overlay(self, title_str: str, color: tuple[int, int, int]) -> None:
        overlay = pygame.Surface((SCREEN_W, SCREEN_H), pygame.SRCALPHA)
        overlay.fill((15, 23, 42, 200))
        self.screen.blit(overlay, (0, 0))
        title = self.font_lg.render(title_str, True, color)
        hint = self.font_md.render("Press [R] to Restart or [L] to Load Save", True, (241, 245, 249))
        self.screen.blit(title, (SCREEN_W // 2 - title.get_width() // 2, 250))
        self.screen.blit(hint, (SCREEN_W // 2 - hint.get_width() // 2, 320))

    def run(self) -> None:
        running = True
        while running:
            dt = min(0.05, self.clock.tick(FPS) / 1000.0)
            running = self.handle_events()
            self.update(dt)
            self.draw()
        pygame.quit()
        sys.exit()


if __name__ == "__main__":
    Game().run()
