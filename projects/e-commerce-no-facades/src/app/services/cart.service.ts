import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { Product } from '../models/product.interface';

interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: CartItem[] = [];

  addToCart(product: Product, quantity: number): Observable<void> {
    if (quantity <= 0) {
      return throwError(() => new Error('Quantity must be greater than 0')).pipe(delay(200));
    }

    if (!product.inStock) {
      return throwError(() => new Error('Product is out of stock')).pipe(delay(200));
    }

    const existingItem = this.cart.find(item => item.product.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.cart.push({ product, quantity });
    }

    console.log('Cart updated:', this.cart);
    return of(void 0).pipe(delay(500));
  }

  getCartTotal(): Observable<number> {
    const total = this.cart.reduce((sum, item) => {
      return sum + (item.product.price * item.quantity);
    }, 0);

    return of(total).pipe(delay(300));
  }

  getCart(): CartItem[] {
    return [...this.cart];
  }

  clearCart(): void {
    this.cart = [];
  }
}
