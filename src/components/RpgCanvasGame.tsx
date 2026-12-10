import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Backpack,
  Download,
  FolderOpen,
  RotateCcw,
  Save,
  ScrollText,
  Sword,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import { rpgAudio } from "../game/audio";
import {
  createDefaultQuests,
  createWorldEnemies,
  ITEM_CATALOG,
  MAPS,
  SOLID_TILES,
  TILE_SIZE,
  WORLD_NPCS,
} from "../game/data";
import {
  EnemyEntity,
  FacingDir,
  GameState,
  MapId,
  NpcDef,
  PlayerState,
  PortalDef,
  QuestDef,
  SavePayload,
} from "../game/types";

const CANVAS_W = 960;
const CANVAS_H = 576;
const STORAGE_KEY = "eldoria_rpg_save_v1";

interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  timer: number;
}

interface HudSnapshot {
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  xpToNext: number;
  atk: number;
  def: number;
  gold: number;
  mapName: string;
  mapId: MapId;
  activeQuestTitle: string;
  activeQuestProgress: string;
}

function makeInitialPlayer(): PlayerState {
  return {
    x: 4 * TILE_SIZE + 10,
    y: 4 * TILE_SIZE + 10,
    width: 28,
    height: 28,
    speed: 215,
    level: 1,
    xp: 0,
    xpToNext: 100,
    maxHp: 100,
    hp: 100,
    baseAttack: 14,
    baseDefense: 2,
    facing: "down",
    animTimer: 0,
    animFrame: 1,
    attackTimer: 0,
    attackCooldown: 0,
    invulnTimer: 0,
    gold: 60,
    items: { potion: 2 },
    equippedWeapon: null,
    equippedArmor: null,
  };
}

function getAttackBonus(p: PlayerState): number {
  if (!p.equippedWeapon || !p.items[p.equippedWeapon]) return 0;
  return ITEM_CATALOG[p.equippedWeapon]?.attackBonus ?? 0;
}

function getDefenseBonus(p: PlayerState): number {
  if (!p.equippedArmor || !p.items[p.equippedArmor]) return 0;
  return ITEM_CATALOG[p.equippedArmor]?.defenseBonus ?? 0;
}

