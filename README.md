# Card Dungeon

A card-based dungeon crawler game built with Angular 21 and TypeScript, demonstrating modern Angular patterns and RxJS reactive state management.

## Quick Start

### Prerequisites
- Node.js (v18+ recommended)
- npm (v10+)

### Installation & Running

```bash
# Install dependencies
npm install

# Start development server
npm start
# or
ng serve
```

Open your browser to `http://localhost:4200/`

### Build

```bash
# Production build
npm run build

# Development build with watch
npm run build -- --watch
```

Build artifacts are stored in `dist/card-dungeon/`

## Game Overview

Navigate through dungeon rooms by flipping cards. Each card type has different effects:
- **♣️ Clubs**: Monsters - Roll combat with d6 + weapon bonuses
- **♥️ Hearts**: Potions - Heal HP (use immediately or store in inventory)
- **♦️ Diamonds**: Treasure - Gain gold
- **♠️ Spades**: Traps - Take damage (weapon may reduce)
- **Aces**: Weapons - Equip for combat bonuses
- **Jokers**: Escape - End run and keep your gold

Flip 6 cards to unlock the next room. Survive as long as you can!
