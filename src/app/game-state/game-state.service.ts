import {inject, Injectable} from '@angular/core';
import {BehaviorSubject, combineLatest, Observable, of} from 'rxjs';
import {distinctUntilChanged, filter, map, shareReplay, switchMap, take} from 'rxjs/operators';
import {Card, Rank, Suit} from '../card/card.model';
import {CardService} from '../card/card.service';
import {WeaponBase, WeaponCombatData} from '../card/weapon.model';
import {GamePhase, GameState, INITIAL_GAME_STATE, PendingAction} from './game-state.model';

@Injectable({
  providedIn: 'root'
})
export class GameStateService {
  private cardService = inject(CardService);

  // Private state subjects
  private stateSubject = new BehaviorSubject<GameState>(INITIAL_GAME_STATE);
  private pendingActionSubject = new BehaviorSubject<PendingAction | null>(null);

  // Public state observables
  readonly state$ = this.stateSubject.asObservable();
  readonly pendingAction$ = this.pendingActionSubject.asObservable();

  // Selectors for specific state slices
  readonly phase$ = this.state$.pipe(
    map(s => s.phase),
    distinctUntilChanged()
  );

  readonly player$ = this.state$.pipe(
    map(s => s.player),
    shareReplay(1)
  );

  readonly room$ = this.state$.pipe(
    map(s => s.room)
  );

  readonly message$ = this.state$.pipe(
    map(s => s.message)
  );

  readonly roomNumber$ = this.state$.pipe(
    map(s => s.roomNumber),
    distinctUntilChanged()
  );

  readonly cardsFlippedThisRoom$ = this.state$.pipe(
    map(s => s.cardsFlippedThisRoom),
    distinctUntilChanged()
  );

  // Derived state - demonstrates combineLatest
  readonly canClearRoom$ = combineLatest([
    this.cardsFlippedThisRoom$,
    this.phase$,
    this.pendingAction$
  ]).pipe(
    map(([flipped, phase, pending]) =>
      flipped >= 6 && phase === GamePhase.PLAYING && pending === null
    )
  );

  readonly deckRemaining$ = this.state$.pipe(
    map(() => this.cardService.getRemainingCount()),
    distinctUntilChanged()
  );

  readonly discardCount$ = this.state$.pipe(
    map(() => this.cardService.getDiscardCount()),
    distinctUntilChanged()
  );

  startGame(): void {
    // Synchronous deck generation - no need to fake async
    this.cardService.generateDeck();
    const room = this.cardService.drawCards(9);

    this.updateState({
      ...INITIAL_GAME_STATE,
      phase: GamePhase.PLAYING,
      room,
      roomNumber: 1,
      message: 'Flip a card to begin...'
    });
  }

  flipCard(card: Card): Observable<void> {
    if (card.isFaceUp()) {
      return of(void 0);
    }

    card.setFaceUp(true);
    const currentState = this.stateSubject.value;
    this.updateState({
      cardsFlippedThisRoom: currentState.cardsFlippedThisRoom + 1
    });

    if (card.getRank() === Rank.ACE) {
      return this.promptWeaponChoice(card).pipe(
        switchMap(choice => {
          this.resolveWeaponChoice(card as WeaponBase, choice);
          return of(void 0);
        })
      );
    }

    if (card.getRank() === Rank.JOKER) {
      return this.promptEscapeChoice(card).pipe(
        switchMap(choice => {
          this.resolveEscapeChoice(choice);
          return of(void 0);
        })
      );
    }

    if (card.getSuit() === Suit.HEARTS) {
      return this.promptPotionChoice(card).pipe(
        switchMap(choice => {
          this.resolvePotionChoice(card, choice);
          return of(void 0);
        })
      );
    }

    this.resolveCard(card);
    return of(void 0);
  }

  private promptWeaponChoice(card: Card): Observable<'equip' | 'ignore'> {
    const action: PendingAction = {
      type: 'weapon',
      card,
      weapon: card as WeaponBase
    };
    this.pendingActionSubject.next(action);

    return this.pendingAction$.pipe(
      filter(a => a === null),
      take(1),
      map(() => action.choice as 'equip' | 'ignore')
    );
  }