function isRectBlocked(mapId: MapId, x: number, y: number, w: number, h: number): boolean {
  const grid = MAPS[mapId].grid;
  const rows = grid.length;
  const cols = grid[0].length;
  const left = Math.floor(x / TILE_SIZE);
  const right = Math.floor((x + w - 1) / TILE_SIZE);
  const top = Math.floor(y / TILE_SIZE);
  const bottom = Math.floor((y + h - 1) / TILE_SIZE);

  for (let ty = top; ty <= bottom; ty++) {
    for (let tx = left; tx <= right; tx++) {
      if (ty < 0 || ty >= rows || tx < 0 || tx >= cols) return true;
      if (SOLID_TILES.has(grid[ty][tx])) return true;
    }
  }
  return false;
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export const RpgCanvasGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [gameState, setGameState] = useState<GameState>("TITLE_MENU");
  const gameStateRef = useRef<GameState>("TITLE_MENU");

  const [muted, setMuted] = useState(false);
  const [hasSaveData, setHasSaveData] = useState(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<string>("");
  const toastTimerRef = useRef<number>(0);

  // Mutable live simulation state for 60fps loop
  const playerRef = useRef<PlayerState>(makeInitialPlayer());
  const mapIdRef = useRef<MapId>("village");
  const questsRef = useRef<Record<string, QuestDef>>(createDefaultQuests());
  const defeatedBossesRef = useRef<string[]>([]);
  const enemiesRef = useRef<Record<MapId, EnemyEntity[]>>(createWorldEnemies([]));
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const nextTextIdRef = useRef<number>(1);
  const keysRef = useRef<Record<string, boolean>>({});
  const waterPhaseRef = useRef<number>(0);

  // UI modal states synced from game refs
  const [hud, setHud] = useState<HudSnapshot>({
    hp: 100,
    maxHp: 100,
    level: 1,
    xp: 0,
    xpToNext: 100,
    atk: 14,
    def: 2,
    gold: 60,
    mapName: "Willowbrook Village",
    mapId: "village",
    activeQuestTitle: "Speak with Elder Rowan",
    activeQuestProgress: "Willowbrook Village",
  });

  const [activeNpc, setActiveNpc] = useState<NpcDef | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState<number>(0);
  const [shopTab, setShopTab] = useState<"buy" | "sell">("buy");
  const [, setUiTick] = useState(0);

  const updateGameState = useCallback((next: GameState) => {
    gameStateRef.current = next;
    setGameState(next);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    toastTimerRef.current = 2.8;
  }, []);

  const syncHud = useCallback(() => {
    const p = playerRef.current;
    const mapId = mapIdRef.current;
    const activeQ = Object.values(questsRef.current).find((q) => q.accepted && !q.turnedIn);
    setHud({
      hp: p.hp,
      maxHp: p.maxHp,
      level: p.level,
      xp: p.xp,
      xpToNext: p.xpToNext,
      atk: p.baseAttack + getAttackBonus(p),
      def: p.baseDefense + getDefenseBonus(p),
      gold: p.gold,
      mapName: MAPS[mapId].name,
      mapId,
      activeQuestTitle: activeQ ? activeQ.title : "Explore Eldoria",
      activeQuestProgress: activeQ
        ? activeQ.completed
          ? "Ready to turn in"
          : `${activeQ.currentCount}/${activeQ.requiredCount}`
        : "Talk to villagers",
    });
    setUiTick((t) => t + 1);
  }, []);

  const addFloatingText = useCallback((text: string, x: number, y: number, color: string) => {
    floatingTextsRef.current.push({
      id: nextTextIdRef.current++,
      text,
      x,
      y,
      color,
      timer: 0.9,
    });
  }, []);

  const resetWorld = useCallback(
    (startImmediately: boolean) => {
      playerRef.current = makeInitialPlayer();
      mapIdRef.current = "village";
      questsRef.current = createDefaultQuests();
      defeatedBossesRef.current = [];
      enemiesRef.current = createWorldEnemies([]);
      floatingTextsRef.current = [];
      setActiveNpc(null);
      setDialogueIdx(0);
      syncHud();
      if (startImmediately) {
        rpgAudio.startBgm();
        updateGameState("PLAYING");
        showToast("Welcome to Willowbrook Village! Talk to Elder Rowan [E].");
      } else {
        updateGameState("TITLE_MENU");
      }
    },
    [showToast, syncHud, updateGameState]
  );

  const buildSavePayload = useCallback((): SavePayload => {
    const p = playerRef.current;
    const questsOut: SavePayload["quests"] = {};
    for (const [qid, q] of Object.entries(questsRef.current)) {
      questsOut[qid] = {
        currentCount: q.currentCount,
        accepted: q.accepted,
        completed: q.completed,
        turnedIn: q.turnedIn,
      };
    }
    return {
      version: 1,
      savedAt: new Date().toISOString(),
      currentMapId: mapIdRef.current,
      defeatedBosses: [...defeatedBossesRef.current],
      player: {
        x: p.x,
        y: p.y,
        level: p.level,
        xp: p.xp,
        xpToNext: p.xpToNext,
        maxHp: p.maxHp,
        hp: p.hp,
        baseAttack: p.baseAttack,
        baseDefense: p.baseDefense,
        facing: p.facing,
        inventory: {
          gold: p.gold,
          equippedWeapon: p.equippedWeapon,
          equippedArmor: p.equippedArmor,
          items: { ...p.items },
        },
      },
      quests: questsOut,
    };
  }, []);

  const applySavePayload = useCallback(
    (payload: SavePayload) => {
      const p = makeInitialPlayer();
      p.x = payload.player.x;
      p.y = payload.player.y;
      p.level = payload.player.level;
      p.xp = payload.player.xp;
      p.xpToNext = payload.player.xpToNext;
      p.maxHp = payload.player.maxHp;
      p.hp = payload.player.hp;
      p.baseAttack = payload.player.baseAttack;
      p.baseDefense = payload.player.baseDefense;
      p.facing = payload.player.facing;
      p.gold = payload.player.inventory.gold;
      p.equippedWeapon = payload.player.inventory.equippedWeapon;
      p.equippedArmor = payload.player.inventory.equippedArmor;
      p.items = { ...payload.player.inventory.items };

      const qMap = createDefaultQuests();
      for (const [qid, qstate] of Object.entries(payload.quests || {})) {
        if (qMap[qid]) {
          qMap[qid].currentCount = qstate.currentCount;
          qMap[qid].accepted = qstate.accepted;
          qMap[qid].completed = qstate.completed;
          qMap[qid].turnedIn = qstate.turnedIn;
        }
      }

      playerRef.current = p;
      mapIdRef.current = payload.currentMapId || "village";
      questsRef.current = qMap;
      defeatedBossesRef.current = [...(payload.defeatedBosses || [])];
      enemiesRef.current = createWorldEnemies(defeatedBossesRef.current);
      floatingTextsRef.current = [];
      rpgAudio.startBgm();
      syncHud();
      updateGameState("PLAYING");
      showToast("Saved adventure loaded.");
    },
    [showToast, syncHud, updateGameState]
  );

  const handleSaveToLocal = useCallback(() => {
    try {
      const payload = buildSavePayload();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setHasSaveData(true);
      rpgAudio.play("pickup");
      showToast("Game saved locally.");
    } catch {
      showToast("Could not write local save.");
    }
  }, [buildSavePayload, showToast]);

  const handleLoadFromLocal = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        showToast("No saved game found.");
        return;
      }
      const parsed = JSON.parse(raw) as SavePayload;
      applySavePayload(parsed);
      rpgAudio.play("pickup");
    } catch {
      showToast("Save file is corrupted.");
    }
  }, [applySavePayload, showToast]);

  const handleExportSaveJson = useCallback(() => {
    const payload = buildSavePayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "savegame.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported savegame.json");
  }, [buildSavePayload, showToast]);

  const handleImportSaveJson = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result)) as SavePayload;
          if (!parsed.player) throw new Error("Invalid save");
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          setHasSaveData(true);
          applySavePayload(parsed);
        } catch {
          showToast("Invalid savegame.json file.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    },
    [applySavePayload, showToast]
  );

  const gainPlayerXp = useCallback((amount: number): boolean => {
    const p = playerRef.current;
    p.xp += amount;
    let leveled = false;
    while (p.xp >= p.xpToNext) {
      p.xp -= p.xpToNext;
      p.level += 1;
      p.xpToNext = Math.floor(p.xpToNext * 1.4);
      p.maxHp += 20;
      p.hp = p.maxHp;
      p.baseAttack += 4;
      p.baseDefense += 1;
      leveled = true;
    }
    return leveled;
  }, []);

  const performAttack = useCallback(() => {
    if (gameStateRef.current !== "PLAYING") return;
    const p = playerRef.current;
    if (p.attackCooldown > 0) return;

    p.attackTimer = 0.18;
    p.attackCooldown = 0.34;
    rpgAudio.play("slash");

    const cx = p.x + p.width / 2;
    const cy = p.y + p.height / 2;
    const reach = 38;
    let hx = cx - 22;
    let hy = cy - 22;
    let hw = 44;
    let hh = 44;
    if (p.facing === "up") {
      hx = cx - 22;
      hy = p.y - reach;
      hw = 44;
      hh = reach + 4;
    } else if (p.facing === "down") {
      hx = cx - 22;
      hy = p.y + p.height - 4;
      hw = 44;
      hh = reach + 4;
    } else if (p.facing === "left") {
      hx = p.x - reach;
      hy = cy - 22;
      hw = reach + 4;
      hh = 44;
    } else {
      hx = p.x + p.width - 4;
      hy = cy - 22;
      hw = reach + 4;
      hh = 44;
    }

    const totalAtk = p.baseAttack + getAttackBonus(p);
    const list = enemiesRef.current[mapIdRef.current];
    for (const enemy of list) {
      if (!enemy.alive) continue;
      if (rectsOverlap(hx, hy, hw, hh, enemy.x, enemy.y, enemy.size, enemy.size)) {
        enemy.hp = Math.max(0, enemy.hp - totalAtk);
        enemy.hitFlash = 0.16;
        const ex = enemy.x + enemy.size / 2;
        const ey = enemy.y + enemy.size / 2;
        const dist = Math.max(1, Math.hypot(ex - cx, ey - cy));
        enemy.knockbackVx = ((ex - cx) / dist) * 240;
        enemy.knockbackVy = ((ey - cy) / dist) * 240;
        rpgAudio.play("hit");
        addFloatingText(`-${totalAtk}`, ex, enemy.y, "#FCA5A5");

        if (enemy.hp <= 0) {
          enemy.alive = false;
          if (!enemy.isBoss) {
            enemy.respawnTimer = 14;
          }
          p.gold += enemy.goldReward;
          if (enemy.dropItem) {
            p.items[enemy.dropItem] = (p.items[enemy.dropItem] || 0) + 1;
          }
          rpgAudio.play("coin");
          const leveled = gainPlayerXp(enemy.xpReward);
          addFloatingText(`+${enemy.xpReward} XP`, ex, enemy.y - 16, "#6EE7B7");

          // Update quests
          for (const q of Object.values(questsRef.current)) {
            if (q.accepted && !q.completed && q.objectiveType === "kill" && q.targetId === enemy.kind) {
              q.currentCount = Math.min(q.requiredCount, q.currentCount + 1);
              if (q.currentCount >= q.requiredCount) {
                q.completed = true;
                showToast(`Quest Ready: ${q.title}`);
              }
            }
          }

          if (leveled) {
            rpgAudio.play("levelup");
            showToast(`Level Up! Reached Level ${p.level}.`);
          }

          if (enemy.isBoss) {
            defeatedBossesRef.current.push(enemy.id);
            updateGameState("VICTORY");
          }
          syncHud();
        }
      }
    }
  }, [addFloatingText, gainPlayerXp, showToast, syncHud, updateGameState]);

  const performInteract = useCallback(() => {
    if (gameStateRef.current !== "PLAYING") return;
    const p = playerRef.current;
    const map = MAPS[mapIdRef.current];
    const pcx = p.x + p.width / 2;
    const pcy = p.y + p.height / 2;

    // 1. Check portals
    const tileX = Math.floor(pcx / TILE_SIZE);
    const tileY = Math.floor(pcy / TILE_SIZE);
    const portal: PortalDef | undefined = map.portals.find(
      (pt) => Math.abs(pt.tileX - tileX) <= 1 && Math.abs(pt.tileY - tileY) <= 1
    );
    if (portal && Math.abs(portal.tileX - tileX) === 0 && Math.abs(portal.tileY - tileY) === 0) {
      mapIdRef.current = portal.targetMap;
      p.x = portal.spawnX * TILE_SIZE + (TILE_SIZE - p.width) / 2;
      p.y = portal.spawnY * TILE_SIZE + (TILE_SIZE - p.height) / 2;
      rpgAudio.play("pickup");
      showToast(`Entered ${MAPS[portal.targetMap].name}`);
      syncHud();
      return;
    }

    // 2. Check shrines
    for (const shrine of map.shrines) {
      const sx = shrine.tileX * TILE_SIZE + TILE_SIZE / 2;
      const sy = shrine.tileY * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(pcx - sx, pcy - sy) <= TILE_SIZE * 1.45) {
        const before = p.hp;
        p.hp = p.maxHp;
        const healed = p.hp - before;
        rpgAudio.play("levelup");
        showToast(healed > 0 ? `${shrine.label}: Restored ${healed} HP.` : "Health is already full.");
        syncHud();
        return;
      }
    }

    // 3. Check NPCs
    for (const npc of WORLD_NPCS[mapIdRef.current]) {
      const nx = npc.tileX * TILE_SIZE + TILE_SIZE / 2;
      const ny = npc.tileY * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(pcx - nx, pcy - ny) <= 72) {
        setActiveNpc(npc);
        setDialogueIdx(0);
        rpgAudio.play("talk");
        updateGameState("DIALOGUE");
        return;
      }
    }
  }, [showToast, syncHud, updateGameState]);

  const advanceDialogue = useCallback(() => {
    if (!activeNpc) return;
    rpgAudio.play("talk");
    if (dialogueIdx + 1 < activeNpc.dialogues.length) {
      setDialogueIdx((i) => i + 1);
      return;
    }

    if (activeNpc.role === "shop") {
      setShopTab("buy");
      updateGameState("SHOP");
      return;
    }

    if (activeNpc.questId) {
      const q = questsRef.current[activeNpc.questId];
      if (q) {
        if (q.accepted && q.completed && !q.turnedIn) {
          q.turnedIn = true;
          const p = playerRef.current;
          p.gold += q.rewardGold;
          if (q.rewardItem) {
            p.items[q.rewardItem] = (p.items[q.rewardItem] || 0) + 1;
          }
          const leveled = gainPlayerXp(q.rewardXp);
          rpgAudio.play("levelup");
          showToast(
            `Quest turned in! +${q.rewardXp} XP, +${q.rewardGold}g${
              leveled ? ` · Level ${p.level}!` : ""
            }`
          );
          syncHud();
        } else if (!q.accepted) {
          q.accepted = true;
          rpgAudio.play("pickup");
          showToast(`Quest Accepted: ${q.title}`);
          syncHud();
        }
      }
    }
    updateGameState("PLAYING");
  }, [activeNpc, dialogueIdx, gainPlayerXp, showToast, syncHud, updateGameState]);

  const handleBuyItem = useCallback(
    (itemId: string) => {
      const item = ITEM_CATALOG[itemId];
      const p = playerRef.current;
      if (!item) return;
      if (p.gold < item.price) {
        showToast("Not enough gold.");
        return;
      }
      p.gold -= item.price;
      p.items[itemId] = (p.items[itemId] || 0) + 1;
      rpgAudio.play("coin");
      showToast(`Purchased ${item.name} (-${item.price}g).`);
      syncHud();
    },
    [showToast, syncHud]
  );

  const handleSellItem = useCallback(
    (itemId: string) => {
      const item = ITEM_CATALOG[itemId];
      const p = playerRef.current;
      if (!item || !p.items[itemId]) return;
      const sellPrice = Math.max(1, Math.floor(item.price / 2));
      p.items[itemId] -= 1;
      if (p.items[itemId] <= 0) {
        delete p.items[itemId];
        if (p.equippedWeapon === itemId) p.equippedWeapon = null;
        if (p.equippedArmor === itemId) p.equippedArmor = null;
      }
      p.gold += sellPrice;
      rpgAudio.play("coin");
      showToast(`Sold ${item.name} (+${sellPrice}g).`);
      syncHud();
    },
    [showToast, syncHud]
  );

  const handleUseOrEquip = useCallback(
    (itemId: string) => {
      const item = ITEM_CATALOG[itemId];
      const p = playerRef.current;
      if (!item || !p.items[itemId]) return;

      if (item.itemType === "consumable") {
        if (p.hp >= p.maxHp) {
          showToast("Health is already full.");
          return;
        }
        const before = p.hp;
        p.hp = Math.min(p.maxHp, p.hp + (item.healAmount ?? 0));
        p.items[itemId] -= 1;
        if (p.items[itemId] <= 0) delete p.items[itemId];
        rpgAudio.play("pickup");
        showToast(`Used ${item.name} (+${p.hp - before} HP).`);
      } else if (item.itemType === "weapon") {
        p.equippedWeapon = p.equippedWeapon === itemId ? null : itemId;
        rpgAudio.play("pickup");
        showToast(
          p.equippedWeapon ? `Equipped ${item.name}.` : `Unequipped ${item.name}.`
        );
      } else if (item.itemType === "armor") {
        p.equippedArmor = p.equippedArmor === itemId ? null : itemId;
        rpgAudio.play("pickup");
        showToast(
          p.equippedArmor ? `Equipped ${item.name}.` : `Unequipped ${item.name}.`
        );
      } else {
        showToast(`${item.name} can be sold to Merchant Lyra.`);
      }
      syncHud();
    },
    [showToast, syncHud]
  );

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright", "f5", "f9"].includes(key)) {
        if (document.activeElement?.tagName !== "INPUT") {
          e.preventDefault();
        }
      }
      keysRef.current[key] = true;

      if (key === "m") {
        const nextMuted = !rpgAudio.isMuted();
        rpgAudio.setMuted(nextMuted);
        setMuted(nextMuted);
      }

      const st = gameStateRef.current;
      if (st === "TITLE_MENU") {
        if (key === "enter" || key === " ") {
          resetWorld(true);
        }
        return;
      }

      if (st === "DIALOGUE") {
        if (key === "e" || key === " " || key === "enter") {
          advanceDialogue();
        } else if (key === "escape") {
          updateGameState("PLAYING");
        }
        return;
      }

      if (st === "SHOP" || st === "INVENTORY" || st === "QUESTS") {
        if (key === "escape" || (st === "INVENTORY" && key === "i") || (st === "QUESTS" && key === "q")) {
          updateGameState("PLAYING");
        }
        return;
      }

      if (st === "PLAYING") {
        if (key === " ") performAttack();
        else if (key === "e") performInteract();
        else if (key === "i") updateGameState("INVENTORY");
        else if (key === "q") updateGameState("QUESTS");
        else if (key === "f5") handleSaveToLocal();
        else if (key === "f9") handleLoadFromLocal();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      rpgAudio.stopBgm();
    };
  }, [
    advanceDialogue,
    handleLoadFromLocal,
    handleSaveToLocal,
    performAttack,
    performInteract,
    resetWorld,
    updateGameState,
  ]);

  // Main 60 FPS loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudAccumulator = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      waterPhaseRef.current += dt * 2.5;

      if (toastTimerRef.current > 0) {
        toastTimerRef.current = Math.max(0, toastTimerRef.current - dt);
        if (toastTimerRef.current === 0) setToast("");
      }

      floatingTextsRef.current = floatingTextsRef.current.filter((ft) => {
        ft.y -= 28 * dt;
        ft.timer -= dt;
        return ft.timer > 0;
      });

      if (gameStateRef.current === "PLAYING") {
        const p = playerRef.current;
        const mapId = mapIdRef.current;

        if (p.attackTimer > 0) p.attackTimer = Math.max(0, p.attackTimer - dt);
        if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - dt);
        if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

        const keys = keysRef.current;
        let dx = 0;
        let dy = 0;
        if (keys["w"] || keys["arrowup"]) dy -= 1;
        if (keys["s"] || keys["arrowdown"]) dy += 1;
        if (keys["a"] || keys["arrowleft"]) dx -= 1;
        if (keys["d"] || keys["arrowright"]) dx += 1;

        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          dx /= len;
          dy /= len;
          if (Math.abs(dx) >= Math.abs(dy)) {
            p.facing = dx > 0 ? "right" : "left";
          } else {
            p.facing = dy > 0 ? "down" : "up";
          }

          const nx = p.x + dx * p.speed * dt;
          if (!isRectBlocked(mapId, nx, p.y, p.width, p.height)) p.x = nx;
          const ny = p.y + dy * p.speed * dt;
          if (!isRectBlocked(mapId, p.x, ny, p.width, p.height)) p.y = ny;

          p.animTimer += dt;
          if (p.animTimer >= 0.14) {
            p.animTimer = 0;
            p.animFrame = (p.animFrame + 1) % 3;
          }
        } else {
          p.animFrame = 1;
        }

        // Enemy AI
        const pcx = p.x + p.width / 2;
        const pcy = p.y + p.height / 2;
        for (const enemy of enemiesRef.current[mapId]) {
          if (!enemy.alive) {
            if (!enemy.isBoss && enemy.respawnTimer > 0) {
              enemy.respawnTimer -= dt;
              if (enemy.respawnTimer <= 0) {
                enemy.x = enemy.spawnX;
                enemy.y = enemy.spawnY;
                enemy.hp = enemy.maxHp;
                enemy.alive = true;
              }
            }
            continue;
          }

          if (enemy.attackCooldown > 0) enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);
          if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);

          if (Math.abs(enemy.knockbackVx) > 4 || Math.abs(enemy.knockbackVy) > 4) {
            const knx = enemy.x + enemy.knockbackVx * dt;
            if (!isRectBlocked(mapId, knx, enemy.y, enemy.size, enemy.size)) enemy.x = knx;
            const kny = enemy.y + enemy.knockbackVy * dt;
            if (!isRectBlocked(mapId, enemy.x, kny, enemy.size, enemy.size)) enemy.y = kny;
            enemy.knockbackVx *= 0.82;
            enemy.knockbackVy *= 0.82;
          }

          const ecx = enemy.x + enemy.size / 2;
          const ecy = enemy.y + enemy.size / 2;
          const dist = Math.hypot(pcx - ecx, pcy - ecy);

          if (dist <= enemy.aggroRange && dist > 4) {
            const vx = ((pcx - ecx) / dist) * enemy.speed * dt;
            const vy = ((pcy - ecy) / dist) * enemy.speed * dt;
            const nx = enemy.x + vx;
            if (!isRectBlocked(mapId, nx, enemy.y, enemy.size, enemy.size)) enemy.x = nx;
            const ny = enemy.y + vy;
            if (!isRectBlocked(mapId, enemy.x, ny, enemy.size, enemy.size)) enemy.y = ny;
          }

          if (
            enemy.attackCooldown <= 0 &&
            rectsOverlap(enemy.x, enemy.y, enemy.size, enemy.size, p.x, p.y, p.width, p.height)
          ) {
            if (p.invulnTimer <= 0) {
              const totalDef = p.baseDefense + getDefenseBonus(p);
              const dmg = Math.max(1, enemy.damage - totalDef);
              p.hp = Math.max(0, p.hp - dmg);
              p.invulnTimer = 0.65;
              enemy.attackCooldown = 0.95;
              rpgAudio.play("hit");
              addFloatingText(`-${dmg}`, pcx, p.y, "#F87171");
              syncHud();
              if (p.hp <= 0) {
                updateGameState("GAME_OVER");
              }
            }
          }
        }

        hudAccumulator += dt;
        if (hudAccumulator >= 0.25) {
          hudAccumulator = 0;
          syncHud();
        }
      }

      // Render Canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        drawScene(
          ctx,
          mapIdRef.current,
          playerRef.current,
          enemiesRef.current[mapIdRef.current],
          floatingTextsRef.current,
          waterPhaseRef.current
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [addFloatingText, syncHud, updateGameState]);

  const setVirtualKey = (key: string, pressed: boolean) => {
    keysRef.current[key] = pressed;
  };

  const playerItems = Object.entries(playerRef.current.items)
    .map(([id, qty]) => ({ def: ITEM_CATALOG[id], qty }))
    .filter((x) => x.def && x.qty > 0);

  return (
    <div className="space-y-4">
      {/* Unobtrusive Top Game HUD Bar */}
      <div className="bg-[#131D2B] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          {/* HP Meter */}
          <div className="min-w-[165px]">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-200">HP</span>
              <span className="font-mono-num text-rose-300">
                {hud.hp}/{hud.maxHp}
              </span>
            </div>
            <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-500 transition-all duration-150"
                style={{ width: `${Math.max(0, (hud.hp / hud.maxHp) * 100)}%` }}
              />
            </div>
          </div>

          {/* XP & Level Meter */}
          <div className="min-w-[165px]">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-200">Level {hud.level}</span>
              <span className="font-mono-num text-emerald-300">
                {hud.xp}/{hud.xpToNext} XP
              </span>
            </div>
            <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-150"
                style={{ width: `${Math.min(100, (hud.xp / Math.max(1, hud.xpToNext)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-xs text-slate-300 font-mono-num">
            <span>ATK {hud.atk}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>DEF {hud.def}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-amber-300 font-semibold">{hud.gold}g</span>
          </div>

          {/* Location & Quest */}
          <div className="hidden xl:flex items-center gap-3 text-xs text-slate-400">
            <span className="text-slate-200 font-medium">{hud.mapName}</span>
            <span aria-hidden="true">·</span>
            <span>
              {hud.activeQuestTitle} ({hud.activeQuestProgress})
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateGameState(gameState === "INVENTORY" ? "PLAYING" : "INVENTORY")}
            disabled={gameState === "TITLE_MENU"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 border border-white/10 transition-colors whitespace-nowrap"
          >
            <Backpack className="w-3.5 h-3.5 text-sky-400" />
            Inventory (I)
          </button>
          <button
            type="button"
            onClick={() => updateGameState(gameState === "QUESTS" ? "PLAYING" : "QUESTS")}
            disabled={gameState === "TITLE_MENU"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 border border-white/10 transition-colors whitespace-nowrap"
          >
            <ScrollText className="w-3.5 h-3.5 text-emerald-400" />
            Quests (Q)
          </button>
          <button
            type="button"
            onClick={handleSaveToLocal}
            disabled={gameState === "TITLE_MENU"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 border border-white/10 transition-colors whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            Save (F5)
          </button>
          <button
            type="button"
            onClick={handleLoadFromLocal}
            disabled={!hasSaveData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 border border-white/10 transition-colors whitespace-nowrap"
          >
            <FolderOpen className="w-3.5 h-3.5 text-slate-300" />
            Load (F9)
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              rpgAudio.setMuted(next);
              setMuted(next);
            }}
            aria-label={muted ? "Unmute audio" : "Mute audio"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-white/10 transition-colors whitespace-nowrap"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
            {muted ? "Muted" : "Audio"}
          </button>
        </div>
      </div>

      {/* Main Game Viewport */}
      <div className="relative bg-[#0E1621] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full h-auto block aspect-[5/3]"
        />

        {/* Toast Notification */}
        {toast && gameState === "PLAYING" && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 bg-[#0F172A]/95 border border-amber-500/40 text-amber-200 px-4 py-2 rounded-lg text-sm font-medium shadow-lg">
            {toast}
          </div>
        )}

        {/* Title Screen Overlay */}
        {gameState === "TITLE_MENU" && (
          <div className="absolute inset-0 bg-[#0B111A]/90 flex flex-col items-center justify-center p-6 text-center">
            <p className="text-xs font-medium tracking-widest uppercase text-amber-400 mb-3">
              Top-Down Action RPG · 3 Interconnected Maps
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-50 mb-4 max-w-2xl">
              Eldoria: Crown of Shadows
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mb-8 leading-relaxed">
              Explore Willowbrook Village, battle Meadow Slimes and Timber Wolves across Whispering Woods, upgrade gear at Merchant Lyra&apos;s shop, and vanquish the Shadow Warden in Obsidian Ruin.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <button
                type="button"
                onClick={() => resetWorld(true)}
                className="px-6 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                Start Game
              </button>
              {hasSaveData && (
                <button
                  type="button"
                  onClick={handleLoadFromLocal}
                  className="px-6 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-white/10 font-semibold text-sm transition-colors"
                >
                  Load Saved Game
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 font-medium text-sm transition-colors"
              >
                <Upload className="w-4 h-4" />
                Import JSON Save
              </button>
            </div>
            <div className="text-xs text-slate-400 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <span>WASD Move</span>
              <span aria-hidden="true">·</span>
              <span>Space Attack</span>
              <span aria-hidden="true">·</span>
              <span>E Talk / Portal / Shrine</span>
              <span aria-hidden="true">·</span>
              <span>I Inventory</span>
              <span aria-hidden="true">·</span>
              <span>Q Quests</span>
              <span aria-hidden="true">·</span>
              <span>F5 / F9 Save & Load</span>
            </div>
          </div>
        )}

        {/* Dialogue Overlay */}
        {gameState === "DIALOGUE" && activeNpc && (
          <div className="absolute inset-x-4 bottom-4 sm:inset-x-8 sm:bottom-6 bg-[#0F172A]/95 border border-amber-500/50 rounded-xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-lg font-bold text-amber-400">{activeNpc.name}</h3>
              <span className="text-xs text-slate-400">
                {dialogueIdx + 1}/{activeNpc.dialogues.length}
              </span>
            </div>
            <p className="text-slate-100 text-sm sm:text-base mb-4 leading-relaxed">
              {activeNpc.dialogues[dialogueIdx]}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => updateGameState("PLAYING")}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Close (Esc)
              </button>
              <button
                type="button"
                onClick={advanceDialogue}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors"
              >
                {dialogueIdx + 1 < activeNpc.dialogues.length
                  ? "Continue (E)"
                  : activeNpc.role === "shop"
                  ? "Open Shop (E)"
                  : "Accept / Complete (E)"}
              </button>
            </div>
          </div>
        )}

        {/* Shop Modal */}
        {gameState === "SHOP" && activeNpc && (
          <div className="absolute inset-0 bg-[#0B111A]/85 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-[#131D2B] border border-amber-500/40 rounded-xl p-6 max-h-[90%] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-amber-400">
                    {activeNpc.name}&apos;s Outfitter
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Gold Balance: <span className="text-amber-300 font-mono-num font-semibold">{playerRef.current.gold}g</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-white/10">
                    <button
                      type="button"
                      onClick={() => setShopTab("buy")}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        shopTab === "buy" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white"
                      }`}
                    >
                      Buy
                    </button>
                    <button
                      type="button"
                      onClick={() => setShopTab("sell")}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        shopTab === "sell" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white"
                      }`}
                    >
                      Sell
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateGameState("PLAYING")}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto divide-y divide-white/5 pr-1">
                {shopTab === "buy" ? (
                  (activeNpc.shopItems || []).map((itemId) => {
                    const item = ITEM_CATALOG[itemId];
                    if (!item) return null;
                    const canAfford = playerRef.current.gold >= item.price;
                    return (
                      <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-slate-100">{item.name}</div>
                          <div className="text-xs text-slate-400">{item.description}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBuyItem(item.id)}
                          disabled={!canAfford}
                          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 transition-colors font-mono-num shrink-0"
                        >
                          Buy · {item.price}g
                        </button>
                      </div>
                    );
                  })
                ) : playerItems.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-400">Your inventory is empty.</p>
                ) : (
                  playerItems.map(({ def, qty }) => {
                    const sellPrice = Math.max(1, Math.floor(def.price / 2));
                    return (
                      <div key={def.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-slate-100">
                            {def.name} <span className="font-mono-num text-slate-400">x{qty}</span>
                          </div>
                          <div className="text-xs text-slate-400">{def.description}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSellItem(def.id)}
                          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors font-mono-num shrink-0"
                        >
                          Sell · +{sellPrice}g
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* Inventory Modal */}
        {gameState === "INVENTORY" && (
          <div className="absolute inset-0 bg-[#0B111A]/85 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-[#131D2B] border border-sky-400/40 rounded-xl p-6 max-h-[90%] flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-sky-300">Inventory & JSON Save</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Gold: <span className="text-amber-300 font-mono-num">{playerRef.current.gold}g</span> · Weapon:{" "}
                    {playerRef.current.equippedWeapon
                      ? ITEM_CATALOG[playerRef.current.equippedWeapon]?.name
                      : "None"}{" "}
                    · Armor:{" "}
                    {playerRef.current.equippedArmor
                      ? ITEM_CATALOG[playerRef.current.equippedArmor]?.name
                      : "None"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportSaveJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Import JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => updateGameState("PLAYING")}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto divide-y divide-white/5 pr-1">
                {playerItems.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-400">Your backpack is empty.</p>
                ) : (
                  playerItems.map(({ def, qty }) => {
                    const isEquipped =
                      playerRef.current.equippedWeapon === def.id ||
                      playerRef.current.equippedArmor === def.id;
                    return (
                      <div key={def.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-slate-100">
                            {def.name} <span className="font-mono-num text-slate-400">x{qty}</span>
                            {isEquipped && (
                              <span className="ml-2 text-xs text-emerald-400 font-medium">Equipped</span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400">{def.description}</div>
                        </div>
                        {def.itemType !== "loot" ? (
                          <button
                            type="button"
                            onClick={() => handleUseOrEquip(def.id)}
                            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors shrink-0"
                          >
                            {def.itemType === "consumable"
                              ? "Use"
                              : isEquipped
                              ? "Unequip"
                              : "Equip"}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 font-mono-num">
                            Value {Math.max(1, Math.floor(def.price / 2))}g
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quests Modal */}
        {gameState === "QUESTS" && (
          <div className="absolute inset-0 bg-[#0B111A]/85 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-[#131D2B] border border-emerald-400/40 rounded-xl p-6 max-h-[90%] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-xl font-bold text-emerald-300">Quest Log</h3>
                <button
                  type="button"
                  onClick={() => updateGameState("PLAYING")}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  Close
                </button>
              </div>
              <div className="overflow-y-auto divide-y divide-white/5">
                {Object.values(questsRef.current).map((q) => {
                  const status = q.turnedIn
                    ? "Completed"
                    : q.completed
                    ? "Ready to Turn In"
                    : q.accepted
                    ? "In Progress"
                    : "Not Accepted";
                  return (
                    <div key={q.id} className="py-3.5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-semibold text-slate-100">{q.title}</span>
                        <span className="text-xs font-mono-num text-emerald-300">
                          {q.currentCount}/{q.requiredCount} · {status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mb-1">{q.description}</p>
                      <p className="text-xs text-amber-300/90 font-mono-num">
                        Reward: {q.rewardXp} XP · {q.rewardGold}g
                        {q.rewardItem ? ` · ${ITEM_CATALOG[q.rewardItem]?.name}` : ""}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Game Over / Victory Overlay */}
        {(gameState === "GAME_OVER" || gameState === "VICTORY") && (
          <div className="absolute inset-0 bg-[#0B111A]/90 flex flex-col items-center justify-center p-6 text-center">
            <h2
              className={`font-display text-3xl sm:text-4xl font-bold mb-3 ${
                gameState === "VICTORY" ? "text-amber-400" : "text-rose-400"
              }`}
            >
              {gameState === "VICTORY" ? "Victory! Shadow Warden Defeated" : "You Have Fallen"}
            </h2>
            <p className="text-slate-300 text-sm max-w-md mb-6">
              {gameState === "VICTORY"
                ? "Obsidian Ruin is cleansed. Peace returns to Willowbrook Village."
                : "Your health reached zero. Restart your journey or load your saved progress."}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => resetWorld(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
              {hasSaveData && (
                <button
                  type="button"
                  onClick={handleLoadFromLocal}
                  className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-white/10 font-semibold text-sm transition-colors"
                >
                  Load Save
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Touch Controls */}
      <div className="flex md:hidden items-center justify-between gap-4 bg-[#131D2B] border border-white/10 rounded-xl p-4">
        <div className="grid grid-cols-3 gap-1.5 w-36">
          <div />
          <button
            type="button"
            onPointerDown={() => setVirtualKey("w", true)}
            onPointerUp={() => setVirtualKey("w", false)}
            onPointerLeave={() => setVirtualKey("w", false)}
            className="h-11 rounded-lg bg-slate-800 active:bg-amber-500 active:text-slate-950 font-semibold text-sm"
          >
            W
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => setVirtualKey("a", true)}
            onPointerUp={() => setVirtualKey("a", false)}
            onPointerLeave={() => setVirtualKey("a", false)}
            className="h-11 rounded-lg bg-slate-800 active:bg-amber-500 active:text-slate-950 font-semibold text-sm"
          >
            A
          </button>
          <button
            type="button"
            onPointerDown={() => setVirtualKey("s", true)}
            onPointerUp={() => setVirtualKey("s", false)}
            onPointerLeave={() => setVirtualKey("s", false)}
            className="h-11 rounded-lg bg-slate-800 active:bg-amber-500 active:text-slate-950 font-semibold text-sm"
          >
            S
          </button>
          <button
            type="button"
            onPointerDown={() => setVirtualKey("d", true)}
            onPointerUp={() => setVirtualKey("d", false)}
            onPointerLeave={() => setVirtualKey("d", false)}
            className="h-11 rounded-lg bg-slate-800 active:bg-amber-500 active:text-slate-950 font-semibold text-sm"
          >
            D
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={performInteract}
            className="h-12 px-4 rounded-lg bg-emerald-600 text-white font-semibold text-xs"
          >
            Interact (E)
          </button>
          <button
            type="button"
            onClick={performAttack}
            className="h-12 px-4 rounded-lg bg-amber-500 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5"
          >
            <Sword className="w-4 h-4" />
            Attack
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImportSaveJson}
        className="hidden"
      />
    </div>
  );
};

function drawScene(
  ctx: CanvasRenderingContext2D,
  mapId: MapId,
  player: PlayerState,
  enemies: EnemyEntity[],
  floatingTexts: FloatingText[],
  waterPhase: number
) {
  const map = MAPS[mapId];
  const worldW = map.grid[0].length * TILE_SIZE;
  const worldH = map.grid.length * TILE_SIZE;

  const camX = Math.max(0, Math.min(worldW - CANVAS_W, player.x + player.width / 2 - CANVAS_W / 2));
  const camY = Math.max(0, Math.min(worldH - CANVAS_H, player.y + player.height / 2 - CANVAS_H / 2));

  ctx.fillStyle = "#0B111A";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Draw tiles
  for (let ty = 0; ty < map.grid.length; ty++) {
    const row = map.grid[ty];
    for (let tx = 0; tx < row.length; tx++) {
      const ch = row[tx];
      const sx = Math.floor(tx * TILE_SIZE - camX);
      const sy = Math.floor(ty * TILE_SIZE - camY);
      drawTile(ctx, ch, sx, sy, waterPhase);
    }
  }

  // Draw NPCs
  const pcx = player.x + player.width / 2;
  const pcy = player.y + player.height / 2;
  for (const npc of WORLD_NPCS[mapId]) {
    const nx = Math.floor(npc.tileX * TILE_SIZE + 4 - camX);
    const ny = Math.floor(npc.tileY * TILE_SIZE + 4 - camY);

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(nx + 20, ny + 35, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = npc.robeColor;
    ctx.fillRect(nx + 10, ny + 15, 20, 18);
    ctx.fillStyle = "#EEC6A2";
    ctx.beginPath();
    ctx.arc(nx + 20, ny + 11, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(nx + 16, ny + 10, 2, 3);
    ctx.fillRect(nx + 22, ny + 10, 2, 3);

    ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#F8FAFC";
    ctx.fillText(npc.name, nx + 20, ny - 4);

    const dist = Math.hypot(
      pcx - (npc.tileX * TILE_SIZE + TILE_SIZE / 2),
      pcy - (npc.tileY * TILE_SIZE + TILE_SIZE / 2)
    );
    if (dist <= 72) {
      ctx.fillStyle = "#FBBF24";
      ctx.fillText("[E] Talk", nx + 20, ny - 18);
    }
  }

  // Draw Enemies
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const ex = Math.floor(enemy.x - camX);
    const ey = Math.floor(enemy.y - camY);

    ctx.save();
    if (enemy.hitFlash > 0) {
      ctx.globalAlpha = 0.65;
    }

    if (enemy.kind === "slime") {
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(ex + 15, ey + 27, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#40C470";
      ctx.beginPath();
      ctx.ellipse(ex + 15, ey + 17, 13, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#141E1E";
      ctx.fillRect(ex + 10, ey + 14, 2, 3);
      ctx.fillRect(ex + 18, ey + 14, 2, 3);
    } else if (enemy.kind === "wolf") {
      ctx.fillStyle = "#767C8A";
      ctx.fillRect(ex + 2, ey + 10, 22, 13);
      ctx.fillStyle = "#8E94A2";
      ctx.beginPath();
      ctx.arc(ex + 24, ey + 12, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F05648";
      ctx.fillRect(ex + 25, ey + 10, 2, 2);
    } else if (enemy.kind === "knight") {
      ctx.fillStyle = "#565C70";
      ctx.fillRect(ex + 5, ey + 10, 20, 18);
      ctx.fillStyle = "#7C849A";
      ctx.fillRect(ex + 7, ey + 2, 16, 11);
      ctx.fillStyle = "#EB4C4C";
      ctx.fillRect(ex + 10, ey + 6, 10, 3);
    } else {
      // Shadow Warden Boss
      ctx.fillStyle = "#3A2258";
      ctx.fillRect(ex + 4, ey + 14, 36, 28);
      ctx.fillStyle = "#54307C";
      ctx.beginPath();
      ctx.arc(ex + 22, ey + 12, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F5BA3E";
      ctx.fillRect(ex + 13, ey, 18, 5);
      ctx.fillStyle = "#FF526C";
      ctx.fillRect(ex + 17, ey + 10, 3, 3);
      ctx.fillRect(ex + 24, ey + 10, 3, 3);
    }
    ctx.restore();

    // Enemy HP bar
    const bw = enemy.size + 6;
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(ex - 3, ey - 9, bw, 5);
    ctx.fillStyle = enemy.isBoss ? "#F59E0B" : "#EF4444";
    ctx.fillRect(ex - 3, ey - 9, Math.max(0, (bw * enemy.hp) / enemy.maxHp), 5);
  }

  // Draw Player
  const px = Math.floor(player.x - 6 - camX);
  const py = Math.floor(player.y - 10 - camY);
  const legOffset = player.animFrame === 1 ? 0 : player.animFrame === 0 ? 3 : -3;

  ctx.save();
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 16) % 2 === 0) {
    ctx.globalAlpha = 0.5;
  }
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath();
  ctx.ellipse(px + 20, py + 35, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots
  ctx.fillStyle = "#442E20";
  ctx.fillRect(px + 12, py + 29 + Math.max(0, legOffset), 6, 6);
  ctx.fillRect(px + 22, py + 29 + Math.max(0, -legOffset), 6, 6);
  // Tunic & belt
  ctx.fillStyle = "#2C805C";
  ctx.fillRect(px + 11, py + 16, 18, 14);
  ctx.fillStyle = "#84562C";
  ctx.fillRect(px + 11, py + 24, 18, 3);
  // Head & hair
  ctx.fillStyle = "#EEC6A2";
  ctx.beginPath();
  ctx.arc(px + 20, py + 12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4C3022";
  ctx.beginPath();
  ctx.arc(px + 20, py + 10, 8, Math.PI, 0);
  ctx.fill();
  // Eyes
  ctx.fillStyle = "#1E1E28";
  if (player.facing === "down") {
    ctx.fillRect(px + 16, py + 12, 2, 3);
    ctx.fillRect(px + 22, py + 12, 2, 3);
  } else if (player.facing === "left") {
    ctx.fillRect(px + 14, py + 12, 2, 3);
  } else if (player.facing === "right") {
    ctx.fillRect(px + 24, py + 12, 2, 3);
  }
  ctx.restore();

  // Sword slash arc
  if (player.attackTimer > 0) {
    drawSlashArc(ctx, player, camX, camY);
  }

  // Floating damage / XP numbers
  ctx.font = "700 13px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  for (const ft of floatingTexts) {
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x - camX, ft.y - camY);
  }
}

function drawSlashArc(
  ctx: CanvasRenderingContext2D,
  p: PlayerState,
  camX: number,
  camY: number
) {
  const cx = p.x + p.width / 2 - camX;
  const cy = p.y + p.height / 2 - camY;
  let start = 0;
  let end = Math.PI;
  if (p.facing === "up") {
    start = -Math.PI * 0.85;
    end = -Math.PI * 0.15;
  } else if (p.facing === "down") {
    start = Math.PI * 0.15;
    end = Math.PI * 0.85;
  } else if (p.facing === "left") {
    start = Math.PI * 0.65;
    end = Math.PI * 1.35;
  } else {
    start = -Math.PI * 0.35;
    end = Math.PI * 0.35;
  }
  ctx.strokeStyle = "#FDE68A";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 28, start, end);
  ctx.stroke();
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  ch: string,
  sx: number,
  sy: number,
  waterPhase: number
) {
  switch (ch) {
    case ".":
      ctx.fillStyle = "#3E7642";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#4E8A4C";
      ctx.fillRect(sx + 8, sy + 10, 4, 4);
      ctx.fillRect(sx + 28, sy + 20, 4, 4);
      ctx.fillRect(sx + 16, sy + 36, 4, 4);
      break;
    case ":":
      ctx.fillStyle = "#947452";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#806244";
      ctx.fillRect(sx + 8, sy + 12, 5, 4);
      ctx.fillRect(sx + 32, sy + 28, 5, 4);
      break;
    case "=":
      ctx.fillStyle = "#765230";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#543820";
      for (let y = 0; y < TILE_SIZE; y += 12) {
        ctx.fillRect(sx, sy + y, TILE_SIZE, 2);
      }
      break;
    case "~": {
      ctx.fillStyle = "#266298";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      const offset = Math.sin(waterPhase + sx * 0.04) * 3;
      ctx.strokeStyle = "#60A5E0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + 8, sy + 16 + offset);
      ctx.lineTo(sx + 24, sy + 16 + offset);
      ctx.moveTo(sx + 22, sy + 32 - offset);
      ctx.lineTo(sx + 38, sy + 32 - offset);
      ctx.stroke();
      break;
    }
    case "T":
      ctx.fillStyle = "#3E7642";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#5C3C26";
      ctx.fillRect(sx + 18, sy + 28, 12, 18);
      ctx.fillStyle = "#204C2A";
      ctx.beginPath();
      ctx.arc(sx + 24, sy + 22, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2C6234";
      ctx.beginPath();
      ctx.arc(sx + 22, sy + 18, 13, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "H":
      ctx.fillStyle = "#A89880";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#7C3E34";
      ctx.fillRect(sx, sy, TILE_SIZE, 18);
      ctx.strokeStyle = "#605446";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 1, sy + 18, TILE_SIZE - 2, TILE_SIZE - 19);
      break;
    case "D":
      ctx.fillStyle = "#A89880";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#603A24";
      ctx.fillRect(sx + 14, sy + 14, 20, 34);
      ctx.fillStyle = "#E6BE50";
      ctx.beginPath();
      ctx.arc(sx + 29, sy + 32, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "F":
      ctx.fillStyle = "#3A3E4C";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = "#2E323E";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, TILE_SIZE, TILE_SIZE);
      break;
    case "#":
      ctx.fillStyle = "#222630";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#4A5060";
      ctx.fillRect(sx + 2, sy + 2, TILE_SIZE - 4, 20);
      break;
    case "S":
      ctx.fillStyle = "#3E7642";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#BAC4D4";
      ctx.fillRect(sx + 10, sy + 14, 28, 26);
      ctx.fillStyle = "#38D4A8";
      ctx.beginPath();
      ctx.arc(sx + 24, sy + 22, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "P":
      ctx.fillStyle = "#302A48";
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = "#8260E2";
      ctx.beginPath();
      ctx.arc(sx + 24, sy + 24, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#CEB8FF";
      ctx.beginPath();
      ctx.arc(sx + 24, sy + 24, 8 + Math.sin(waterPhase * 1.5) * 2, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
}
