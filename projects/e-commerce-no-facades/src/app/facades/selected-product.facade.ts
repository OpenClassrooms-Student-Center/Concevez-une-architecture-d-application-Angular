import { computed, inject, Injectable, Signal, signal } from '@angular/core';
import { ProductApi } from '../services/product-api';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Product } from '../models/product.interface';
import { Recommendations } from '../services/recommendations';
import { Analytics } from '../services/analytics';
import { Auth } from '../services/auth';
import { WishlistFacade } from './wishlist.facade';

@Injectable({
  providedIn: 'root',
})
export class SelectedProductFacade {
  private readonly productApi = inject(ProductApi);
  private readonly recommendations = inject(Recommendations);
  private readonly analytics = inject(Analytics);
  private readonly auth = inject(Auth);
  private readonly wishlistFacade = inject(WishlistFacade);

  private _isLoadingProduct = signal<boolean>(false)
  private _productError = signal<string | null>(null);
  private _product = signal<Product | null>(null);
  private _stockLevel = signal<number>(0);
  private _isLoadingStock = signal<boolean>(false);
  private _isLoadingRecommendations = signal<boolean>(false);
  private _recommendations = signal<Product[]>([]);
  private _quantity = signal<number>(1);

  private _finalPrice = computed(() => {
    const prod = this._product();
    if (!prod) return 0;

    let price = prod.price;
    const qty = this._quantity();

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
    const prod = this._product();
    if (!prod) return '';

    const discounts: string[] = [];
    if (this.auth.currentUser().isLoyaltyMember) {
      discounts.push('Loyalty Member (10% off)');
    }
    if (this._quantity() >= 5) {
      discounts.push('Bulk Order (5% off)');
    }

    return discounts.length > 0 ? discounts.join(', ') : 'No discounts applied';
  });

  productWithId(productId: string): Signal<Product | null> {
    if (this._product()?.id !== productId) {
      this.loadProduct(productId);
      this.wishlistFacade.selectProduct(productId);
    }
    return this._product.asReadonly();
  }

  stockLevel(): Signal<number> {
    return this._stockLevel.asReadonly();
  }

  isLoadingProduct(): Signal<boolean> {
    return this._isLoadingProduct.asReadonly();
  }

  isLoadingStock(): Signal<boolean> {
    return this._isLoadingStock.asReadonly();
  }

  isLoadingRecommendations(): Signal<boolean> {
    return this._isLoadingRecommendations.asReadonly();
  }

  productRecommendations(): Signal<Product[]> {
    return this._recommendations.asReadonly();
  }

  productError(): Signal<string | null> {
    return this._productError.asReadonly();
  }

  quantity(): Signal<number> {
    return this._quantity.asReadonly();
  }

  increaseQuantity(): void {
    this._quantity.update(q => q + 1);
  }

  decreaseQuantity(): void {
    this._quantity.update(q => Math.max(1, q - 1));
  }

  finalPrice(): Signal<number> {
    return this._finalPrice;
  }

  discountApplied(): Signal<string> {
    return this._discountApplied;
  }

  private loadProduct(productId: string): void {
    this._isLoadingProduct.set(true);
    this._productError.set(null);

    this.productApi.getProduct(productId).pipe(
      tap((product) => {
        this._product.set(product);
        this.analytics.trackProductView(product.id);
        this.loadStockLevel(product.id);
        this.loadRecommendations(product.category);
      }),
      catchError((error) => {
        this._productError.set(error.message || 'Failed to load product');
        console.error('Error loading product:', error);
        return EMPTY;
      }),
      finalize(() => this._isLoadingProduct.set(false))
    ).subscribe();
  }

  private loadStockLevel(productId: string): void {
    this._isLoadingStock.set(true);

    this.productApi.checkStock(productId).pipe(
      tap((stock) => this._stockLevel.set(stock)),
      catchError((error) => {
        console.error('Error loading stock:', error);
        return EMPTY;
      }),
      finalize(() => this._isLoadingStock.set(false))
    ).subscribe();
  }

  private loadRecommendations(category: string): void {
    this._isLoadingRecommendations.set(true);

    this.recommendations.getRecommendations(category, this.auth.currentUser().id).pipe(
      tap((recommendations) => this._recommendations.set(recommendations)),
      catchError((error) => {
        console.error('Error loading recommendations:', error);
        return EMPTY;
      }),
      finalize(() => this._isLoadingRecommendations.set(false))
    ).subscribe();
  }
}
