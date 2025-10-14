import { computed, inject, Injectable, Signal } from '@angular/core';
import { ProductApi } from '../services/product-api';
import { ProductPageStore } from '../stores/product-page.store';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Product } from '../models/product.interface';
import { Analytics } from '../services/analytics';
import { Auth } from '../services/auth';
import { WishlistFacade } from './wishlist.facade';
import { RecommendationsFacade } from './recommendations.facade';

@Injectable({
  providedIn: 'root',
})
export class ProductPageFacade {
  private readonly productApi = inject(ProductApi);
  private readonly analytics = inject(Analytics);
  private readonly auth = inject(Auth);
  private readonly wishlistFacade = inject(WishlistFacade);
  private readonly recommendationsFacade = inject(RecommendationsFacade);
  private readonly productPageStore = inject(ProductPageStore);

  private _finalPrice = computed(() => {
    const prod = this.productPageStore.product()();
    if (!prod) return 0;

    let price = prod.price;
    const qty = this.productPageStore.quantity()();

    if (this.auth.currentUser().isLoyaltyMember) {
      price = price * 0.9;
    }

    if (qty >= 5) {
      price = price * 0.95;
    }

    const finalPrice = price * qty;

    if (prod.id) {
      this.analytics.trackPriceCalculation(prod.id, finalPrice);
    }

    return finalPrice;
  });

  private _discountApplied = computed(() => {
    const prod = this.productPageStore.product()();
    if (!prod) return '';

    const discounts: string[] = [];
    if (this.auth.currentUser().isLoyaltyMember) {
      discounts.push('Loyalty Member (10% off)');
    }
    if (this.productPageStore.quantity()() >= 5) {
      discounts.push('Bulk Order (5% off)');
    }

    return discounts.length > 0 ? discounts.join(', ') : 'No discounts applied';
  });

  productWithId(productId: string): Signal<Product | null> {
    if (this.productPageStore.product()()?.id !== productId) {
      this.loadProduct(productId);
    }
    return this.productPageStore.product();
  }

  stockLevel(): Signal<number> {
    return this.productPageStore.stockLevel();
  }

  isLoadingProduct(): Signal<boolean> {
    return this.productPageStore.isLoadingProduct();
  }

  isLoadingStock(): Signal<boolean> {
    return this.productPageStore.isLoadingStock();
  }

  productError(): Signal<string | null> {
    return this.productPageStore.productError();
  }

  quantity(): Signal<number> {
    return this.productPageStore.quantity();
  }

  increaseQuantity(): void {
    this.productPageStore.updateQuantity(q => q + 1);
  }

  decreaseQuantity(): void {
    this.productPageStore.updateQuantity(q => Math.max(1, q - 1));
  }

  finalPrice(): Signal<number> {
    return this._finalPrice;
  }

  discountApplied(): Signal<string> {
    return this._discountApplied;
  }

  private loadProduct(productId: string): void {
    this.productPageStore.setIsLoadingProduct(true);
    this.productPageStore.setProductError(null);

    this.productApi.getProduct(productId).pipe(
      tap((product) => {
        this.productPageStore.setProduct(product);
        this.analytics.trackProductView(product.id);
        this.loadStockLevel(product.id);
        this.recommendationsFacade.loadRecommendations(product.category);
        this.wishlistFacade.selectProduct(productId);
      }),
      catchError((error) => {
        this.productPageStore.setProductError(error.message || 'Failed to load product');
        console.error('Error loading product:', error);
        return EMPTY;
      }),
      finalize(() => this.productPageStore.setIsLoadingProduct(false))
    ).subscribe();
  }

  private loadStockLevel(productId: string): void {
    this.productPageStore.setIsLoadingStock(true);

    this.productApi.checkStock(productId).pipe(
      tap((stock) => this.productPageStore.setStockLevel(stock)),
      catchError((error) => {
        console.error('Error loading stock:', error);
        return EMPTY;
      }),
      finalize(() => this.productPageStore.setIsLoadingStock(false))
    ).subscribe();
  }
}
