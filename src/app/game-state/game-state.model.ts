import {Card} from '../card/card.model';
import {WeaponBase} from '../card/weapon.model';

export enum GamePhase {
  READY = 'ready',
  PLAYING = 'playing',
  ESCAPED = 'escaped',
  DEAD = 'dead'
}

export interface PlayerState {
  hp: number;
  maxHp: number;
  gold: number;
  weapon: WeaponBase | null;
  inventory: Card[];
  curse: number;
  poison: number;
}

export type PendingActionType = 'potion' | 'weapon' | 'escape';

export interface PendingAction {
  type: PendingActionType;
  card: Card;
  weapon?: WeaponBase;
  choice?: 'use' | 'store' | 'equip' | 'ignore' | 'escape' | 'continue';
}

export interface GameState {
  phase: GamePhase;
  player: PlayerState;
  room: Card[];
  roomNumber: number;
  cardsFlippedThisRoom: number;
  message: string;
  lastRoll: number | null;
}

export const INITIAL_PLAYER_STATE: PlayerState = {
  hp: 20,
  maxHp: 20,
  gold: 0,
  weapon: null,
  inventory: [],
  curse: 0,
  poison: 0
};

export const INITIAL_GAME_STATE: GameState = {
  phase: GamePhase.READY,
  player: INITIAL_PLAYER_STATE,
  room: [],
  roomNumber: 0,
  cardsFlippedThisRoom: 0,
  message: 'Enter the dungeon...',
  lastRoll: null
};
