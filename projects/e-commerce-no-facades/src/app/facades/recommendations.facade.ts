import { computed, effect, inject, Injectable, Signal, signal } from '@angular/core';
import { Recommendations } from '../services/recommendations';
import { Product } from '../models/product.interface';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Auth } from '../services/auth';
import { ProductPageStore } from '../stores/product-page.store';

@Injectable({
  providedIn: 'root',
})
export class RecommendationsFacade {
  private recommendations = inject(Recommendations);
  private productPageStore = inject(ProductPageStore);
  private auth = inject(Auth);

  private _selectedCategory = computed(() => this.productPageStore.product()()?.category)
  private _isLoadingRecommendations = signal<boolean>(false);
  private _recommendations = signal<Product[]>([]);

  private _loadRecommendations = effect(() => {
    const selectedCategory = this._selectedCategory();
    if (selectedCategory) {
      this.loadRecommendations(selectedCategory);
    }
  });

  isLoadingRecommendations(): Signal<boolean> {
    return this._isLoadingRecommendations.asReadonly();
  }

  productRecommendations(): Signal<Product[]> {
    return this._recommendations.asReadonly();
  }

  loadRecommendations(category: string): void {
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
