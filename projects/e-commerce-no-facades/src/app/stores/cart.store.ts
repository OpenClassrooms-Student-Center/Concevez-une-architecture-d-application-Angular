import { Injectable, signal, Signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CartStore {
  private _isAddingToCart = signal<boolean>(false);

  isAddingToCart(): Signal<boolean> {
    return this._isAddingToCart.asReadonly();
  }

  setIsAddingToCart(value: boolean): void {
    this._isAddingToCart.set(value);
  }
}
