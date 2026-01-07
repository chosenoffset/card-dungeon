import {Component, inject} from '@angular/core';
import {CommonModule} from '@angular/common';
import {GameStateService} from '../game-state/game-state.service';

@Component({
  selector: 'app-action-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './action-modal.component.html',
  styleUrls: ['./action-modal.component.css']
})
export class ActionModalComponent {
  private gameState = inject(GameStateService);

  // Expose observables for template
  readonly pendingAction$ = this.gameState.pendingAction$;
  readonly player$ = this.gameState.player$;

  get hasInventorySpace(): boolean {
    return this.gameState.playerHasInventorySpace();
  }

  usePotion(): void {
    this.gameState.resolveAction('use');
  }

  storePotion(): void {
    this.gameState.resolveAction('store');
  }

  equipWeapon(): void {
    this.gameState.resolveAction('equip');
  }

  ignoreWeapon(): void {
    this.gameState.resolveAction('ignore');
  }

  escape(): void {
    this.gameState.resolveAction('escape');
  }

  continueDelving(): void {
    this.gameState.resolveAction('continue');
  }
}
