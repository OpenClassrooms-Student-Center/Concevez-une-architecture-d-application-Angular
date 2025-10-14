import { Injectable, signal, Signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class WishlistStore {
  private _productsInWishlist = signal<string[]>([]);
  private _isAddingToWishlist = signal<boolean>(false);
  private _wishlistError = signal<string | null>(null);
  private _wishlistSuccess = signal<string | null>(null);

  productsInWishlist(): Signal<string[]> {
    return this._productsInWishlist.asReadonly();
  }

  isAddingToWishlist(): Signal<boolean> {
    return this._isAddingToWishlist.asReadonly();
  }

  wishlistError(): Signal<string | null> {
    return this._wishlistError.asReadonly();
  }

  wishlistSuccess(): Signal<string | null> {
    return this._wishlistSuccess.asReadonly();
  }

  setIsAddingToWishlist(value: boolean): void {
    this._isAddingToWishlist.set(value);
  }

  setWishlistError(error: string | null): void {
    this._wishlistError.set(error);
  }

  setWishlistSuccess(message: string | null): void {
    this._wishlistSuccess.set(message);
  }

  updateProductsInWishlist(updateFn: (products: string[]) => string[]): void {
    this._productsInWishlist.update(updateFn);
  }
}
