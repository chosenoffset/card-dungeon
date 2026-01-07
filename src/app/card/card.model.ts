export enum Suit {
  HEARTS,
  DIAMONDS,
  CLUBS,
  SPADES
}

export enum Rank {
  ACE = 'Ace',
  TWO = '2',
  THREE = '3',
  FOUR = '4',
  FIVE = '5',
  SIX = '6',
  SEVEN = '7',
  EIGHT = '8',
  NINE = '9',
  TEN = '10',
  JACK = 'J',
  QUEEN = 'Q',
  KING = 'K',
  JOKER = 'Joker'
}

export enum CardType {
  MONSTER,
  POTION,
  TREASURE,
  TRAP,
  WEAPON,
  ESCAPE
}

export const VALUES: Record<Rank, number> = {
  [Rank.ACE]: 14,
  [Rank.TWO]: 2,
  [Rank.THREE]: 3,
  [Rank.FOUR]: 4,
  [Rank.FIVE]: 5,
  [Rank.SIX]: 6,
  [Rank.SEVEN]: 7,
  [Rank.EIGHT]: 8,
  [Rank.NINE]: 9,
  [Rank.TEN]: 10,
  [Rank.JACK]: 11,
  [Rank.QUEEN]: 12,
  [Rank.KING]: 13,
  [Rank.JOKER]: 0,
}

export const SYMBOLS: Record<Suit, string> = {
  [Suit.HEARTS]: '♥️',
  [Suit.DIAMONDS]: '♦️',
  [Suit.CLUBS]: '♣️',
  [Suit.SPADES]: '♠️'
};

export class Card {
  private readonly id: string;
  private readonly suit: Suit;
  private readonly rank: Rank;
  private faceUp: boolean;

  constructor(id: string, suit: Suit, rank: Rank) {
    this.id = id;
    this.suit = suit;
    this.rank = rank;
    this.faceUp = false;
  }

  public getValue(): number {
    return VALUES[this.rank]
  }

  public getType(): CardType {
    if (this.rank === Rank.JOKER) {
      return CardType.ESCAPE;
    }
    if (this.rank === Rank.ACE) {
      return CardType.WEAPON;
    }

    switch (this.suit) {
      case Suit.HEARTS:
        return CardType.POTION;
      case Suit.DIAMONDS:
        return CardType.TREASURE;
      case Suit.CLUBS:
        return CardType.MONSTER;
      case Suit.SPADES:
        return CardType.TRAP;
    }
  }

  public getRank(): Rank {
    return this.rank;
  }

  public setFaceUp(faceUp: boolean): void {
    this.faceUp = faceUp;
  }

  public isFaceUp(): boolean {
    return this.faceUp;
  }

  public getSuit(): Suit {
    return this.suit;
  }

  getDisplay(): string {
    return `${this.rank}${ SYMBOLS[this.suit]}`;
  }

  public getId(): string {
    return this.id;
  }
}
