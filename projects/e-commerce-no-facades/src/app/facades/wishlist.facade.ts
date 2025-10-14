import { computed, inject, Injectable, Signal } from '@angular/core';
import { Wishlist } from '../services/wishlist';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Product } from '../models/product.interface';
import { Analytics } from '../services/analytics';
import { ProductPageStore } from '../stores/product-page.store';
import { WishlistStore } from '../stores/wishlist.store';

@Injectable({
  providedIn: 'root',
})
export class WishlistFacade {
  private readonly wishlist = inject(Wishlist);
  private readonly productPageStore = inject(ProductPageStore);
  private readonly wishlistStore = inject(WishlistStore);
  private readonly analytics = inject(Analytics);

  private _selectedProductId = computed(() => this.productPageStore.product()()?.id)
  private _selectedProductIsInWishlist = computed(() => {
    const selectedProductId = this._selectedProductId();
    const productsInWishlist = this.wishlistStore.productsInWishlist()();
    if (!selectedProductId) {
      return false;
    }
    return productsInWishlist.some((p) => p === selectedProductId);
  });

  selectedProductIsInWishlist(): Signal<boolean> {
    return this._selectedProductIsInWishlist;
  }

  wishlistError(): Signal<string | null> {
    return this.wishlistStore.wishlistError();
  }

  wishlistSuccess(): Signal<string | null> {
    return this.wishlistStore.wishlistSuccess();
  }

  isAddingToWishlist(): Signal<boolean> {
    return this.wishlistStore.isAddingToWishlist();
  }

  toggleWishlist(product: Product): void {
    this.wishlistStore.setIsAddingToWishlist(true);
    this.wishlistStore.setWishlistError(null);
    this.wishlistStore.setWishlistSuccess(null);

    const isCurrentlyInWishlist = this.wishlistStore.productsInWishlist()().some((p) => p === product.id);

    const operation = isCurrentlyInWishlist
      ? this.wishlist.removeFromWishlist(product.id)
      : this.wishlist.addToWishlist(product.id);

    operation.pipe(
      tap(() => {
        this.wishlistStore.updateProductsInWishlist(products => {
          if (isCurrentlyInWishlist) {
            return products.filter(p => p !== product.id);
          } else {
            return [...products, product.id];
          }
        });

        if (!isCurrentlyInWishlist) {
          this.wishlistStore.setWishlistSuccess('Added to wishlist!');
          this.analytics.trackAddToWishlist(product.id);
        } else {
          this.wishlistStore.setWishlistSuccess('Removed from wishlist');
        }

        setTimeout(() => this.wishlistStore.setWishlistSuccess(null), 3000);
      }),
      catchError((error) => {
        this.wishlistStore.setWishlistError(error.message || 'Failed to update wishlist');
        setTimeout(() => this.wishlistStore.setWishlistError(null), 5000);
        return EMPTY;
      }),
      finalize(() => this.wishlistStore.setIsAddingToWishlist(false))
    ).subscribe();
  }
}
