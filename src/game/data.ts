import { EnemyEntity, ItemDef, MapDef, MapId, NpcDef, QuestDef } from "./types";

export const TILE_SIZE = 48;
export const SOLID_TILES = new Set(["T", "~", "#", "H", "D"]);

export const ITEM_CATALOG: Record<string, ItemDef> = {
  potion: {
    id: "potion",
    name: "Health Potion",
    itemType: "consumable",
    description: "Restores 35 HP instantly.",
    price: 20,
    healAmount: 35,
  },
  elixir: {
    id: "elixir",
    name: "Greater Elixir",
    itemType: "consumable",
    description: "Restores 80 HP instantly.",
    price: 45,
    healAmount: 80,
  },
  iron_sword: {
    id: "iron_sword",
    name: "Iron Shortsword",
    itemType: "weapon",
    description: "Forged blade (+5 ATK).",
    price: 40,
    attackBonus: 5,
  },
  ranger_blade: {
    id: "ranger_blade",
    name: "Ranger Longblade",
    itemType: "weapon",
    description: "Balanced steel (+11 ATK).",
    price: 95,
    attackBonus: 11,
  },
  runeblade: {
    id: "runeblade",
    name: "Sunfire Runeblade",
    itemType: "weapon",
    description: "Ancient relic (+20 ATK).",
    price: 210,
    attackBonus: 20,
  },
  leather_tunic: {
    id: "leather_tunic",
    name: "Leather Tunic",
    itemType: "armor",
    description: "Light ranger armor (+3 DEF).",
    price: 35,
    defenseBonus: 3,
  },
  chainmail: {
    id: "chainmail",
    name: "Silver Chainmail",
    itemType: "armor",
    description: "Tempered links (+7 DEF).",
    price: 110,
    defenseBonus: 7,
  },
  slime_gel: {
    id: "slime_gel",
    name: "Slime Core",
    itemType: "loot",
    description: "Gelatinous core sold for gold.",
    price: 12,
  },
  wolf_fang: {
    id: "wolf_fang",
    name: "Timber Wolf Fang",
    itemType: "loot",
    description: "Sharp fang prized by merchants.",
    price: 24,
  },
  shadow_crest: {
    id: "shadow_crest",
    name: "Shadow Crest",
    itemType: "loot",
    description: "Emblem of the fallen Warden.",
    price: 150,
  },
};

