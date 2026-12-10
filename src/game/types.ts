export type GameState =
  | "TITLE_MENU"
  | "PLAYING"
  | "DIALOGUE"
  | "SHOP"
  | "INVENTORY"
  | "QUESTS"
  | "GAME_OVER"
  | "VICTORY";

export type FacingDir = "down" | "up" | "left" | "right";

export type ItemType = "consumable" | "weapon" | "armor" | "loot";

export interface ItemDef {
  id: string;
  name: string;
  itemType: ItemType;
  description: string;
  price: number;
  healAmount?: number;
  attackBonus?: number;
  defenseBonus?: number;
}

export interface InventoryItem extends ItemDef {
  quantity: number;
}

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  objectiveType: "kill" | "collect";
  targetId: string;
  requiredCount: number;
  rewardXp: number;
  rewardGold: number;
  rewardItem?: string;
  currentCount: number;
  accepted: boolean;
  completed: boolean;
  turnedIn: boolean;
}

export interface PortalDef {
  tileX: number;
  tileY: number;
  targetMap: MapId;
  spawnX: number;
  spawnY: number;
  label: string;
}

export interface ShrineDef {
  tileX: number;
  tileY: number;
  label: string;
}

export type MapId = "village" | "woods" | "ruins";

export interface MapDef {
  id: MapId;
  name: string;
  grid: string[];
  portals: PortalDef[];
  shrines: ShrineDef[];
}

export interface NpcDef {
  id: string;
  name: string;
  role: "quest" | "shop";
  mapId: MapId;
  tileX: number;
  tileY: number;
  robeColor: string;
  dialogues: string[];
  questId?: string;
  shopItems?: string[];
}

export interface EnemyEntity {
  id: string;
  name: string;
  kind: "slime" | "wolf" | "knight" | "boss";
  mapId: MapId;
  spawnX: number;
  spawnY: number;
  x: number;
  y: number;
  size: number;
  maxHp: number;
  hp: number;
  damage: number;
  speed: number;
  aggroRange: number;
  xpReward: number;
  goldReward: number;
  dropItem?: string;
  isBoss: boolean;
  alive: boolean;
  attackCooldown: number;
  hitFlash: number;
  respawnTimer: number;
  knockbackVx: number;
  knockbackVy: number;
}

export interface PlayerState {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  level: number;
  xp: number;
  xpToNext: number;
  maxHp: number;
  hp: number;
  baseAttack: number;
  baseDefense: number;
  facing: FacingDir;
  animTimer: number;
  animFrame: number;
  attackTimer: number;
  attackCooldown: number;
  invulnTimer: number;
  gold: number;
  items: Record<string, number>;
  equippedWeapon: string | null;
  equippedArmor: string | null;
}

export interface SavePayload {
  version: number;
  savedAt: string;
  currentMapId: MapId;
  defeatedBosses: string[];
  player: {
    x: number;
    y: number;
    level: number;
    xp: number;
    xpToNext: number;
    maxHp: number;
    hp: number;
    baseAttack: number;
    baseDefense: number;
    facing: FacingDir;
    inventory: {
      gold: number;
      equippedWeapon: string | null;
      equippedArmor: string | null;
      items: Record<string, number>;
    };
  };
  quests: Record<
    string,
    {
      currentCount: number;
      accepted: boolean;
      completed: boolean;
      turnedIn: boolean;
    }
  >;
}