  private promptPotionChoice(card: Card): Observable<'use' | 'store'> {
    const action: PendingAction = {
      type: 'potion',
      card
    };
    this.pendingActionSubject.next(action);

    return this.pendingAction$.pipe(
      filter(a => a === null),
      take(1),
      map(() => action.choice as 'use' | 'store')
    );
  }

  private promptEscapeChoice(card: Card): Observable<'escape' | 'continue'> {
    const action: PendingAction = {
      type: 'escape',
      card
    };
    this.pendingActionSubject.next(action);

    return this.pendingAction$.pipe(
      filter(a => a === null),
      take(1),
      map(() => action.choice as 'escape' | 'continue')
    );
  }

  resolveAction(choice: 'use' | 'store' | 'equip' | 'ignore' | 'escape' | 'continue'): void {
    const pending = this.pendingActionSubject.value;
    if (!pending) return;

    pending.choice = choice;
    this.pendingActionSubject.next(null);
  }

  private resolveWeaponChoice(weapon: WeaponBase, choice: 'equip' | 'ignore'): void {
    if (choice === 'equip') {
      const currentState = this.stateSubject.value;
      this.updateState({
        player: {
          ...currentState.player,
          weapon
        },
        message: `Equipped ${weapon.name}!`
      });
    } else {
      this.updateState({
        message: 'Weapon ignored.'
      });
    }
  }

  private resolvePotionChoice(card: Card, choice: 'use' | 'store'): void {
    const currentState = this.stateSubject.value;
    const potionValue = card.getValue();

    if (choice === 'use') {
      const newHp = Math.min(currentState.player.hp + potionValue, currentState.player.maxHp);
      this.updateState({
        player: {
          ...currentState.player,
          hp: newHp
        },
        message: `Used potion! Healed ${potionValue} HP.`
      });
    } else {
      if (currentState.player.inventory.length < 2) {
        this.updateState({
          player: {
            ...currentState.player,
            inventory: [...currentState.player.inventory, card]
          },
          message: `Potion stored in inventory.`
        });
      } else {
        this.updateState({
          message: 'Inventory full! Potion discarded.'
        });
      }
    }
  }

  private resolveEscapeChoice(choice: 'escape' | 'continue'): void {
    if (choice === 'escape') {
      const currentState = this.stateSubject.value;
      this.updateState({
        phase: GamePhase.ESCAPED,
        message: `You escaped with ${currentState.player.gold} gold!`
      });
    } else {
      this.updateState({
        message: 'You continue delving deeper...'
      });
    }
  }

  private resolveCard(card: Card): void {
    switch (card.getSuit()) {
      case Suit.CLUBS:
        this.resolveMonster(card);
        break;
      case Suit.SPADES:
        this.resolveTrap(card);
        break;
      case Suit.DIAMONDS:
        this.resolveTreasure(card);
        break;
    }

    this.checkGameOver();
  }

  private resolveMonster(card: Card): void {
    const currentState = this.stateSubject.value;
    const monsterValue = card.getValue();
    const monsterType = this.getMonsterType(card);
    const display = card.getDisplay();

    // Roll combat
    const roll = this.rollDie();

    let weaponData: WeaponCombatData = {
      goldBonus: 0,
      healBonus: 0,
      trapPenalty: 0,
      combatBonus: 0
    };

    if (currentState.player.weapon) {
      weaponData = currentState.player.weapon.getCombatData();
    }

    const cursePenalty = currentState.player.curse;
    const total = roll + weaponData.combatBonus - cursePenalty;
    const damageTaken = Math.max(0, monsterValue - total);

    // Weapon bonuses on kill
    const healedFromWeapon = damageTaken === 0 ? weaponData.healBonus : 0;
    const goldBonus = damageTaken === 0 ? weaponData.goldBonus : 0;

    const newHp = currentState.player.hp - damageTaken + healedFromWeapon;
    const newGold = currentState.player.gold + goldBonus;

    // Build message
    const monsterName = monsterType.charAt(0).toUpperCase() + monsterType.slice(1);
    let msg = `${display} ${monsterName}! Roll: ${roll}`;
    if (weaponData.combatBonus > 0) {
      msg += ` +${weaponData.combatBonus} weapon`;
    }
    if (cursePenalty) msg += ` -${cursePenalty} curse`;
    msg += ` = ${total} vs ${monsterValue}.`;

    if (damageTaken > 0) {
      msg += ` You take ${damageTaken} damage!`;
    } else {
      msg += ` Victory!`;
    }

    if (healedFromWeapon > 0) msg += ` Healed ${healedFromWeapon}.`;
    if (goldBonus > 0) msg += ` +${goldBonus} gold.`;

    this.updateState({
      player: {
        ...currentState.player,
        hp: newHp,
        gold: newGold
      },
      message: msg,
      lastRoll: roll
    });
  }

