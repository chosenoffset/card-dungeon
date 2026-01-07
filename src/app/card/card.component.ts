import {CommonModule} from '@angular/common';
import {Component, EventEmitter, Input, Output} from '@angular/core';
import {Card, Rank, Suit, SYMBOLS} from './card.model';

@Component({
  selector: 'card',
  imports: [CommonModule],
  templateUrl: 'card.component.html',
  styleUrls: ['card.component.css']
})
export class CardComponent {
  @Input({required:true}) card!: Card;
  @Output() flip = new EventEmitter<Card>();

  getTypeLabel(): string {
    const labels: Record<string, string> = {
      monster: 'Monster',
      potion: 'Potion',
      treasure: 'Treasure',
      trap: 'Trap',
      weapon: 'Weapon',
      escape: 'Escape'
    };
    return labels[this.card.getType()] || '';
  }

  onFlip(): void {
    if (!this.card.isFaceUp()) {
      this.flip.emit(this.card);
    }
  }

  protected readonly Suit = Suit;
  protected readonly Rank = Rank;
  protected readonly SYMBOLS = SYMBOLS;
}
