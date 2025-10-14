import { computed, inject, Injectable, Signal, signal } from '@angular/core';
import { Wishlist } from '../services/wishlist';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Product } from '../models/product.interface';
import { Analytics } from '../services/analytics';
import { ProductPageStore } from '../stores/product-page.store';

@Injectable({
  providedIn: 'root',
})
export class WishlistFacade {
  private readonly wishlist = inject(Wishlist);
  private readonly productPageStore = inject(ProductPageStore);
  private readonly analytics = inject(Analytics);

  private _productsInWishlist = signal<string[]>([]);
  private _selectedProductId = computed(() => this.productPageStore.product()()?.id)
  private _selectedProductIsInWishlist = computed(() => {
    const selectedProductId = this._selectedProductId();
    const productsInWishlist = this._productsInWishlist();
    if (!selectedProductId) {
      return false;
    }
    return productsInWishlist.some((p) => p === selectedProductId);
  });
  private _isAddingToWishlist = signal<boolean>(false);
  private _wishlistError = signal<string | null>(null);
  private _wishlistSuccess = signal<string | null>(null);

  selectedProductIsInWishlist(): Signal<boolean> {
    return this._selectedProductIsInWishlist;
  }

  wishlistError(): Signal<string | null> {
    return this._wishlistError.asReadonly();
  }

  wishlistSuccess(): Signal<string | null> {
    return this._wishlistSuccess.asReadonly();
  }

  isAddingToWishlist(): Signal<boolean> {
    return this._isAddingToWishlist.asReadonly();
  }

  toggleWishlist(product: Product): void {
    this._isAddingToWishlist.set(true);
    this._wishlistError.set(null);
    this._wishlistSuccess.set(null);

    const isCurrentlyInWishlist = this._productsInWishlist().some((p) => p === product.id);

    const operation = isCurrentlyInWishlist
      ? this.wishlist.removeFromWishlist(product.id)
      : this.wishlist.addToWishlist(product.id);

    operation.pipe(
      tap(() => {
        this._productsInWishlist.update(products => {
          if (isCurrentlyInWishlist) {
            return products.filter(p => p !== product.id);
          } else {
            return [...products, product.id];
          }
        });

        if (!isCurrentlyInWishlist) {
          this._wishlistSuccess.set('Added to wishlist!');
          this.analytics.trackAddToWishlist(product.id);
        } else {
          this._wishlistSuccess.set('Removed from wishlist');
        }

        setTimeout(() => this._wishlistSuccess.set(null), 3000);
      }),
      catchError((error) => {
        this._wishlistError.set(error.message || 'Failed to update wishlist');
        setTimeout(() => this._wishlistError.set(null), 5000);
        return EMPTY;
      }),
      finalize(() => this._isAddingToWishlist.set(false))
    ).subscribe();
  }
}
