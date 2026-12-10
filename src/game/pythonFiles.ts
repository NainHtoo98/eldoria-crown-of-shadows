import mainPy from "../../pygame_rpg/main.py?raw";
import playerPy from "../../pygame_rpg/player.py?raw";
import enemyPy from "../../pygame_rpg/enemy.py?raw";
import npcPy from "../../pygame_rpg/npc.py?raw";
import inventoryPy from "../../pygame_rpg/inventory.py?raw";
import questPy from "../../pygame_rpg/quest.py?raw";
import mapPy from "../../pygame_rpg/map.py?raw";
import saveSystemPy from "../../pygame_rpg/save_system.py?raw";
import requirementsTxt from "../../pygame_rpg/requirements.txt?raw";
import readmeMd from "../../pygame_rpg/README.md?raw";

export interface PythonModuleInfo {
  filename: string;
  zipPath: string;
  role: string;
  highlights: string[];
  content: string;
}

export const PYTHON_PROJECT_FILES: PythonModuleInfo[] = [
  {
    filename: "main.py",
    zipPath: "pygame_rpg/main.py",
    role: "Entry point, 60 FPS game loop, procedural WAV sound/BGM synthesizer, and UI overlays.",
    highlights: ["SoundManager WAV synthesis", "State machine (Title, Dialogue, Shop, Inventory, Quests)", "Camera clamping & HUD"],
    content: mainPy,
  },
  {
    filename: "player.py",
    zipPath: "pygame_rpg/player.py",
    role: "Top-down WASD movement, directional pixel sprites, sword attack hitbox, and leveling.",
    highlights: ["Axis-separated wall sliding", "4-direction animated sprite sheet", "XP scaling & stat growth"],
    content: playerPy,
  },
  {
    filename: "enemy.py",
    zipPath: "pygame_rpg/enemy.py",
    role: "Enemy chase AI, knockback physics, respawning, and the Shadow Warden boss encounter.",
    highlights: ["Euclidean aggro radius", "Knockback decay & hit flash", "Slime, Wolf, Knight & Boss classes"],
    content: enemyPy,
  },
  {
    filename: "npc.py",
    zipPath: "pygame_rpg/npc.py",
    role: "Non-player characters with multi-line dialogues, quest handoffs, and merchant inventories.",
    highlights: ["Elder Rowan (Quest)", "Merchant Lyra (Shop)", "Scout Kael & Chronicler Vey"],
    content: npcPy,
  },
  {
    filename: "inventory.py",
    zipPath: "pygame_rpg/inventory.py",
    role: "Stackable inventory, consumable healing items, equippable weapons/armor, and gold.",
    highlights: ["ITEM_CATALOG definitions", "Attack & defense equipment bonuses", "Dict serialization"],
    content: inventoryPy,
  },
  {
    filename: "quest.py",
    zipPath: "pygame_rpg/quest.py",
    role: "Quest progression tracking for kill objectives, turn-ins, and item/XP/gold rewards.",
    highlights: ["3-stage RPG quest chain", "Kill event tracking", "Reward distribution"],
    content: questPy,
  },
  {
    filename: "map.py",
    zipPath: "pygame_rpg/map.py",
    role: "3 interconnected tile-based maps with procedural tile art, portals, and healing shrines.",
    highlights: ["Willowbrook Village, Whispering Woods, Obsidian Ruin", "Rect collision lookup", "Map transition portals"],
    content: mapPy,
  },
  {
    filename: "save_system.py",
    zipPath: "pygame_rpg/save_system.py",
    role: "JSON persistence saving player stats, map position, inventory, quests, and defeated bosses.",
    highlights: ["savegame.json read/write", "Safe JSON error handling", "Full world state restore"],
    content: saveSystemPy,
  },
  {
    filename: "requirements.txt",
    zipPath: "pygame_rpg/requirements.txt",
    role: "Python dependency manifest for installing Pygame.",
    highlights: ["pygame>=2.5.0"],
    content: requirementsTxt,
  },
  {
    filename: "README.md",
    zipPath: "pygame_rpg/README.md",
    role: "Project documentation, folder tree, installation commands, and keyboard controls.",
    highlights: ["Quick-start commands", "Folder structure overview", "Control bindings"],
    content: readmeMd,
  },
];
