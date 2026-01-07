import {Injectable} from '@angular/core';
import {Card, Rank, Suit, VALUES} from './card.model';
import {Dragon, Goblin, Orc} from './monstermodel';
import {BlessedMace, BoneClub, GoldenDagger, ShadowBlade} from './weapon.model';

@Injectable({
  providedIn: 'root'
})
export class CardService {
  private deck: Card[] = [];
  private discard: Card[] = [];

  public generateDeck(): Card[] {
    const cards: Card[] = [];
    let id = 0;

    //Add Monsters
    for (const rank in Rank) {
      if (rank === 'ACE' || rank === 'JOKER') {
        continue;
      }

      const rankValue = Rank[rank as keyof typeof Rank];
      const cardValue = VALUES[rankValue];

      if (cardValue <= 5) {
        let goblin = new Goblin(rankValue)
        cards.push(goblin)
      } else if (cardValue <= 9) {
        let orc = new Orc(rankValue)
        cards.push(orc)
      } else {
        let dragon = new Dragon(rankValue)
        cards.push(dragon)
      }
    }

    //Add Potions
    for (const rank in Rank) {
      if (rank === 'ACE') {
        continue;
      }

      if (rank === 'JOKER') {
        continue;
      }

      cards.push(new Card('', Suit.HEARTS, Rank[rank as keyof typeof Rank]))
    }

    //Add Treasure
    for (const rank in Rank) {
      if (rank === 'ACE') {
        continue;
      }

      if (rank === 'JOKER') {
        continue;
      }

      cards.push(new Card('', Suit.DIAMONDS, Rank[rank as keyof typeof Rank]))
    }

    //Add Traps
    for (const rank in Rank) {
      if (rank === 'ACE') {
        continue;
      }

      if (rank === 'JOKER') {
        continue;
      }

      cards.push(new Card('', Suit.SPADES, Rank[rank as keyof typeof Rank]))
    }

    cards.push(new GoldenDagger());
    cards.push(new BoneClub());
    cards.push(new BlessedMace());
    cards.push(new ShadowBlade());

    cards.push(new Card('joker1', Suit.SPADES, Rank.JOKER));
    cards.push(new Card('joker2', Suit.SPADES, Rank.JOKER));

    this.deck = this.shuffle(cards);
    this.discard = [];

    return this.deck;
  }

  public drawCards(count: number): Card[] {
    if (this.deck.length < count && this.discard.length > 0) {
      this.deck = [...this.deck, ...this.shuffle(this.discard)];
      this.discard = [];
    }

    const drawn = this.deck.splice(0, Math.min(count, this.deck.length));

    for (const card of drawn) {
      card.setFaceUp(false)
    }

    return drawn;
  }

  discardCards(cards: Card[]): void {
    this.discard.push(...cards);
  }

  getRemainingCount(): number {
    return this.deck.length;
  }

  getDiscardCount(): number {
    return this.discard.length;
  }

  private shuffle<Card>(array: Card[]): Card[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}
