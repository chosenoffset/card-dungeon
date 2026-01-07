import {Component, Input, inject} from '@angular/core';
import {CommonModule} from '@angular/common';
import {PlayerState} from '../game-state/game-state.model';
import {GameStateService} from '../game-state/game-state.service';

@Component({
  selector: 'app-player-status',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './player-status.component.html',
  styleUrls: ['./player-status.component.css']
})
export class PlayerStatusComponent {
  private gameState = inject(GameStateService);

  @Input({required: true}) player!: PlayerState;
  @Input({required: true}) discardCount!: number;

  readonly deckRemaining$ = this.gameState.deckRemaining$;

  get healthPercent(): number {
    return this.player.hp / this.player.maxHp;
  }

  usePotion(slotIndex: number): void {
    // Delegate to service instead of mutating player directly
    this.gameState.useInventoryPotion(slotIndex);
  }
}
