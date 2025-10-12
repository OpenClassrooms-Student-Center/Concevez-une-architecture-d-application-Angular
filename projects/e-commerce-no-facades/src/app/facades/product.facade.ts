import { inject, Injectable, signal } from '@angular/core';
import { ProductApi } from '../services/product-api';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Product } from '../models/product.interface';
import { Wishlist } from '../services/wishlist';
import { Recommendations } from '../services/recommendations';
import { Analytics } from '../services/analytics';

@Injectable()
export class ProductFacade {
  private readonly productApi = inject(ProductApi);
  private readonly wishlist = inject(Wishlist);
  private readonly recommendations = inject(Recommendations);
  private readonly analytics = inject(Analytics);

  private _isLoadingProduct = signal<boolean>(false)
  private _productError = signal<string | null>(null);
  private _product = signal<Product | null>(null);
  private _stockLevel = signal<number>(0);
  private _isLoadingStock = signal<boolean>(false);
  private _isLoadingRecommendations = signal<boolean>(false);
  private _recommendations = signal<Product[]>([]);
  private _isInWishlist = signal<boolean>(false);


  private loadProduct(productId: string): void {
    this._isLoadingProduct.set(true);
    this._productError.set(null);

    this.productApi.getProduct(productId).pipe(
      tap((product) => {
        this._product.set(product);
        this.analytics.trackProductView(product.id);
        this.loadStockLevel(product.id);
        this.checkWishlistStatus(product.id);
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

  private checkWishlistStatus(productId: string): void {
    this.wishlist.isInWishlist(productId).pipe(
      tap((inWishlist) => this._isInWishlist.set(inWishlist)),
      catchError((error) => {
        console.error('Error checking wishlist status:', error);
        return EMPTY;
      })
    ).subscribe();
  }

  private loadRecommendations(category: string): void {
    this._isLoadingRecommendations.set(true);

    this.recommendations.getRecommendations(category, this.currentUser.id).pipe(
      tap((recommendations) => this._recommendations.set(recommendations)),
      catchError((error) => {
        console.error('Error loading recommendations:', error);
        return EMPTY;
      }),
      finalize(() => this._isLoadingRecommendations.set(false))
    ).subscribe();
  }
}