export const MAPS: Record<MapId, MapDef> = {
  village: {
    id: "village",
    name: "Willowbrook Village",
    grid: [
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
    portals: [
      {
        tileX: 21,
        tileY: 7,
        targetMap: "woods",
        spawnX: 2,
        spawnY: 7,
        label: "To Whispering Woods",
      },
    ],
    shrines: [{ tileX: 19, tileY: 4, label: "Healing Shrine" }],
  },
  woods: {
    id: "woods",
    name: "Whispering Woods",
    grid: [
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
    portals: [
      {
        tileX: 0,
        tileY: 7,
        targetMap: "village",
        spawnX: 19,
        spawnY: 7,
        label: "To Willowbrook Village",
      },
      {
        tileX: 21,
        tileY: 7,
        targetMap: "ruins",
        spawnX: 2,
        spawnY: 7,
        label: "To Obsidian Ruin",
      },
    ],
    shrines: [],
  },
  ruins: {
    id: "ruins",
    name: "Obsidian Ruin",
    grid: [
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
    portals: [
      {
        tileX: 0,
        tileY: 7,
        targetMap: "woods",
        spawnX: 19,
        spawnY: 7,
        label: "To Whispering Woods",
      },
    ],
    shrines: [{ tileX: 11, tileY: 6, label: "Sanctuary Shrine" }],
  },
};

export function createDefaultQuests(): Record<string, QuestDef> {
  return {
    slime_pest: {
      id: "slime_pest",
      title: "Clear the Meadow",
      description: "Defeat 4 Meadow Slimes in Whispering Woods.",
      objectiveType: "kill",
      targetId: "slime",
      requiredCount: 4,
      rewardXp: 75,
      rewardGold: 50,
      rewardItem: "potion",
      currentCount: 0,
      accepted: false,
      completed: false,
      turnedIn: false,
    },
    wolf_pack: {
      id: "wolf_pack",
      title: "Timberland Threat",
      description: "Defeat 3 Timber Wolves prowling the deep woods.",
      objectiveType: "kill",
      targetId: "wolf",
      requiredCount: 3,
      rewardXp: 140,
      rewardGold: 100,
      rewardItem: "elixir",
      currentCount: 0,
      accepted: false,
      completed: false,
      turnedIn: false,
    },
    shadow_warden: {
      id: "shadow_warden",
      title: "Crown of Shadows",
      description: "Defeat the Shadow Warden inside Obsidian Ruin.",
      objectiveType: "kill",
      targetId: "boss",
      requiredCount: 1,
      rewardXp: 320,
      rewardGold: 250,
      rewardItem: "runeblade",
      currentCount: 0,
      accepted: false,
      completed: false,
      turnedIn: false,
    },
  };
}

export const WORLD_NPCS: Record<MapId, NpcDef[]> = {
  village: [
    {
      id: "elder_rowan",
      name: "Elder Rowan",
      role: "quest",
      mapId: "village",
      tileX: 6,
      tileY: 4,
      robeColor: "#7C3AED",
      dialogues: [
        "Welcome back, ranger. Meadow Slimes have overrun Whispering Woods.",
        "Head east across the bridge to clear 4 of them, then return to me!",
      ],
      questId: "slime_pest",
    },
    {
      id: "merchant_lyra",
      name: "Merchant Lyra",
      role: "shop",
      mapId: "village",
      tileX: 13,
      tileY: 4,
      robeColor: "#D97706",
      dialogues: [
        "Stock up before crossing the east bridge!",
        "I buy monster drops and sell blades, armor, and healing potions.",
      ],
      shopItems: [
        "potion",
        "elixir",
        "iron_sword",
        "ranger_blade",
        "leather_tunic",
        "chainmail",
      ],
    },
  ],
  woods: [
    {
      id: "scout_kael",
      name: "Scout Kael",
      role: "quest",
      mapId: "woods",
      tileX: 4,
      tileY: 6,
      robeColor: "#0284C7",
      dialogues: [
        "Careful ahead—Timber Wolves roam the eastern clearing.",
        "Thin their pack and push east into Obsidian Ruin when you're ready.",
      ],
      questId: "wolf_pack",
    },
  ],
  ruins: [
    {
      id: "chronicler_vey",
      name: "Chronicler Vey",
      role: "quest",
      mapId: "ruins",
      tileX: 3,
      tileY: 6,
      robeColor: "#BE123C",
      dialogues: [
        "The Shadow Warden guards the inner sanctum to the east.",
        "Use the Sanctuary Shrine if wounded, then claim the Sunfire Runeblade!",
      ],
      questId: "shadow_warden",
    },
  ],
};

function makeEnemy(
  id: string,
  name: string,
  kind: EnemyEntity["kind"],
  mapId: MapId,
  tileX: number,
  tileY: number,
  maxHp: number,
  damage: number,
  speed: number,
  aggroRange: number,
  xpReward: number,
  goldReward: number,
  dropItem?: string,
  isBoss = false
): EnemyEntity {
  const sx = tileX * TILE_SIZE + 8;
  const sy = tileY * TILE_SIZE + 8;
  return {
    id,
    name,
    kind,
    mapId,
    spawnX: sx,
    spawnY: sy,
    x: sx,
    y: sy,
    size: isBoss ? 44 : 30,
    maxHp,
    hp: maxHp,
    damage,
    speed,
    aggroRange,
    xpReward,
    goldReward,
    dropItem,
    isBoss,
    alive: true,
    attackCooldown: 0,
    hitFlash: 0,
    respawnTimer: 0,
    knockbackVx: 0,
    knockbackVy: 0,
  };
}

export function createWorldEnemies(
  defeatedBosses: string[] = []
): Record<MapId, EnemyEntity[]> {
  const ruins: EnemyEntity[] = [
    makeEnemy("knight_1", "Ruin Knight", "knight", "ruins", 8, 4, 88, 18, 102, 260, 75, 38, "potion"),
    makeEnemy("knight_2", "Ruin Knight", "knight", "ruins", 8, 10, 88, 18, 102, 260, 75, 38, "potion"),
  ];
  if (!defeatedBosses.includes("boss_warden")) {
    ruins.push(
      makeEnemy(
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
        true
      )
    );
  }

  return {
    village: [],
    woods: [
      makeEnemy("slime_1", "Meadow Slime", "slime", "woods", 6, 4, 34, 8, 78, 220, 28, 14, "slime_gel"),
      makeEnemy("slime_2", "Meadow Slime", "slime", "woods", 8, 9, 34, 8, 78, 220, 28, 14, "slime_gel"),
      makeEnemy("slime_3", "Meadow Slime", "slime", "woods", 12, 3, 34, 8, 78, 220, 28, 14, "slime_gel"),
      makeEnemy("wolf_1", "Timber Wolf", "wolf", "woods", 15, 6, 56, 13, 128, 260, 48, 24, "wolf_fang"),
      makeEnemy("wolf_2", "Timber Wolf", "wolf", "woods", 17, 11, 56, 13, 128, 260, 48, 24, "wolf_fang"),
    ],
    ruins,
  };
}
