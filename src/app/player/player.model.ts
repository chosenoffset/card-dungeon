import {Card} from '../card/card.model';
import {WeaponBase} from '../card/weapon.model';

export class Player {
  private _hp: number;
  private _maxHp: number;
  private _gold: number;
  private _weapon: WeaponBase | null;
  private _inventory: Card[];
  private _curse: number;
  private _poison: number;

  constructor() {
    this._hp = 20;
    this._maxHp = 20;
    this._gold = 0;
    this._weapon = null;
    this._inventory = [];
    this._curse = 0;
    this._poison = 0;
  }

  get hp(): number {
    return this._hp;
  }

  set hp(value: number) {
    this._hp = value;
  }

  get maxHp(): number {
    return this._maxHp;
  }

  set maxHp(value: number) {
    this._maxHp = value;
  }

  get gold(): number {
    return this._gold;
  }

  set gold(value: number) {
    this._gold = value;
  }

  get weapon(): WeaponBase | null {
    return this._weapon;
  }

  set weapon(value: WeaponBase | null) {
    this._weapon = value;
  }

  get inventory(): Card[] {
    return this._inventory;
  }

  set inventory(value: Card[]) {
    this._inventory = value;
  }

  get curse(): number {
    return this._curse;
  }

  set curse(value: number) {
    this._curse = value;
  }

  get poison(): number {
    return this._poison;
  }

  set poison(value: number) {
    this._poison = value;
  }

  public useInventoryPotion(slotIndex: number): void {
    if (this._inventory.length > 0 && this._inventory[slotIndex] !== null) {
      this._hp += this._inventory[slotIndex].getValue();
      this._inventory.splice(slotIndex, 1);
    }
  }

  public storePotion(card: Card): void {
    if (this._inventory.length < 2) {
      this._inventory.push(card);
    }
  }

  public usePotion(card: Card): void {
    this._hp += card.getValue();
  }

  public equipWeapon(card: Card): void {
    this._weapon = card as WeaponBase;
  }
}
