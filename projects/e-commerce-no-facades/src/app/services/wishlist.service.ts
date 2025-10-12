import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private wishlist: Set<string> = new Set();

  addToWishlist(productId: string): Observable<void> {
    if (!productId) {
      return throwError(() => new Error('Product ID is required')).pipe(delay(200));
    }

    // Simulate occasional API failures
    if (Math.random() < 0.1) {
      return throwError(() => new Error('Failed to add to wishlist. Please try again.')).pipe(delay(500));
    }

    this.wishlist.add(productId);
    console.log('Product added to wishlist:', productId);
    return of(void 0).pipe(delay(400));
  }

  removeFromWishlist(productId: string): Observable<void> {
    if (!productId) {
      return throwError(() => new Error('Product ID is required')).pipe(delay(200));
    }

    this.wishlist.delete(productId);
    console.log('Product removed from wishlist:', productId);
    return of(void 0).pipe(delay(300));
  }

  isInWishlist(productId: string): Observable<boolean> {
    const isInList = this.wishlist.has(productId);
    return of(isInList).pipe(delay(250));
  }

  getWishlist(): Set<string> {
    return new Set(this.wishlist);
  }

  clearWishlist(): void {
    this.wishlist.clear();
  }
}
