# Eldoria: Crown of Shadows (Python + Pygame 2D RPG)

## Folder Structure
```
pygame_rpg/
├── main.py           # Game loop, state machine, HUD, audio synthesizer
├── player.py         # Player movement (WASD), directional sprites, combat, XP
├── enemy.py          # Enemy chase AI, knockback, respawns, Shadow Warden boss
├── npc.py            # NPCs, multi-line dialogue, quest givers, shopkeeper
├── inventory.py      # Item catalog, consumables, weapons/armor equipment
├── quest.py          # Quest tracking, kill objectives, XP/gold/item rewards
├── map.py            # 3 tile-based maps, portals, healing shrines, collisions
├── save_system.py    # JSON save/load system (savegame.json)
├── requirements.txt  # Pygame dependency
└── assets/           # Auto-generated WAV sound effects & BGM on first launch
```

## Quick Start
```bash
pip install -r requirements.txt
python main.py
```

## Controls
- **W A S D**: Move character
- **Space**: Sword attack
- **E**: Interact (NPCs, Portals, Healing Shrines)
- **I**: Open Inventory (Use/Equip items)
- **Q**: Open Quest Log
- **F5 / F9**: Save / Load JSON (`savegame.json`)
- **M**: Mute / Unmute audio
