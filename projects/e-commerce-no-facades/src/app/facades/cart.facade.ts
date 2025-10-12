import { inject, Injectable, Signal, signal } from '@angular/core';
import { Cart } from '../services/cart';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Product } from '../models/product.interface';

@Injectable({
  providedIn: 'root'
})
export class CartFacade {
  private cart = inject(Cart);

  private _isAddingToCart = signal<boolean>(false);

  addToCart(product: Product, quantity: number): void {
    this._isAddingToCart.set(true);

    this.cart.addToCart(product, quantity).pipe(
      tap(() => {
        alert(`Added ${quantity} ${product.name} to cart!`);
      }),
      catchError((error) => {
        alert(`Error: ${error.message}`);
        return EMPTY;
      }),
      finalize(() => this._isAddingToCart.set(false))
    ).subscribe();
  }

  isAddingToCart(): Signal<boolean> {
    return this._isAddingToCart.asReadonly();
  }
}