  private resolveTrap(card: Card): void {
    const currentState = this.stateSubject.value;
    const trapValue = card.getValue();
    const display = card.getDisplay();

    let trapPenalty = 0;
    if (currentState.player.weapon) {
      trapPenalty = currentState.player.weapon.getCombatData().trapPenalty;
    }

    const damage = Math.max(0, trapValue + trapPenalty);
    const newHp = currentState.player.hp - damage;

    let msg = `${display} Trap! ${trapValue} damage`;
    if (trapPenalty > 0) {
      msg += ` +${trapPenalty} increased trap damage!`;
    }
    msg += ` = ${damage} damage taken!`;

    this.updateState({
      player: {
        ...currentState.player,
        hp: newHp
      },
      message: msg
    });
  }

  private resolveTreasure(card: Card): void {
    const currentState = this.stateSubject.value;
    const treasureValue = card.getValue();
    const display = card.getDisplay();

    const newGold = currentState.player.gold + treasureValue;

    this.updateState({
      player: {
        ...currentState.player,
        gold: newGold
      },
      message: `${display} Treasure! +${treasureValue} gold.`
    });
  }

  clearRoom(): void {
    const currentState = this.stateSubject.value;
    const carryOver = currentState.room.filter(c => !c.isFaceUp());

    // Discard face-up cards
    const toDiscard = currentState.room.filter(c => c.isFaceUp());
    if (toDiscard.length > 0) {
      this.cardService.discardCards(toDiscard);
    }

    // Draw new cards to fill room to 9
    const needed = 9 - carryOver.length;
    const newCards = this.cardService.drawCards(needed);

    this.updateState({
      room: [...carryOver, ...newCards],
      roomNumber: currentState.roomNumber + 1,
      cardsFlippedThisRoom: 0,
      message: `Room ${currentState.roomNumber + 1} - Flip 6 cards to continue.`
    });
  }

  useInventoryPotion(slotIndex: number): void {
    const currentState = this.stateSubject.value;
    if (slotIndex < 0 || slotIndex >= currentState.player.inventory.length) {
      return;
    }

    const potion = currentState.player.inventory[slotIndex];
    const potionValue = potion.getValue();
    const newHp = Math.min(currentState.player.hp + potionValue, currentState.player.maxHp);
    const newInventory = currentState.player.inventory.filter((_, i) => i !== slotIndex);

    this.updateState({
      player: {
        ...currentState.player,
        hp: newHp,
        inventory: newInventory
      },
      message: `Used inventory potion! Healed ${potionValue} HP.`
    });
  }

  private checkGameOver(): void {
    const currentState = this.stateSubject.value;
    if (currentState.player.hp <= 0) {
      this.updateState({
        phase: GamePhase.DEAD,
        message: `You died in room ${currentState.roomNumber} with ${currentState.player.gold} gold.`
      });
    }
  }

  private getMonsterType(card: Card): string {
    const value = card.getValue();
    if (value <= 5) return 'goblin';
    if (value <= 9) return 'orc';
    return 'dragon';
  }

  private rollDie(): number {
    return Math.floor(Math.random() * 6) + 1;
  }

  private updateState(partial: Partial<GameState>): void {
    const current = this.stateSubject.value;
    this.stateSubject.next({...current, ...partial});
  }

  public playerHasInventorySpace(): boolean {
    const currentState = this.stateSubject.value;
    return currentState.player.inventory.length < 2;
  }
}
