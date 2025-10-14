import { inject, Injectable, Signal } from '@angular/core';
import { Cart } from '../services/cart';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Product } from '../models/product.interface';
import { CartStore } from '../stores/cart.store';

@Injectable({
  providedIn: 'root'
})
export class CartFacade {
  private cart = inject(Cart);
  private cartStore = inject(CartStore);

  addToCart(product: Product, quantity: number): void {
    this.cartStore.setIsAddingToCart(true);

    this.cart.addToCart(product, quantity).pipe(
      tap(() => {
        alert(`Added ${quantity} ${product.name} to cart!`);
      }),
      catchError((error) => {
        alert(`Error: ${error.message}`);
        return EMPTY;
      }),
      finalize(() => this.cartStore.setIsAddingToCart(false))
    ).subscribe();
  }

  isAddingToCart(): Signal<boolean> {
    return this.cartStore.isAddingToCart();
  }
}
