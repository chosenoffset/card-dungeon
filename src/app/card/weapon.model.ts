import {Card, Rank, Suit} from './card.model';

export interface WeaponCombatData {
  combatBonus: number;
  healBonus: number;
  goldBonus: number;
  trapPenalty: number;
}

export abstract class WeaponBase extends Card {
  protected combatBonus: number;
  protected _name: string

  protected constructor(suit: Suit, name: string, combatBonus: number) {
    super('', suit, Rank.ACE)
    this._name = name;
    this.combatBonus = combatBonus;
  }

  abstract getCombatData(): WeaponCombatData;

  get name(): string {
    return this._name;
  }
}

export class GoldenDagger extends WeaponBase {
  private readonly goldBonus: number

  public constructor() {
    super(Suit.DIAMONDS, "Golden Dagger", 1);
    this.goldBonus = 1;
  }

  public override getCombatData(): WeaponCombatData {
    return {
      combatBonus: this.combatBonus,
      healBonus: 0,
      goldBonus: this.goldBonus,
      trapPenalty: 0,
    }
  }
}

export class BoneClub extends WeaponBase {
  public constructor() {
    super(Suit.CLUBS, "Bone Club", 2);
  }

  public override getCombatData(): WeaponCombatData {
    return {
      combatBonus: this.combatBonus,
      healBonus: 0,
      goldBonus: 0,
      trapPenalty: 0
    }
  }
}

export class BlessedMace extends WeaponBase {
  private readonly healBonus: number;

  public constructor() {
    super(Suit.HEARTS, "Blessed Mace", 1);
    this.healBonus = 2;
  }

  public override getCombatData(): WeaponCombatData {
    return {
      combatBonus: this.combatBonus,
      healBonus: this.healBonus,
      goldBonus: 0,
      trapPenalty: 0
    }
  }
}

export class ShadowBlade extends WeaponBase {
  private readonly penalty: number;

  public constructor() {
    super(Suit.SPADES, "Shadow Blade", 3);
    this.penalty = 2;
  }

  public override getCombatData(): WeaponCombatData {
    return {
      combatBonus: this.combatBonus,
      healBonus: 0,
      goldBonus: 0,
      trapPenalty: this.penalty
    }
  }
}
