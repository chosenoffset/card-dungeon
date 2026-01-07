import {Card, Rank, Suit} from './card.model';


export class MonsterBase extends Card {
  constructor(suit: Suit, rank: Rank) {
    super('', suit, rank);
  }
}

export class Goblin extends MonsterBase {
  constructor(rank: Rank) {
    super(Suit.CLUBS, rank);
  }
}

export class Orc extends MonsterBase {
  constructor(rank: Rank) {
    super(Suit.CLUBS, rank);
  }
}

export class Dragon extends MonsterBase{
  constructor(rank: Rank) {
    super(Suit.CLUBS, rank);
  }
}
