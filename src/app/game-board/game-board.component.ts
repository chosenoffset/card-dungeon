import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {CardComponent} from '../card/card.component';
import {Card} from '../card/card.model';
import {Subject} from 'rxjs';
import {takeUntil} from 'rxjs/operators';
import {PlayerStatusComponent} from '../player/player-status.component';
import {GameStateService} from '../game-state/game-state.service';
import {GamePhase} from '../game-state/game-state.model';
import {ActionModalComponent} from '../modal/action-modal.component';

@Component({
  selector: 'game-board',
  imports: [
    CommonModule,
    CardComponent,
    PlayerStatusComponent,
    ActionModalComponent
  ],
  templateUrl: './game-board.component.html',
  styleUrls: ['./game-board.component.css']
})
export class GameBoardComponent implements OnInit, OnDestroy {
  private gameState = inject(GameStateService);
  private destroy$ = new Subject<void>();

  // Expose observables for template (async pipe)
  protected readonly phase$ = this.gameState.phase$;
  protected readonly player$ = this.gameState.player$;
  protected readonly room$ = this.gameState.room$;
  protected readonly message$ = this.gameState.message$;
  protected readonly roomNumber$ = this.gameState.roomNumber$;
  protected readonly cardsFlippedThisRoom$ = this.gameState.cardsFlippedThisRoom$;
  protected readonly canClearRoom$ = this.gameState.canClearRoom$;
  protected readonly discardCount$ = this.gameState.discardCount$;

  // Expose enum for template
  protected readonly GamePhase = GamePhase;

  ngOnInit(): void {
    // Example of subscription with proper cleanup
    // In this simple case, we don't have any side effects to subscribe to
    // but this demonstrates the pattern
  }

  startGame(): void {
    this.gameState.startGame();
  }

  onFlipCard(card: Card): void {
    this.gameState.flipCard(card).pipe(
      takeUntil(this.destroy$)
    ).subscribe();
  }

  clearRoom(): void {
    this.gameState.clearRoom();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
